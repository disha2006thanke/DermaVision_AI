from __future__ import annotations

import base64
import tempfile
from pathlib import Path

import torch
import torch.nn.functional as F
from PIL import Image
from torchvision import transforms

from ai_model.classification.inference import (
    get_device,
    load_model,
    preprocess_image as preprocess_lesion_tensor,
    predict_image as predict_lesion_image,
)

from ai_model.classification.model import (
    CLASS_NAMES as LESION_CLASS_NAMES,
)

from ai_model.infection.model import (
    create_model as create_infection_model,
)

from ai_model.infection.dataset import (
    CLASS_NAMES as INFECTION_CLASS_NAMES,
)

from ai_model.normality.inference import (
    load_normality_model,
    predict_normality,
)

from backend.services.preprocessing_service import (
    preprocess_image,
)

from backend.services.xai_service import (
    create_gradcam_overlay,
    generate_model_xai,
)


# ============================================================
# PROJECT PATHS
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]


# ============================================================
# LESION MODEL
# ============================================================

LESION_MODEL_PATH = (
    PROJECT_ROOT
    / "ai_model"
    / "models"
    / "dermavision_efficientnet_b0_best.pth"
)


# ============================================================
# INFECTION MODEL
# ============================================================

INFECTION_MODEL_PATH = (
    PROJECT_ROOT
    / "ai_model"
    / "infection"
    / "models"
    / "dermavision_infection_efficientnet_b0_best.pth"
)


# ============================================================
# NORMALITY GATE MODEL
# ============================================================

NORMALITY_MODEL_PATH = (
    PROJECT_ROOT
    / "ai_model"
    / "normality"
    / "models"
    / "dermavision_normality_efficientnet_b0_best.pth"
)


# ============================================================
# DEVICE
# ============================================================

_DEVICE = get_device("auto")


# ============================================================
# LOAD NORMALITY GATE ONCE
# ============================================================

print("Loading normality gate model...")

_NORMALITY_MODEL = load_normality_model()

print("Normality gate model loaded successfully.")


# ============================================================
# LOAD LESION MODEL ONCE
# ============================================================

print("Loading lesion model...")

_LESION_MODEL = load_model(
    model_path=LESION_MODEL_PATH,
    device=_DEVICE,
)

print("Lesion model loaded successfully.")


# ============================================================
# LOAD INFECTION MODEL ONCE
# ============================================================

print("Loading infection model...")

_INFECTION_MODEL = create_infection_model(
    pretrained=False,
    dropout=0.30,
)

checkpoint = torch.load(
    INFECTION_MODEL_PATH,
    map_location=_DEVICE,
)


# Support both checkpoint formats
if isinstance(checkpoint, dict):

    if "model_state_dict" in checkpoint:

        state_dict = checkpoint["model_state_dict"]

    elif "state_dict" in checkpoint:

        state_dict = checkpoint["state_dict"]

    else:

        state_dict = checkpoint

else:

    state_dict = checkpoint


_INFECTION_MODEL.load_state_dict(
    state_dict,
    strict=True,
)

_INFECTION_MODEL.to(_DEVICE)

_INFECTION_MODEL.eval()

print("Infection model loaded successfully.")


# ============================================================
# INFECTION DISPLAY NAMES
# ============================================================

INFECTION_DISPLAY_NAMES = {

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
# INFECTION CATEGORIES
# ============================================================

INFECTION_CATEGORIES = {

    "BA-cellulitis":
        "Bacterial Infection",

    "BA-impetigo":
        "Bacterial Infection",

    "FU-athlete-foot":
        "Fungal Infection",

    "FU-nail-fungus":
        "Fungal Infection",

    "FU-ringworm":
        "Fungal Infection",

    "PA-cutaneous-larva-migrans":
        "Parasitic Infection",

    "VI-chickenpox":
        "Viral Infection",

    "VI-shingles":
        "Viral Infection",
}


# ============================================================
# INFECTION PREPROCESSING
# ============================================================

_INFECTION_TRANSFORM = transforms.Compose(
    [
        transforms.Resize((224, 224)),

        transforms.ToTensor(),

        transforms.Normalize(
            mean=[
                0.485,
                0.456,
                0.406,
            ],

            std=[
                0.229,
                0.224,
                0.225,
            ],
        ),
    ]
)


# ============================================================
# XAI TENSOR PREPARATION
# ============================================================

def prepare_infection_xai_tensor(
    image_path: Path,
) -> torch.Tensor:
    """
    Prepare the exact tensor used by the infection
    prediction pipeline so Grad-CAM explains the
    same model input.

    This intentionally uses _INFECTION_TRANSFORM,
    which is also used inside predict_infection().
    """

    try:
        image = Image.open(
            image_path
        ).convert("RGB")

    except Exception as exc:

        raise ValueError(
            f"Unable to prepare infection XAI input: {exc}"
        ) from exc

    tensor = _INFECTION_TRANSFORM(
        image
    )

    tensor = tensor.unsqueeze(0)

    return tensor.to(
        _DEVICE
    )


# ============================================================
# BASE64 HELPER
# ============================================================

def file_to_data_url(
    file_path: Path,
) -> str:

    if not file_path.exists():

        raise FileNotFoundError(
            f"Image file not found: {file_path}"
        )

    image_bytes = file_path.read_bytes()

    encoded = base64.b64encode(
        image_bytes
    ).decode("utf-8")

    return (
        "data:image/jpeg;base64,"
        + encoded
    )


# ============================================================
# INFECTION PREDICTION
# ============================================================

def predict_infection(
    image_path: Path,
) -> dict:

    """
    Predict skin infection using the
    trained EfficientNet-B0 infection model.
    """

    try:

        image = Image.open(
            image_path
        ).convert("RGB")

    except Exception as exc:

        raise ValueError(
            f"Unable to read image: {exc}"
        )


    # --------------------------------------------------------
    # PREPROCESS
    # --------------------------------------------------------

    tensor = _INFECTION_TRANSFORM(
        image
    )

    tensor = tensor.unsqueeze(0)

    tensor = tensor.to(
        _DEVICE
    )


    # --------------------------------------------------------
    # PREDICTION
    # --------------------------------------------------------

    with torch.no_grad():

        outputs = _INFECTION_MODEL(
            tensor
        )

        probabilities = F.softmax(
            outputs,
            dim=1,
        )[0]

        confidence, index = torch.max(
            probabilities,
            dim=0,
        )


    predicted_class = (
        INFECTION_CLASS_NAMES[
            index.item()
        ]
    )

    condition = (
        INFECTION_DISPLAY_NAMES.get(
            predicted_class,
            predicted_class,
        )
    )

    category = (
        INFECTION_CATEGORIES.get(
            predicted_class,
            "Skin Infection",
        )
    )

    confidence_pct = float(
        confidence.item()
        * 100.0
    )


    # --------------------------------------------------------
    # TOP 3
    # --------------------------------------------------------

    top_k = min(
        3,
        len(INFECTION_CLASS_NAMES),
    )

    top_values, top_indices = torch.topk(
        probabilities,
        k=top_k,
    )

    top_predictions = []

    for value, idx in zip(
        top_values,
        top_indices,
    ):

        class_name = (
            INFECTION_CLASS_NAMES[
                idx.item()
            ]
        )

        top_predictions.append(
            {
                "class": class_name,

                "condition":
                    INFECTION_DISPLAY_NAMES.get(
                        class_name,
                        class_name,
                    ),

                "category":
                    INFECTION_CATEGORIES.get(
                        class_name,
                        "Skin Infection",
                    ),

                "confidence":
                    round(
                        float(
                            value.item()
                            * 100.0
                        ),
                        2,
                    ),
            }
        )


    # --------------------------------------------------------
    # ALL PROBABILITIES
    # --------------------------------------------------------

    probability_dict = {}

    for i, class_name in enumerate(
        INFECTION_CLASS_NAMES
    ):

        probability_dict[
            class_name
        ] = round(
            float(
                probabilities[i].item()
                * 100.0
            ),
            2,
        )


    # --------------------------------------------------------
    # RETURN
    # --------------------------------------------------------

    return {

        "available": True,

        "prediction":
            condition,

        "predicted_class":
            predicted_class,

        "condition":
            condition,

        "category":
            category,

        "confidence":
            round(
                confidence_pct,
                2,
            ),

        "model":
            "EfficientNet-B0",

        "dataset":
            "Skin-Disease-Dataset",

        "device":
            str(_DEVICE),

        "top_predictions":
            top_predictions,

        "probabilities":
            probability_dict,
    }


# ============================================================
# MAIN UPLOAD PIPELINE
# ============================================================

def predict_uploaded_image(
    image_bytes: bytes,
) -> dict:

    """
    Complete DermaVision AI screening pipeline.

    Uploaded Image
          |
          v
    Normality Gate
       /       \
    NORMAL    ABNORMAL
      |           |
      v           v
    Normal     Disease Router
    Skin          |
          +-------+-------+
          |       |       |
       CANCER INFECTION UNCERTAIN
    """

    if not image_bytes:

        raise ValueError(
            "Uploaded image is empty."
        )


    temp_path = None


    try:

        # ====================================================
        # CREATE TEMP IMAGE
        # ====================================================

        with tempfile.NamedTemporaryFile(
            suffix=".jpg",
            delete=False,
        ) as temp_file:

            temp_file.write(
                image_bytes
            )

            temp_path = Path(
                temp_file.name
            )


        # ====================================================
        # STEP 1
        # NORMALITY GATE
        # ====================================================

        normality_prediction = predict_normality(
            model=_NORMALITY_MODEL,
            image_path=temp_path,
        )


        # ====================================================
        # STEP 2
        # NORMAL IMAGE
        # ====================================================

        NORMAL_THRESHOLD = 85.0

        normal_probability = float(
            normality_prediction.get("normal_probability", 0.0)
        )

        is_reliably_normal = (
            normality_prediction.get("is_normal", False)
            and normal_probability >= NORMAL_THRESHOLD
        )

        if is_reliably_normal:

            preprocessing = preprocess_image(
                image_bytes
            )

            return {

                "success": True,

                "result_type":
                    "normal",

                "prediction":
                    "Normal Skin",

                "predicted_class":
                    "normal",

                "condition":
                    "Normal Skin",

                "confidence":
                    round(
                        float(
                            normality_prediction[
                                "confidence"
                            ]
                        ),
                        2,
                    ),

                "risk":
                    "Low",

                "suspicious":
                    False,

                "normality":
                    normality_prediction,


                "lesion": {

                    "available":
                        False,

                    "prediction":
                        None,

                    "predicted_class":
                        None,

                    "condition":
                        None,

                    "confidence":
                        None,

                    "risk":
                        None,

                    "suspicious":
                        False,

                    "model":
                        "Not run",

                    "probabilities":
                        {},

                    "top_predictions":
                        [],

                    "message":
                        (
                            "Lesion analysis was "
                            "not run because the "
                            "Normality Gate "
                            "classified the image "
                            "as normal."
                        ),
                },


                "infection": {

                    "available":
                        False,

                    "prediction":
                        None,

                    "predicted_class":
                        None,

                    "condition":
                        None,

                    "confidence":
                        None,

                    "category":
                        None,

                    "probabilities":
                        {},

                    "top_predictions":
                        [],

                    "message":
                        (
                            "Infection analysis "
                            "was not run because "
                            "the Normality Gate "
                            "classified the image "
                            "as normal."
                        ),
                },


                "preprocessed_image":
                    preprocessing["image"],

                "preprocessing_steps":
                    preprocessing["processing"],


                "gradcam": {

                    "available":
                        False,

                    "message":
                        (
                            "Grad-CAM is not "
                            "generated for "
                            "normal skin."
                        ),
                },


                "gradcam_image":
                    None,


                "models": {

                    "normality":
                        "EfficientNet-B0",

                    "lesion":
                        "Not run",

                    "infection":
                        "Not run",

                    "router":
                        "Normality Gate",
                },


                "device":
                    str(_DEVICE),


                "disclaimer":
                    (
                        "This is an AI-based "
                        "screening result and "
                        "not a medical diagnosis. "
                        "If you have persistent, "
                        "changing, painful, "
                        "bleeding, or concerning "
                        "skin changes, consult "
                        "a qualified healthcare "
                        "professional."
                    ),
            }


        # ====================================================
        # STEP 3
        # ABNORMAL IMAGE
        # ====================================================

        lesion_prediction = predict_lesion_image(
            model=_LESION_MODEL,
            image_path=temp_path,
            device=_DEVICE,
            top_k=3,
        )

        # ====================================================
        # STEP 4
        # LESION / CANCER EVIDENCE
        # ====================================================

        lesion_probabilities = (
            lesion_prediction.get("probabilities", {}) or {}
        )

        cancer_classes = {"mel", "bcc", "akiec"}

        lesion_top_class = str(
            lesion_prediction.get(
                "predicted_class",
                lesion_prediction.get("class", "")
            )
        ).lower()

        lesion_top_confidence = float(
            lesion_prediction.get("confidence", 0.0)
        )

        # A cancer/suspicious pathway is accepted only when the
        # lesion model itself selects a suspicious class with
        # sufficient confidence. We do NOT compare unrelated
        # softmax confidence values from two different models.
        CANCER_THRESHOLD = 80.0
        INFECTION_THRESHOLD = 65.0

        strong_cancer = (
            lesion_top_class in cancer_classes
            and lesion_top_confidence >= CANCER_THRESHOLD
        )

        if strong_cancer:
            result_type = "cancer"
            selected_class = lesion_top_class

            cancer_display_names = {
                "mel": "Melanoma",
                "bcc": "Basal Cell Carcinoma",
                "akiec": "Actinic Keratosis / Bowen Disease",
            }

            selected_condition = cancer_display_names.get(
                selected_class,
                selected_class,
            )

            selected_confidence = lesion_top_confidence
            selected_risk = "High"

            # IMPORTANT:
            # Do not run the closed-set infection classifier for a
            # strong cancer/suspicious lesion. This prevents the
            # infection model from forcing a cancer image into one
            # of its eight infection classes.

            infection_prediction = {
                "available": False,
                "prediction": None,
                "predicted_class": None,
                "condition": None,
                "category": None,
                "confidence": 0.0,
                "model": "Not run",
                "dataset": "Skin-Disease-Dataset",
                "device": str(_DEVICE),
                "top_predictions": [],
                "probabilities": {},
            }

            infection_class = None
            infection_score = 0.0

        else:
            # ====================================================
            # STEP 5
            # INFECTION EVIDENCE
            # ====================================================

            infection_prediction = predict_infection(
                image_path=temp_path,
            )

            infection_probabilities = (
                infection_prediction.get("probabilities", {}) or {}
            )

            if infection_probabilities:
                infection_class = max(
                    infection_probabilities,
                    key=infection_probabilities.get,
                )

                infection_score = float(
                    infection_probabilities[infection_class]
                )
            else:
                infection_class = infection_prediction.get(
                    "predicted_class"
                )

                infection_score = float(
                    infection_prediction.get("confidence", 0.0)
                )

            if infection_score >= INFECTION_THRESHOLD:
                result_type = "infection"
                selected_class = infection_class

                selected_condition = infection_prediction.get(
                    "condition",
                    infection_class,
                )

                selected_confidence = infection_score
                selected_risk = "Review Required"

            else:
                result_type = "uncertain"
                selected_class = "uncertain"
                selected_condition = "Uncertain / Needs Review"

                selected_confidence = max(
                    lesion_top_confidence,
                    infection_score,
                )

                selected_risk = "Review Required"

        # ====================================================
        # STEP 6
        # EVIDENCE VALUES FOR UI
        # ====================================================

        cancer_scores = {
            class_name: float(
                lesion_probabilities.get(class_name, 0.0)
            )
            for class_name in cancer_classes
        }

        cancer_class = max(
            cancer_scores,
            key=cancer_scores.get,
        )

        cancer_score = float(
            cancer_scores[cancer_class]
        )

        # ====================================================
        # STEP 7
        # FINAL ROUTING GUARANTEE
        # ====================================================

        # Exactly one result_type is allowed:
        # normal / cancer / infection / uncertain

        # ====================================================
        # STEP 8
        # PREPROCESSING
        # ====================================================

        preprocessing = preprocess_image(
            image_bytes
        )


        # ====================================================
        # STEP 9
        # LESION RESULT
        # ====================================================

        if result_type == "cancer":

            lesion_result = {

                "available":
                    True,

                "prediction":
                    selected_condition,

                "predicted_class":
                    selected_class,

                "condition":
                    selected_condition,

                "confidence":
                    round(
                        selected_confidence,
                        2,
                    ),

                "risk":
                    "High",

                "suspicious":
                    True,

                "model":
                    "EfficientNet-B0",

                "dataset":
                    lesion_prediction.get(
                        "dataset",
                        "HAM10000",
                    ),

                "device":
                    lesion_prediction.get(
                        "device",
                        str(_DEVICE),
                    ),

                "top_predictions":
                    lesion_prediction.get(
                        "top_predictions",
                        [],
                    ),

                "probabilities":
                    lesion_prediction.get(
                        "probabilities",
                        {},
                    ),

                "message":
                    (
                        "Cancer/lesion analysis "
                        "selected."
                    ),
            }

        else:

            lesion_result = {

                "available":
                    False,

                "prediction":
                    None,

                "predicted_class":
                    None,

                "condition":
                    None,

                "confidence":
                    None,

                "risk":
                    None,

                "suspicious":
                    False,

                "model":
                    "Not selected",

                "dataset":
                    None,

                "device":
                    str(_DEVICE),

                "top_predictions":
                    [],

                "probabilities":
                    {},

                "message":
                    (
                        "Lesion result was not "
                        "selected for the final "
                        "screening result."
                    ),
            }


        # ====================================================
        # STEP 10
        # INFECTION RESULT
        # ====================================================

        if result_type == "infection":

            infection_result = {

                "available":
                    True,

                "prediction":
                    infection_prediction.get(
                        "condition",
                        infection_class,
                    ),

                "predicted_class":
                    infection_class,

                "condition":
                    infection_prediction.get(
                        "condition",
                        infection_class,
                    ),

                "confidence":
                    round(
                        infection_score,
                        2,
                    ),

                "category":
                    infection_prediction.get(
                        "category",
                        "Skin Infection",
                    ),

                "model":
                    "EfficientNet-B0",

                "dataset":
                    "Skin-Disease-Dataset",

                "device":
                    str(_DEVICE),

                "top_predictions":
                    infection_prediction.get(
                        "top_predictions",
                        [],
                    ),

                "probabilities":
                    infection_prediction.get(
                        "probabilities",
                        {},
                    ),

                "message":
                    (
                        "Infection analysis "
                        "selected."
                    ),
            }

        else:

            infection_result = {

                "available":
                    False,

                "prediction":
                    None,

                "predicted_class":
                    None,

                "condition":
                    None,

                "confidence":
                    None,

                "category":
                    None,

                "probabilities":
                    {},

                "top_predictions":
                    [],

                "message":
                    (
                        "Infection result was "
                        "not selected for the "
                        "final screening result."
                    ),
            }


        # ====================================================
        # STEP 11
        # EXPLAINABLE AI (GRAD-CAM)
        # ====================================================

        gradcam = {

            "available":
                False,

            "method":
                "Grad-CAM",

            "target":
                None,

            "class":
                None,

            "condition":
                None,

            "image":
                None,

            "statistics":
                None,

            "message":
                (
                    "XAI explanation is generated "
                    "only for a selected cancer or "
                    "infection result."
                ),
        }


        gradcam_image = None


        # --------------------------------------------------------
        # XAI OUTPUT PATH
        # --------------------------------------------------------

        if result_type in {
            "cancer",
            "infection",
        }:

            gradcam_dir = (
                PROJECT_ROOT
                / "ai_model"
                / "gradcam"
            )

            gradcam_dir.mkdir(
                parents=True,
                exist_ok=True,
            )

            gradcam_path = (
                gradcam_dir
                / "latest_gradcam.jpg"
            )

            try:

                # ------------------------------------------------
                # CANCER XAI
                # ------------------------------------------------

                if result_type == "cancer":

                    if selected_class not in LESION_CLASS_NAMES:

                        raise ValueError(
                            "Selected cancer class "
                            f"'{selected_class}' is not present "
                            "in the lesion model class mapping."
                        )

                    target_class_index = (
                        LESION_CLASS_NAMES.index(
                            selected_class
                        )
                    )

                    # IMPORTANT:
                    # Use the exact preprocessing pipeline
                    # used by the existing cancer model.
                    xai_tensor = preprocess_lesion_tensor(
                        temp_path
                    )

                    xai_result = generate_model_xai(
                        model=_LESION_MODEL,
                        tensor=xai_tensor,
                        target_class=target_class_index,
                        device=_DEVICE,
                    )

                    create_gradcam_overlay(
                        image_path=temp_path,
                        heatmap=xai_result["heatmap"],
                        output_path=gradcam_path,
                    )

                    gradcam_image = file_to_data_url(
                        gradcam_path
                    )

                    gradcam = {

                        "available":
                            True,

                        "method":
                            "Grad-CAM",

                        "model":
                            "EfficientNet-B0",

                        "dataset":
                            lesion_prediction.get(
                                "dataset",
                                "HAM10000",
                            ),

                        "target":
                            "Existing final cancer prediction",

                        "target_class":
                            target_class_index,

                        "class":
                            selected_class,

                        "condition":
                            selected_condition,

                        "image":
                            gradcam_image,

                        "statistics":
                            xai_result["statistics"],

                        "message":
                            (
                                "Grad-CAM explains the "
                                "same cancer class selected "
                                "by the existing prediction "
                                "pipeline."
                            ),
                    }

                # ------------------------------------------------
                # INFECTION XAI
                # ------------------------------------------------

                else:

                    if selected_class not in INFECTION_CLASS_NAMES:

                        raise ValueError(
                            "Selected infection class "
                            f"'{selected_class}' is not present "
                            "in the infection model class mapping."
                        )

                    target_class_index = (
                        INFECTION_CLASS_NAMES.index(
                            selected_class
                        )
                    )

                    # IMPORTANT:
                    # Use the exact infection preprocessing
                    # already used by predict_infection().
                    xai_tensor = prepare_infection_xai_tensor(
                        temp_path
                    )

                    xai_result = generate_model_xai(
                        model=_INFECTION_MODEL,
                        tensor=xai_tensor,
                        target_class=target_class_index,
                        device=_DEVICE,
                    )

                    create_gradcam_overlay(
                        image_path=temp_path,
                        heatmap=xai_result["heatmap"],
                        output_path=gradcam_path,
                    )

                    gradcam_image = file_to_data_url(
                        gradcam_path
                    )

                    gradcam = {

                        "available":
                            True,

                        "method":
                            "Grad-CAM",

                        "model":
                            "EfficientNet-B0",

                        "dataset":
                            infection_prediction.get(
                                "dataset",
                                "Skin-Disease-Dataset",
                            ),

                        "target":
                            "Existing final infection prediction",

                        "target_class":
                            target_class_index,

                        "class":
                            selected_class,

                        "condition":
                            selected_condition,

                        "image":
                            gradcam_image,

                        "statistics":
                            xai_result["statistics"],

                        "message":
                            (
                                "Grad-CAM explains the "
                                "same infection class selected "
                                "by the existing prediction "
                                "pipeline."
                            ),
                    }

            except Exception as xai_error:

                print(
                    f"XAI skipped: {xai_error}"
                )

                gradcam = {

                    "available":
                        False,

                    "method":
                        "Grad-CAM",

                    "target":
                        "Existing final prediction",

                    "class":
                        selected_class,

                    "condition":
                        selected_condition,

                    "image":
                        None,

                    "statistics":
                        None,

                    "message":
                        (
                            "XAI explanation could not "
                            "be generated: "
                            f"{xai_error}"
                        ),
                }


        # ====================================================
        # STEP 12
        # FINAL RESPONSE
        # ====================================================

        return {

            "success":
                True,

            "result_type":
                result_type,

            "prediction":
                selected_condition,

            "predicted_class":
                selected_class,

            "condition":
                selected_condition,

            "confidence":
                round(
                    selected_confidence,
                    2,
                ),

            "risk":
                selected_risk,

            "suspicious":
                result_type == "cancer",

            "normality":
                normality_prediction,

            "lesion":
                lesion_result,

            "infection":
                infection_result,


            "evidence": {

                "cancer_score":
                    round(
                        cancer_score,
                        2,
                    ),

                "infection_score":
                    round(
                        infection_score,
                        2,
                    ),

                "cancer_class":
                    cancer_class,

                "infection_class":
                    infection_class,

                "cancer_threshold":
                    CANCER_THRESHOLD,

                "infection_threshold":
                    INFECTION_THRESHOLD,
            },


            "preprocessed_image":
                preprocessing["image"],

            "preprocessing_steps":
                preprocessing["processing"],

            "gradcam":
                gradcam,

            "gradcam_image":
                gradcam_image,


            "models": {

                "normality":
                    "EfficientNet-B0",

                "lesion":
                    (
                        "EfficientNet-B0"
                        if result_type == "cancer"
                        else "Not selected"
                    ),

                "infection":
                    (
                        "EfficientNet-B0"
                        if result_type == "infection"
                        else "Not selected"
                    ),

                "router":
                    (
                        "Normality + "
                        "Evidence-Based "
                        "Specialist Router"
                    ),
            },


            "device":
                str(_DEVICE),


            "disclaimer":
                (
                    "This is an AI-based "
                    "screening result and "
                    "not a medical diagnosis. "
                    "Model predictions should "
                    "not be used as a substitute "
                    "for professional clinical "
                    "evaluation."
                ),
        }


    finally:

        # ====================================================
        # DELETE TEMP FILE
        # ====================================================

        if (
            temp_path is not None
            and temp_path.exists()
        ):

            try:

                temp_path.unlink()

            except Exception:

                pass


# ============================================================
# BACKWARD COMPATIBILITY
# ============================================================

def predict_image(
    image_bytes: bytes,
) -> dict:

    """
    Backward-compatible function used
    by the Flask route.
    """

    return predict_uploaded_image(
        image_bytes
    )


