import os
import cv2
import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image
from torchvision import transforms

import sys

# ------------------------------------------------------------
# Allow importing infection model.py
# ------------------------------------------------------------
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
INFECTION_DIR = os.path.dirname(CURRENT_DIR)

if INFECTION_DIR not in sys.path:
    sys.path.insert(0, INFECTION_DIR)

from model import create_model, CLASS_NAMES


# ============================================================
# CONFIGURATION
# ============================================================

PROJECT_ROOT = os.path.abspath(
    os.path.join(CURRENT_DIR, "..", "..", "..")
)

MODEL_PATH = os.path.join(
    PROJECT_ROOT,
    "ai_model",
    "infection",
    "models",
    "dermavision_infection_efficientnet_b0_best.pth"
)

OUTPUT_DIR = os.path.join(
    PROJECT_ROOT,
    "ai_model",
    "infection",
    "gradcam"
)

os.makedirs(
    OUTPUT_DIR,
    exist_ok=True
)

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# ============================================================
# DISPLAY NAMES
# ============================================================

DISPLAY_NAMES = {
    "BA-cellulitis":
        "Cellulitis",

    "BA-impetigo":
        "Impetigo",

    "FU-athlete-foot":
        "Athlete's Foot",

    "FU-nail-fungus":
        "Nail Fungus",

    "FU-ringworm":
        "Ringworm",

    "PA-cutaneous-larva-migrans":
        "Cutaneous Larva Migrans",

    "VI-chickenpox":
        "Chickenpox",

    "VI-shingles":
        "Shingles",
}


# ============================================================
# IMAGE TRANSFORM
# ============================================================

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


# ============================================================
# GRAD-CAM CLASS
# ============================================================

class GradCAM:

    def __init__(self, model, target_layer):

        self.model = model

        self.target_layer = target_layer

        self.activations = None

        self.gradients = None

        # Forward hook
        self.forward_hook = (
            target_layer.register_forward_hook(
                self.save_activation
            )
        )

        # Backward hook
        self.backward_hook = (
            target_layer.register_full_backward_hook(
                self.save_gradient
            )
        )


    def save_activation(
        self,
        module,
        input_data,
        output
    ):

        self.activations = output


    def save_gradient(
        self,
        module,
        grad_input,
        grad_output
    ):

        self.gradients = grad_output[0]


    def generate(
        self,
        image_tensor,
        target_class
    ):

        self.model.zero_grad()

        # Forward pass
        output = self.model(
            image_tensor
        )

        # Target score
        score = output[
            0,
            target_class
        ]

        # Backpropagation
        score.backward()

        # Get activations
        activations = (
            self.activations
        )

        # Get gradients
        gradients = (
            self.gradients
        )

        # Global average pooling
        weights = torch.mean(
            gradients,
            dim=(2, 3),
            keepdim=True
        )

        # Weighted feature maps
        cam = torch.sum(
            weights * activations,
            dim=1
        )

        # ReLU
        cam = F.relu(cam)

        # Remove batch dimension
        cam = cam[
            0
        ]

        # Convert to NumPy
        cam = cam.detach().cpu().numpy()

        # Normalize
        cam_min = cam.min()
        cam_max = cam.max()

        if cam_max - cam_min > 1e-8:

            cam = (
                cam - cam_min
            ) / (
                cam_max - cam_min
            )

        else:

            cam = np.zeros_like(
                cam
            )

        return cam


    def remove_hooks(self):

        self.forward_hook.remove()

        self.backward_hook.remove()


# ============================================================
# LOAD MODEL
# ============================================================

def load_model():

    print(
        "\nLoading infection model..."
    )

    model = create_model(
        pretrained=False,
        num_classes=len(CLASS_NAMES),
        dropout=0.30
    )

    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE
    )

    if (
        isinstance(checkpoint, dict)
        and "model_state_dict" in checkpoint
    ):

        model.load_state_dict(
            checkpoint[
                "model_state_dict"
            ]
        )

    else:

        model.load_state_dict(
            checkpoint
        )

    model = model.to(
        DEVICE
    )

    model.eval()

    print(
        "Model loaded successfully."
    )

    return model


# ============================================================
# FIND TARGET LAYER
# ============================================================

def get_target_layer(model):

    # EfficientNet-B0 final convolutional
    # feature extraction block.
    #
    # The last feature layer before
    # adaptive pooling/classifier is used.

    target_layer = (
        model.backbone.features[-1]
    )

    print(
        "\nGrad-CAM target layer:"
    )

    print(
        target_layer
    )

    return target_layer


# ============================================================
# PREDICT IMAGE
# ============================================================

def predict_image(
    model,
    image_path
):

    print(
        f"\nReading image:"
    )

    print(
        image_path
    )

    image = Image.open(
        image_path
    ).convert("RGB")

    original = np.array(
        image
    )

    # Preprocess
    input_tensor = transform(
        image
    ).unsqueeze(0)

    input_tensor = (
        input_tensor.to(DEVICE)
    )

    # Prediction
    with torch.no_grad():

        output = model(
            input_tensor
        )

        probabilities = torch.softmax(
            output,
            dim=1
        )

        predicted_class = torch.argmax(
            probabilities,
            dim=1
        ).item()

        confidence = probabilities[
            0,
            predicted_class
        ].item()

    class_code = CLASS_NAMES[
        predicted_class
    ]

    display_name = DISPLAY_NAMES.get(
        class_code,
        class_code
    )

    return (
        original,
        input_tensor,
        predicted_class,
        class_code,
        display_name,
        confidence
    )


# ============================================================
# CREATE GRAD-CAM IMAGE
# ============================================================

def create_gradcam_image(
    original,
    cam
):

    # Resize CAM to original image size
    height, width = (
        original.shape[:2]
    )

    cam_resized = cv2.resize(
        cam,
        (width, height)
    )

    # Convert CAM to 0-255
    heatmap = np.uint8(
        255 * cam_resized
    )

    # Apply OpenCV heatmap
    heatmap = cv2.applyColorMap(
        heatmap,
        cv2.COLORMAP_JET
    )

    # OpenCV uses BGR
    original_bgr = cv2.cvtColor(
        original,
        cv2.COLOR_RGB2BGR
    )

    # Blend
    overlay = cv2.addWeighted(
        original_bgr,
        0.55,
        heatmap,
        0.45,
        0
    )

    return (
        heatmap,
        overlay,
        cam_resized
    )


# ============================================================
# SAVE RESULTS
# ============================================================

def save_results(
    original,
    heatmap,
    overlay,
    display_name,
    confidence
):

    original_path = os.path.join(
        OUTPUT_DIR,
        "infection_original.jpg"
    )

    heatmap_path = os.path.join(
        OUTPUT_DIR,
        "infection_gradcam_heatmap.jpg"
    )

    overlay_path = os.path.join(
        OUTPUT_DIR,
        "infection_gradcam_overlay.jpg"
    )

    cv2.imwrite(
        original_path,
        cv2.cvtColor(
            original,
            cv2.COLOR_RGB2BGR
        )
    )

    cv2.imwrite(
        heatmap_path,
        heatmap
    )

    cv2.imwrite(
        overlay_path,
        overlay
    )

    print(
        "\nGrad-CAM files saved:"
    )

    print(
        original_path
    )

    print(
        heatmap_path
    )

    print(
        overlay_path
    )

    print(
        "\nPrediction:"
    )

    print(
        f"Infection : {display_name}"
    )

    print(
        f"Confidence: {confidence * 100:.2f}%"
    )


# ============================================================
# MAIN
# ============================================================

def main():

    print("=" * 70)

    print(
        "DERMAVISION AI - INFECTION GRAD-CAM"
    )

    print("=" * 70)

    print(
        f"Device: {DEVICE}"
    )

    print(
        f"Model : {MODEL_PATH}"
    )


    # --------------------------------------------------------
    # Check model
    # --------------------------------------------------------

    if not os.path.exists(
        MODEL_PATH
    ):

        raise FileNotFoundError(
            "\nInfection model not found:\n"
            + MODEL_PATH
        )


    # --------------------------------------------------------
    # Find test image automatically
    # --------------------------------------------------------

    dataset_root = os.path.join(
        PROJECT_ROOT,
        "ai_model",
        "infection",
        "dataset",
        "skin-disease-dataset",
        "test_set"
    )


    if not os.path.exists(
        dataset_root
    ):

        raise FileNotFoundError(
            "\nTest dataset not found:\n"
            + dataset_root
        )


    # Find first valid image
    image_path = None

    valid_extensions = (
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    )


    for root, dirs, files in os.walk(
        dataset_root
    ):

        for filename in files:

            if filename.lower().endswith(
                valid_extensions
            ):

                image_path = os.path.join(
                    root,
                    filename
                )

                break

        if image_path is not None:

            break


    if image_path is None:

        raise FileNotFoundError(
            "\nNo test image found in:\n"
            + dataset_root
        )


    print(
        "\nUsing test image:"
    )

    print(
        image_path
    )


    # --------------------------------------------------------
    # Load model
    # --------------------------------------------------------

    model = load_model()


    # --------------------------------------------------------
    # Target layer
    # --------------------------------------------------------

    target_layer = get_target_layer(
        model
    )


    # --------------------------------------------------------
    # Prediction
    # --------------------------------------------------------

    (
        original,
        input_tensor,
        predicted_class,
        class_code,
        display_name,
        confidence
    ) = predict_image(
        model,
        image_path
    )


    print(
        "\nPrediction result:"
    )

    print(
        f"Class Code : {class_code}"
    )

    print(
        f"Infection  : {display_name}"
    )

    print(
        f"Confidence : {confidence * 100:.2f}%"
    )


    # --------------------------------------------------------
    # Grad-CAM
    # --------------------------------------------------------

    print(
        "\nGenerating Grad-CAM..."
    )

    gradcam = GradCAM(
        model,
        target_layer
    )


    cam = gradcam.generate(
        input_tensor,
        predicted_class
    )


    # Remove hooks
    gradcam.remove_hooks()


    # --------------------------------------------------------
    # Create heatmap
    # --------------------------------------------------------

    (
        heatmap,
        overlay,
        cam_resized
    ) = create_gradcam_image(
        original,
        cam
    )


    # --------------------------------------------------------
    # Save
    # --------------------------------------------------------

    save_results(
        original,
        heatmap,
        overlay,
        display_name,
        confidence
    )


    print(
        "\n"
        + "=" * 70
    )

    print(
        "INFECTION GRAD-CAM COMPLETED SUCCESSFULLY"
    )

    print(
        "=" * 70
    )


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()