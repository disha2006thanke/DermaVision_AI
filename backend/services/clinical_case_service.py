import json
from pathlib import Path
from datetime import datetime

# =========================================================
# PATHS
# =========================================================

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = BASE_DIR / "data"
CASES_FILE = DATA_DIR / "clinical_cases.json"

DATA_DIR.mkdir(exist_ok=True)


# =========================================================
# JSON FILE HELPERS
# =========================================================

def load_cases():
    """
    Load all clinical cases from JSON file.
    """

    if not CASES_FILE.exists():
        return []

    try:
        with open(CASES_FILE, "r", encoding="utf-8") as file:
            data = json.load(file)

            if isinstance(data, list):
                return data

            return []

    except (json.JSONDecodeError, OSError):
        return []


def save_cases(cases):
    """
    Save all clinical cases to JSON file.
    """

    with open(CASES_FILE, "w", encoding="utf-8") as file:
        json.dump(
            cases,
            file,
            indent=2,
            ensure_ascii=False
        )


# =========================================================
# CASE ID
# =========================================================

def generate_case_id():
    """
    Generate a unique case ID.
    Example: CASE-20260924-153045
    """

    timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")

    return f"CASE-{timestamp}"


# =========================================================
# CREATE CASE
# =========================================================

def create_case(
    patient_name="",
    patient_age=None,
    patient_gender="",
    original_image=""
):
    """
    Create a new clinical case.
    """

    cases = load_cases()

    now = datetime.now().isoformat()

    case_id = generate_case_id()

    new_case = {
        "case_id": case_id,

        "patient": {
            "name": patient_name,
            "age": patient_age,
            "gender": patient_gender
        },

        "image": {
            "original": original_image,
            "annotated": ""
        },

        "ai_analysis": {},

        "abcde": {
            "A": "",
            "B": "",
            "C": "",
            "D": "",
            "E": ""
        },

        "ai_case_summary": "",

        "doctor_annotation": {
            "image": "",
            "items": []
        },

        "doctor_notes": "",

        "doctor_advice": "",

        "status": "AI_PENDING",

        "created_at": now,

        "updated_at": now
    }

    cases.append(new_case)

    save_cases(cases)

    return new_case


# =========================================================
# GET ALL CASES
# =========================================================

def get_all_cases():
    """
    Return all clinical cases.
    """

    return load_cases()


# =========================================================
# GET SINGLE CASE
# =========================================================

def get_case(case_id):
    """
    Return one case using case_id.
    """

    cases = load_cases()

    for case in cases:

        if case.get("case_id") == case_id:
            return case

    return None


# =========================================================
# UPDATE CASE
# =========================================================

def update_case(case_id, updates):
    """
    Update an existing clinical case.

    Only the fields provided inside `updates`
    will be changed.
    """

    cases = load_cases()

    for index, case in enumerate(cases):

        if case.get("case_id") != case_id:
            continue

        # ---------------------------------------------
        # Update top-level fields
        # ---------------------------------------------

        for key, value in updates.items():

            if key in [
                "image",
                "ai_analysis",
                "abcde",
                "ai_case_summary",
                "doctor_annotation",
                "doctor_notes",
                "doctor_advice",
                "status"
            ]:
                case[key] = value

        # ---------------------------------------------
        # Update timestamp
        # ---------------------------------------------

        case["updated_at"] = datetime.now().isoformat()

        cases[index] = case

        save_cases(cases)

        return case

    return None


# =========================================================
# DELETE CASE
# =========================================================

def delete_case(case_id):
    """
    Delete a clinical case.
    """

    cases = load_cases()

    updated_cases = [
        case
        for case in cases
        if case.get("case_id") != case_id
    ]

    if len(updated_cases) == len(cases):
        return False

    save_cases(updated_cases)

    return True