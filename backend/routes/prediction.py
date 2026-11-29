
from __future__ import annotations

import base64
import mimetypes
from pathlib import Path
from uuid import uuid4

import cv2
import numpy as np

from flask import Blueprint, jsonify, request

from backend.services.prediction_service import predict_image
from backend.services.preprocessing_service import preprocess_image
from backend.services.segmentation_service import segment_skin_lesion
from backend.services.quantitative_analysis_service import analyze_lesion
from backend.services.clinical_case_service import create_case, update_case
from backend.services.longitudinal_monitoring_service import create_baseline


prediction_bp = Blueprint(
    "prediction",
    __name__,
)


# =========================================================
# PATHS
# =========================================================

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = BASE_DIR / "uploads"

UPLOAD_DIR.mkdir(
    parents=True,
    exist_ok=True,
)


# =========================================================
# UPLOAD HELPER
# =========================================================

def _get_upload():
    return (
        request.files.get("image")
        or request.files.get("file")
    )


# =========================================================
# SAVE ORIGINAL IMAGE FOR LONGITUDINAL MONITORING
# =========================================================

def _save_baseline_image(upload, image_bytes):
    """
    Save the original prediction image in backend/uploads.

    The returned relative path is compatible with
    longitudinal_monitoring_service._resolve_image_path().
    """

    original_filename = upload.filename or ""
    extension = Path(original_filename).suffix.lower()

    allowed_extensions = {
        ".jpg",
        ".jpeg",
        ".png",
        ".webp",
    }

    if extension not in allowed_extensions:
        mime_type = (
            mimetypes.guess_type(original_filename)[0]
            or "image/jpeg"
        )

        extension = mimetypes.guess_extension(mime_type) or ".jpg"

        if extension not in allowed_extensions:
            extension = ".jpg"

    filename = f"baseline_{uuid4().hex}{extension}"
    destination = UPLOAD_DIR / filename

    destination.write_bytes(image_bytes)

    # Stored relative to the backend directory.
    return f"uploads/{filename}"


# =========================================================
# CREATE AUTOMATIC CLINICAL CASE AFTER PREDICTION
# =========================================================

def _create_prediction_case(upload, image_bytes, result):
    """
    Create a clinical case after successful AI prediction.
    Preserve the original image and prediction information.
    """

    patient_name = (
        request.form.get("patient_name")
        or request.form.get("name")
        or ""
    ).strip()

    patient_age_raw = (
        request.form.get("patient_age")
        or request.form.get("age")
        or ""
    ).strip()

    patient_gender = (
        request.form.get("patient_gender")
        or request.form.get("gender")
        or ""
    ).strip()

    patient_age = None

    if patient_age_raw:
        try:
            patient_age = int(patient_age_raw)
        except (TypeError, ValueError):
            patient_age = None

    mime_type = (
        mimetypes.guess_type(upload.filename or "")[0]
        or "image/jpeg"
    )

    encoded_image = base64.b64encode(
        image_bytes
    ).decode("utf-8")

    original_image = (
        f"data:{mime_type};base64,{encoded_image}"
    )

    clinical_case = create_case(
        patient_name=patient_name,
        patient_age=patient_age,
        patient_gender=patient_gender,
        original_image=original_image,
    )

    case_id = clinical_case["case_id"]

    ai_analysis = {
        "prediction": result.get("prediction"),
        "predicted_class": result.get("predicted_class"),
        "condition": result.get("condition"),
        "confidence": result.get("confidence"),
        "risk": result.get("risk"),
        "result_type": result.get("result_type"),
        "suspicious": result.get("suspicious"),
        "normality": result.get("normality"),
        "lesion": result.get("lesion"),
        "infection": result.get("infection"),
        "evidence": result.get("evidence"),
        "models": result.get("models"),
        "device": result.get("device"),
    }

    updated_case = update_case(
        case_id,
        {
            "ai_analysis": ai_analysis,
            "status": "AI_COMPLETED",
        },
    )

    if updated_case is None:
        raise RuntimeError(
            "Clinical case was created, but its prediction "
            "details could not be saved."
        )

    return updated_case


# =========================================================
# CREATE LONGITUDINAL BASELINE
# =========================================================

def _create_prediction_baseline(
    upload,
    image_bytes,
    clinical_case,
    result,
):
    """
    Save the original prediction image and create a baseline
    linked to the same clinical case.

    This does not change the AI classification model.
    """

    image_path = _save_baseline_image(
        upload,
        image_bytes,
    )

    ai_analysis = {
        "prediction": result.get("prediction"),
        "predicted_class": result.get("predicted_class"),
        "condition": result.get("condition"),
        "confidence": result.get("confidence"),
        "risk": result.get("risk"),
        "result_type": result.get("result_type"),
        "suspicious": result.get("suspicious"),
        "normality": result.get("normality"),
        "lesion": result.get("lesion"),
        "infection": result.get("infection"),
        "evidence": result.get("evidence"),
        "models": result.get("models"),
        "device": result.get("device"),
    }

    patient = clinical_case.get("patient", {})

    baseline = create_baseline(
        case_id=clinical_case["case_id"],
        patient_name=patient.get("name", ""),
        image_path=image_path,
        ai_analysis=ai_analysis,
    )

    return baseline


# =========================================================
# PREDICTION
# =========================================================

@prediction_bp.post("/predict")
def predict():
    upload = _get_upload()

    if upload is None:
        return jsonify({
            "error": (
                "No image uploaded. "
                "Use form field 'image'."
            )
        }), 400

    try:
        image_bytes = upload.read()

        if not image_bytes:
            return jsonify({
                "error": "Uploaded image is empty."
            }), 400

        # Run the existing AI prediction pipeline.
        result = predict_image(image_bytes)

        if not isinstance(result, dict):
            return jsonify({
                "error": (
                    "Prediction service returned "
                    "an invalid result."
                )
            }), 500

        if result.get("success") is False:
            return jsonify(result), 200

        # Step 1: Create the clinical case.
        clinical_case = _create_prediction_case(
            upload,
            image_bytes,
            result,
        )

        # Step 2: Create the baseline linked to that case.
        baseline = _create_prediction_baseline(
            upload,
            image_bytes,
            clinical_case,
            result,
        )

        # Step 3: Preserve existing prediction fields and
        # return the case and longitudinal identifiers.
        patient = clinical_case.get("patient", {})

        result["case_id"] = clinical_case["case_id"]
        result["clinical_case"] = clinical_case

        result["patient"] = patient
        result["patient_name"] = patient.get("name", "")
        result["age"] = patient.get("age")
        result["gender"] = patient.get("gender", "")

        result["baseline"] = baseline
        result["lesion_id"] = baseline.get("lesion_id")
        result["monitoring_status"] = baseline.get(
            "monitoring_status",
            "BASELINE_CREATED",
        )

        return jsonify(result), 200

    except FileNotFoundError as exc:
        return jsonify({
            "error": str(exc)
        }), 500

    except ValueError as exc:
        return jsonify({
            "error": str(exc)
        }), 400

    except Exception as exc:
        return jsonify({
            "error": f"Prediction failed: {exc}"
        }), 500


# =========================================================
# PREPROCESSING
# =========================================================

@prediction_bp.post("/preprocess")
def preprocess():
    upload = _get_upload()

    if upload is None:
        return jsonify({
            "error": (
                "No image uploaded. "
                "Use form field 'image'."
            )
        }), 400

    try:
        result = preprocess_image(upload.read())

        return jsonify(result), 200

    except ValueError as exc:
        return jsonify({
            "error": str(exc)
        }), 400

    except Exception as exc:
        return jsonify({
            "error": f"Preprocessing failed: {exc}"
        }), 500


# =========================================================
# QUANTITATIVE ANALYSIS
# =========================================================

@prediction_bp.post("/quantitative-analysis")
def quantitative_analysis():
    upload = _get_upload()

    if upload is None:
        return jsonify({
            "error": (
                "No image uploaded. "
                "Use form field 'image'."
            )
        }), 400

    try:
        image_bytes = upload.read()

        # Get the existing lesion segmentation.
        segmentation = segment_skin_lesion(image_bytes)

        if not segmentation.get("available"):
            return jsonify({
                "available": False,
                "message": (
                    "Lesion segmentation is not available."
                )
            }), 200

        # Decode the original image.
        image_array = np.frombuffer(
            image_bytes,
            np.uint8,
        )

        image = cv2.imdecode(
            image_array,
            cv2.IMREAD_COLOR,
        )

        if image is None:
            return jsonify({
                "error": "Could not decode uploaded image."
            }), 400

        # Decode the segmentation mask.
        mask_data = segmentation.get("mask")

        if not mask_data or "," not in mask_data:
            return jsonify({
                "error": (
                    "Segmentation mask is missing or invalid."
                )
            }), 500

        mask_base64 = mask_data.split(",", 1)[1]
        mask_bytes = base64.b64decode(mask_base64)

        mask_array = np.frombuffer(
            mask_bytes,
            np.uint8,
        )

        mask = cv2.imdecode(
            mask_array,
            cv2.IMREAD_GRAYSCALE,
        )

        if mask is None:
            return jsonify({
                "error": "Could not decode lesion mask."
            }), 500

        # Match image dimensions to the segmentation mask.
        image = cv2.resize(
            image,
            (mask.shape[1], mask.shape[0]),
        )

        result = analyze_lesion(
            image,
            mask,
        )

        return jsonify(result), 200

    except ValueError as exc:
        return jsonify({
            "error": str(exc)
        }), 400

    except Exception as exc:
        return jsonify({
            "error": f"Quantitative analysis failed: {exc}"
        }), 500


# =========================================================
# SEGMENTATION
# =========================================================

@prediction_bp.post("/segment")
def segment():
    upload = _get_upload()

    if upload is None:
        return jsonify({
            "error": (
                "No image uploaded. "
                "Use form field 'image'."
            )
        }), 400

    try:
        result = segment_skin_lesion(upload.read())

        return jsonify(result), 200

    except ValueError as exc:
        return jsonify({
            "error": str(exc)
        }), 400

    except Exception as exc:
        return jsonify({
            "error": f"Segmentation failed: {exc}"
        }), 500
