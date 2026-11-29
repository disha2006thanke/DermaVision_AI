from pathlib import Path

import torch
from PIL import Image
from torchvision import transforms

from ai_model.normality.model import create_model, CLASS_NAMES

PROJECT_ROOT = Path(__file__).resolve().parents[2]
MODEL_PATH = PROJECT_ROOT / "ai_model" / "normality" / "models" / "dermavision_normality_efficientnet_b0_best.pth"
IMAGE_SIZE = 224
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

BASE_TRANSFORM = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

# Small test-time augmentation. It improves prediction stability but does not turn
# the model into a clinically validated normal-skin detector.
TTA_TRANSFORMS = [
    BASE_TRANSFORM,
    transforms.Compose([
        transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
        transforms.RandomHorizontalFlip(p=1.0),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
    ]),
]


def _load_image(image_path):
    try:
        return Image.open(image_path).convert("RGB")
    except Exception as exc:
        raise ValueError(f"Unable to read image: {exc}") from exc


def preprocess_image(image_path):
    image = _load_image(image_path)
    return BASE_TRANSFORM(image).unsqueeze(0)


def load_normality_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Normality model not found: {MODEL_PATH}")

    model = create_model(pretrained=False, num_classes=2, dropout=0.30)
    checkpoint = torch.load(MODEL_PATH, map_location=DEVICE)
    if isinstance(checkpoint, dict):
        state_dict = checkpoint.get("model_state_dict", checkpoint.get("state_dict", checkpoint))
    else:
        state_dict = checkpoint
    model.load_state_dict(state_dict, strict=True)
    model.to(DEVICE)
    model.eval()
    return model


def predict_normality(model, image_path):
    image = _load_image(image_path)
    logits = []

    with torch.no_grad():
        for transform in TTA_TRANSFORMS:
            tensor = transform(image).unsqueeze(0).to(DEVICE)
            logits.append(model(tensor))
        mean_logits = torch.stack(logits, dim=0).mean(dim=0)
        probabilities = torch.softmax(mean_logits, dim=1)[0]

    predicted_index = int(torch.argmax(probabilities).item())
    predicted_class = CLASS_NAMES[predicted_index]
    abnormal_probability = float(probabilities[0].item() * 100.0)
    normal_probability = float(probabilities[1].item() * 100.0)
    confidence = float(probabilities[predicted_index].item() * 100.0)

    return {
        "available": True,
        "prediction": predicted_class,
        "predicted_class": predicted_class,
        "confidence": round(confidence, 2),
        "normal_probability": round(normal_probability, 2),
        "abnormal_probability": round(abnormal_probability, 2),
        "is_normal": predicted_class == "normal",
        "is_abnormal": predicted_class == "abnormal",
        "model": "EfficientNet-B0",
        "dataset": "DermaVision Normality Gate",
        "device": str(DEVICE),
        "tta_views": len(TTA_TRANSFORMS),
        "classes": CLASS_NAMES,
        "probabilities": {
            "abnormal": round(abnormal_probability, 2),
            "normal": round(normal_probability, 2),
        },
    }


if __name__ == "__main__":
    print("=" * 70)
    print("DermaVision AI - Normality Gate Inference")
    print("=" * 70)
    print("Model:", MODEL_PATH)
    print("Device:", DEVICE)
    model = load_normality_model()
    print("Model loaded successfully.")
