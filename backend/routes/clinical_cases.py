from flask import Blueprint, request, jsonify

from backend.services.clinical_case_service import (
    create_case,
    get_all_cases,
    get_case,
    update_case,
    delete_case
)


# =========================================================
# BLUEPRINT
# =========================================================

clinical_cases_bp = Blueprint(
    "clinical_cases",
    __name__
)


# =========================================================
# CREATE CASE
# POST /api/cases
# =========================================================

@clinical_cases_bp.post("/cases")
def create_clinical_case():

    data = request.get_json(silent=True) or {}

    patient = data.get("patient", {})

    case = create_case(
        patient_name=patient.get("name", ""),
        patient_age=patient.get("age"),
        patient_gender=patient.get("gender", ""),
        original_image=data.get("original_image", "")
    )

    return jsonify({
        "success": True,
        "message": "Clinical case created successfully",
        "case": case
    }), 201


# =========================================================
# GET ALL CASES
# GET /api/cases
# =========================================================

@clinical_cases_bp.get("/cases")
def get_clinical_cases():

    cases = get_all_cases()

    return jsonify({
        "success": True,
        "count": len(cases),
        "cases": cases
    }), 200


# =========================================================
# GET SINGLE CASE
# GET /api/cases/<case_id>
# =========================================================

@clinical_cases_bp.get("/cases/<case_id>")
def get_single_clinical_case(case_id):

    case = get_case(case_id)

    if case is None:

        return jsonify({
            "success": False,
            "message": "Case not found"
        }), 404

    return jsonify({
        "success": True,
        "case": case
    }), 200


# =========================================================
# UPDATE CASE
# PUT /api/cases/<case_id>
# =========================================================

@clinical_cases_bp.put("/cases/<case_id>")
def update_clinical_case(case_id):

    data = request.get_json(silent=True) or {}

    updated_case = update_case(
        case_id,
        data
    )

    if updated_case is None:

        return jsonify({
            "success": False,
            "message": "Case not found"
        }), 404

    return jsonify({
        "success": True,
        "message": "Case updated successfully",
        "case": updated_case
    }), 200


# =========================================================
# DELETE CASE
# DELETE /api/cases/<case_id>
# =========================================================

@clinical_cases_bp.delete("/cases/<case_id>")
def delete_clinical_case(case_id):

    deleted = delete_case(case_id)

    if not deleted:

        return jsonify({
            "success": False,
            "message": "Case not found"
        }), 404

    return jsonify({
        "success": True,
        "message": "Case deleted successfully"
    }), 200








# =========================================================
# GENERATE AI CASE SUMMARY
# POST /api/cases/<case_id>/summary
# =========================================================

@clinical_cases_bp.post("/cases/<case_id>/summary")
def generate_case_summary(case_id):

    from backend.services.report_service import (
        generate_ai_case_summary
    )

    case = get_case(case_id)

    if case is None:

        return jsonify({
            "success": False,
            "message": "Case not found"
        }), 404

    try:

        summary = generate_ai_case_summary(case)

        updated_case = update_case(
            case_id,
            {
                "ai_case_summary": summary,
                "status": "SUMMARY_COMPLETED"
            }
        )

        return jsonify({
            "success": True,
            "message": "AI case summary generated successfully",
            "case": updated_case
        }), 200

    except Exception as exc:

        return jsonify({
            "success": False,
            "message": f"Summary generation failed: {exc}"
        }), 500