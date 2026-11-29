from __future__ import annotations

from pathlib import Path
from uuid import uuid4

from flask import Blueprint, jsonify, request

from backend.services.longitudinal_monitoring_service import (
    add_followup,
    compare_baseline_with_followup,
    get_lesion,
    get_all_lesions,
)

from backend.services.lesion_comparison_service import (
    verify_same_lesion,
    generate_difference_heatmap,
)


longitudinal_bp = Blueprint(
    "longitudinal",
    __name__
)


# =========================================================
# PATHS
# =========================================================

BASE_DIR = (
    Path(__file__).resolve().parent.parent
)

UPLOAD_DIR = BASE_DIR / "uploads"

UPLOAD_DIR.mkdir(
    parents=True,
    exist_ok=True
)


ALLOWED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp"
}


# =========================================================
# HELPER
# =========================================================

def _save_uploaded_image(upload) -> str:
    """
    Save uploaded follow-up image
    and return its relative path.
    """

    original_filename = (
        upload.filename
        or "followup.jpg"
    )

    extension = (
        Path(
            original_filename
        ).suffix.lower()
    )

    if extension not in ALLOWED_EXTENSIONS:
        extension = ".jpg"

    filename = (
        f"{uuid4().hex}"
        f"{extension}"
    )

    destination = (
        UPLOAD_DIR / filename
    )

    upload.save(
        str(destination)
    )

    return (
        f"uploads/{filename}"
    )


# =========================================================
# GET ALL MONITORING RECORDS
# =========================================================

@longitudinal_bp.get(
    "/monitoring"
)
def all_monitoring_records():
    """
    Return all longitudinal lesion
    monitoring records.

    Used by Doctor Dashboard to detect
    longitudinal doctor-review alerts.
    """

    try:

        records = get_all_lesions()

        return jsonify({
            "success": True,
            "lesions": records
        }), 200

    except Exception as exc:

        return jsonify({
            "success": False,
            "error": (
                "Unable to load monitoring "
                f"records: {exc}"
            )
        }), 500


# =========================================================
# ADD FOLLOW-UP
# =========================================================

@longitudinal_bp.post(
    "/monitoring/<lesion_id>/followup"
)
def create_followup(
    lesion_id: str
):
    """
    Upload a follow-up image for an
    existing monitored lesion.
    """

    # -----------------------------------------------------
    # Check lesion
    # -----------------------------------------------------

    lesion = get_lesion(
        lesion_id
    )

    if lesion is None:

        return jsonify({
            "error": (
                f"Lesion not found: "
                f"{lesion_id}"
            )
        }), 404


    # -----------------------------------------------------
    # Get image
    # -----------------------------------------------------

    upload = (
        request.files.get("image")
        or request.files.get("file")
    )

    if upload is None:

        return jsonify({
            "error": (
                "No follow-up image uploaded. "
                "Use form field 'image'."
            )
        }), 400


    if not upload.filename:

        return jsonify({
            "error": (
                "Uploaded file has "
                "no filename."
            )
        }), 400


    try:

        # -------------------------------------------------
        # Save image
        # -------------------------------------------------

        image_path = _save_uploaded_image(
            upload
        )


        # -------------------------------------------------
        # Baseline image
        # -------------------------------------------------

        baseline_path = (
            lesion[
                "baseline"
            ][
                "image_path"
            ]
        )

        baseline_full_path = (
            BASE_DIR / baseline_path
        )

        followup_full_path = (
            BASE_DIR / image_path
        )


        # -------------------------------------------------
        # Verify same lesion
        # -------------------------------------------------

        verification = (
            verify_same_lesion(
                str(
                    baseline_full_path
                ),
                str(
                    followup_full_path
                )
            )
        )


        if not verification[
            "same_lesion"
        ]:

            return jsonify({

                "success": False,

                "error": (
                    "The follow-up image "
                    "could not be verified "
                    "as the same lesion."
                ),

                "same_lesion": False,

                "verification": verification

            }), 400


        # -------------------------------------------------
        # Existing AI analysis
        # -------------------------------------------------

        ai_analysis = {}


        if request.form.get(
            "ai_analysis"
        ):

            import json

            try:

                ai_analysis = json.loads(
                    request.form.get(
                        "ai_analysis"
                    )
                )

            except json.JSONDecodeError:

                ai_analysis = {}


        # -------------------------------------------------
        # Add follow-up measurement
        # -------------------------------------------------

        followup = add_followup(
            lesion_id=lesion_id,
            image_path=image_path,
            ai_analysis=ai_analysis
        )


        followup_id = (
            followup[
                "followup_id"
            ]
        )


        # -------------------------------------------------
        # Compare baseline
        # -------------------------------------------------

        comparison = (
            compare_baseline_with_followup(
                lesion_id=lesion_id,
                followup_id=followup_id
            )
        )


        # -------------------------------------------------
        # Generate difference heatmap
        # -------------------------------------------------

        heatmap_filename = (
            f"heatmap_"
            f"{uuid4().hex}"
            f".jpg"
        )

        heatmap_path = (
            UPLOAD_DIR
            / heatmap_filename
        )


        heatmap_result = (
            generate_difference_heatmap(
                baseline_path=(
                    str(
                        baseline_full_path
                    )
                ),
                followup_path=(
                    str(
                        followup_full_path
                    )
                ),
                output_path=(
                    str(
                        heatmap_path
                    )
                )
            )
        )


        # -------------------------------------------------
        # Get latest monitoring status
        # -------------------------------------------------

        latest_lesion = get_lesion(
            lesion_id
        )


        if latest_lesion is None:

            return jsonify({
                "success": False,
                "error": (
                    "Unable to retrieve "
                    "updated lesion record."
                )
            }), 500


        # -------------------------------------------------
        # Final response
        # -------------------------------------------------

        return jsonify({

            "success": True,

            "message": (
                "Follow-up image "
                "processed successfully."
            ),

            "lesion_id": lesion_id,

            "followup_id": followup_id,

            "same_lesion": True,

            "verification": verification,

            "followup": followup,

            "comparison": comparison,

            "heatmap": {

                "image_path": (
                    f"uploads/"
                    f"{heatmap_filename}"
                ),

                "mean_pixel_difference": (
                    heatmap_result[
                        "mean_pixel_difference"
                    ]
                )

            },

            "doctor_alert": (
                latest_lesion[
                    "doctor_alert"
                ]
            ),

            "monitoring_status": (
                latest_lesion[
                    "monitoring_status"
                ]
            ),

            "visual_change_score": (
                latest_lesion[
                    "latest_change_score"
                ]
            )

        }), 200


    # =====================================================
    # ERRORS
    # =====================================================

    except ValueError as exc:

        return jsonify({
            "error": str(exc)
        }), 400


    except FileNotFoundError as exc:

        return jsonify({
            "error": str(exc)
        }), 404


    except Exception as exc:

        return jsonify({
            "error": (
                "Follow-up processing failed: "
                f"{exc}"
            )
        }), 500


# =========================================================
# GET SINGLE MONITORING RECORD
# =========================================================

@longitudinal_bp.get(
    "/monitoring/<lesion_id>"
)
def monitoring_details(
    lesion_id: str
):
    """
    Return the complete longitudinal
    monitoring record for one lesion.
    """

    lesion = get_lesion(
        lesion_id
    )

    if lesion is None:

        return jsonify({
            "error": (
                f"Lesion not found: "
                f"{lesion_id}"
            )
        }), 404


    return jsonify({

        "success": True,

        "lesion": lesion

    }), 200