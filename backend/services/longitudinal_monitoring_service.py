from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from backend.services.lesion_measurement_service import (
    calculate_measurements,
    calculate_color_index,
)


# =========================================================
# PATHS
# =========================================================

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = BASE_DIR / "data"

MONITORING_FILE = (
    DATA_DIR / "lesion_monitoring.json"
)

DATA_DIR.mkdir(
    parents=True,
    exist_ok=True
)


# =========================================================
# CONSTANTS
# =========================================================

# This is a visual-change threshold.
# It is NOT a cancer probability.
SIGNIFICANT_CHANGE_THRESHOLD = 30.0


# =========================================================
# INTERNAL HELPERS
# =========================================================

def _now_iso() -> str:
    """
    Return current UTC timestamp.
    """

    return datetime.now(
        timezone.utc
    ).isoformat()


def _load_monitoring_data() -> list:
    """
    Load all longitudinal monitoring
    records from JSON.
    """

    if not MONITORING_FILE.exists():
        return []

    try:
        with open(
            MONITORING_FILE,
            "r",
            encoding="utf-8"
        ) as file:

            data = json.load(file)

        if isinstance(data, list):
            return data

        return []

    except (
        json.JSONDecodeError,
        OSError
    ):
        return []


def _save_monitoring_data(
    data: list
) -> None:
    """
    Save monitoring records to JSON.
    """

    DATA_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    with open(
        MONITORING_FILE,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            data,
            file,
            indent=2,
            ensure_ascii=False
        )


def _resolve_image_path(
    image_path: str
) -> Path:
    """
    Convert stored relative image path
    into an absolute filesystem path.
    """

    path = Path(image_path)

    if path.is_absolute():
        return path

    return BASE_DIR / path


def _safe_float(
    value,
    default: float = 0.0
) -> float:
    """
    Safely convert a value to float.
    """

    try:
        return float(value)
    except (
        TypeError,
        ValueError
    ):
        return default


def _percentage_change(
    baseline: float,
    current: float
) -> float:
    """
    Calculate percentage change.

    Returns 0 when baseline is zero.
    """

    baseline = _safe_float(
        baseline
    )

    current = _safe_float(
        current
    )

    if baseline == 0:
        return 0.0

    return (
        (current - baseline)
        / abs(baseline)
    ) * 100.0


def _absolute_percentage_change(
    baseline: float,
    current: float
) -> float:
    """
    Calculate absolute percentage change.
    """

    return abs(
        _percentage_change(
            baseline,
            current
        )
    )


# =========================================================
# CREATE BASELINE
# =========================================================

def create_baseline(
    case_id: str,
    patient_name: str,
    image_path: str,
    ai_analysis: dict
) -> dict:
    """
    Create a longitudinal monitoring baseline.

    The existing AI prediction is preserved.

    This function only creates a monitoring record
    for the already uploaded image.
    """

    data = _load_monitoring_data()

    lesion_id = (
        f"LESION-"
        f"{uuid4().hex[:8].upper()}"
    )

    full_image_path = _resolve_image_path(
        image_path
    )

    if not full_image_path.exists():
        raise FileNotFoundError(
            "Baseline image not found: "
            f"{full_image_path}"
        )

    # -----------------------------------------------------
    # Calculate baseline measurements
    # -----------------------------------------------------

    measurements = calculate_measurements(
        str(full_image_path)
    )

    color_index = calculate_color_index(
        str(full_image_path)
    )

    measurements = {
        "area": _safe_float(
            measurements.get(
                "area",
                0.0
            )
        ),

        "diameter": _safe_float(
            measurements.get(
                "diameter",
                0.0
            )
        ),

        "circularity": _safe_float(
            measurements.get(
                "circularity",
                0.0
            )
        ),

        "color_index": _safe_float(
            color_index
        )
    }

    baseline = {
        "lesion_id": lesion_id,

        "case_id": case_id,

        "patient_name": patient_name,

        "created_at": _now_iso(),

        "baseline": {
            "image_path": image_path,

            "created_at": _now_iso(),

            "ai_analysis": ai_analysis,

            "measurements": measurements
        },

        "followups": [],

        "monitoring_status": (
            "BASELINE_CREATED"
        ),

        "latest_change_score": 0.0,

        "doctor_alert": {
            "required": False,
            "reason": None
        }
    }

    data.append(
        baseline
    )

    _save_monitoring_data(
        data
    )

    return baseline


# =========================================================
# GET SINGLE LESION
# =========================================================

def get_lesion(
    lesion_id: str
) -> dict | None:
    """
    Return a single lesion monitoring record.
    """

    data = _load_monitoring_data()

    for lesion in data:

        if (
            lesion.get("lesion_id")
            == lesion_id
        ):
            return lesion

    return None


# =========================================================
# GET ALL LESIONS
# =========================================================

def get_all_lesions() -> list:
    """
    Return all monitoring records.
    """

    return _load_monitoring_data()


# =========================================================
# ADD FOLLOW-UP
# =========================================================

def add_followup(
    lesion_id: str,
    image_path: str,
    ai_analysis: dict
) -> dict:
    """
    Add a follow-up image to an existing lesion.

    The follow-up image receives its own
    visual measurements.

    Comparison is performed against
    the baseline image.
    """

    data = _load_monitoring_data()

    for lesion in data:

        if (
            lesion.get("lesion_id")
            != lesion_id
        ):
            continue

        full_image_path = _resolve_image_path(
            image_path
        )

        if not full_image_path.exists():
            raise FileNotFoundError(
                "Follow-up image not found: "
                f"{full_image_path}"
            )

        # -------------------------------------------------
        # Calculate follow-up measurements
        # -------------------------------------------------

        measurements = calculate_measurements(
            str(full_image_path)
        )

        color_index = calculate_color_index(
            str(full_image_path)
        )

        measurements = {
            "area": _safe_float(
                measurements.get(
                    "area",
                    0.0
                )
            ),

            "diameter": _safe_float(
                measurements.get(
                    "diameter",
                    0.0
                )
            ),

            "circularity": _safe_float(
                measurements.get(
                    "circularity",
                    0.0
                )
            ),

            "color_index": _safe_float(
                color_index
            )
        }

        followup = {
            "followup_id": (
                f"FOLLOWUP-"
                f"{uuid4().hex[:8].upper()}"
            ),

            "created_at": _now_iso(),

            "image_path": image_path,

            "ai_analysis": ai_analysis,

            "measurements": measurements,

            "comparison": None,

            "change_score": 0.0,

            "doctor_alert": {
                "required": False,
                "reason": None
            }
        }

        lesion.setdefault(
            "followups",
            []
        ).append(
            followup
        )

        # -------------------------------------------------
        # Save
        # -------------------------------------------------

        _save_monitoring_data(
            data
        )

        return followup

    raise ValueError(
        f"Lesion not found: {lesion_id}"
    )


# =========================================================
# COMPARE BASELINE WITH FOLLOW-UP
# =========================================================

def compare_baseline_with_followup(
    lesion_id: str,
    followup_id: str
) -> dict:
    """
    Compare baseline and follow-up measurements.

    This calculates visual change only.

    It does NOT calculate cancer probability.
    """

    data = _load_monitoring_data()

    for lesion in data:

        if (
            lesion.get("lesion_id")
            != lesion_id
        ):
            continue

        baseline = lesion.get(
            "baseline",
            {}
        )

        baseline_measurements = (
            baseline.get(
                "measurements",
                {}
            )
        )

        baseline_area = _safe_float(
            baseline_measurements.get(
                "area",
                0.0
            )
        )

        baseline_diameter = _safe_float(
            baseline_measurements.get(
                "diameter",
                0.0
            )
        )

        baseline_circularity = _safe_float(
            baseline_measurements.get(
                "circularity",
                0.0
            )
        )

        baseline_color = _safe_float(
            baseline_measurements.get(
                "color_index",
                0.0
            )
        )

        for followup in lesion.get(
            "followups",
            []
        ):

            if (
                followup.get(
                    "followup_id"
                )
                != followup_id
            ):
                continue

            followup_measurements = (
                followup.get(
                    "measurements",
                    {}
                )
            )

            followup_area = _safe_float(
                followup_measurements.get(
                    "area",
                    0.0
                )
            )

            followup_diameter = _safe_float(
                followup_measurements.get(
                    "diameter",
                    0.0
                )
            )

            followup_circularity = _safe_float(
                followup_measurements.get(
                    "circularity",
                    0.0
                )
            )

            followup_color = _safe_float(
                followup_measurements.get(
                    "color_index",
                    0.0
                )
            )

            # -------------------------------------------------
            # Calculate changes
            # -------------------------------------------------

            area_change = _percentage_change(
                baseline_area,
                followup_area
            )

            diameter_change = _percentage_change(
                baseline_diameter,
                followup_diameter
            )

            circularity_change = (
                _percentage_change(
                    baseline_circularity,
                    followup_circularity
                )
            )

            color_change = _percentage_change(
                baseline_color,
                followup_color
            )

            # -------------------------------------------------
            # Absolute changes
            # -------------------------------------------------

            area_change_abs = abs(
                area_change
            )

            diameter_change_abs = abs(
                diameter_change
            )

            circularity_change_abs = abs(
                circularity_change
            )

            color_change_abs = abs(
                color_change
            )

            # -------------------------------------------------
            # Overall visual change score
            # -------------------------------------------------
            #
            # This is NOT cancer probability.
            #
            # Weighted visual-change score:
            #
            # Area         = 35%
            # Diameter     = 25%
            # Circularity  = 20%
            # Color        = 20%
            #
            # Each component is capped at 100.
            # -------------------------------------------------

            area_component = min(
                area_change_abs,
                100.0
            )

            diameter_component = min(
                diameter_change_abs,
                100.0
            )

            circularity_component = min(
                circularity_change_abs,
                100.0
            )

            color_component = min(
                color_change_abs,
                100.0
            )

            change_score = (
                area_component * 0.35
                +
                diameter_component * 0.25
                +
                circularity_component * 0.20
                +
                color_component * 0.20
            )

            change_score = round(
                min(
                    max(
                        change_score,
                        0.0
                    ),
                    100.0
                ),
                2
            )

            # -------------------------------------------------
            # Doctor review alert
            # -------------------------------------------------

            significant_change = (
                change_score
                >= SIGNIFICANT_CHANGE_THRESHOLD
            )

            if significant_change:

                alert_reason = (
                    "Significant visual change "
                    "detected between baseline "
                    "and follow-up. Doctor review "
                    "is recommended."
                )

                monitoring_status = (
                    "DOCTOR_REVIEW_REQUIRED"
                )

            else:

                alert_reason = None

                monitoring_status = (
                    "MONITORING_CONTINUES"
                )

            # -------------------------------------------------
            # Comparison result
            # -------------------------------------------------

            comparison = {

                "comparison_type": (
                    "visual_change"
                ),

                "baseline": {
                    "area": round(
                        baseline_area,
                        2
                    ),

                    "diameter": round(
                        baseline_diameter,
                        2
                    ),

                    "circularity": round(
                        baseline_circularity,
                        4
                    ),

                    "color_index": round(
                        baseline_color,
                        4
                    )
                },

                "followup": {
                    "area": round(
                        followup_area,
                        2
                    ),

                    "diameter": round(
                        followup_diameter,
                        2
                    ),

                    "circularity": round(
                        followup_circularity,
                        4
                    ),

                    "color_index": round(
                        followup_color,
                        4
                    )
                },

                "change": {
                    "area_percent": round(
                        area_change,
                        2
                    ),

                    "diameter_percent": round(
                        diameter_change,
                        2
                    ),

                    "circularity_percent": round(
                        circularity_change,
                        2
                    ),

                    "color_percent": round(
                        color_change,
                        2
                    )
                },

                "visual_change_score": (
                    change_score
                ),

                "significant_change": (
                    significant_change
                ),

                "monitoring_status": (
                    monitoring_status
                ),

                "doctor_review": {
                    "required": (
                        significant_change
                    ),

                    "reason": alert_reason
                }
            }

            # -------------------------------------------------
            # Save comparison
            # -------------------------------------------------

            followup[
                "comparison"
            ] = comparison

            followup[
                "change_score"
            ] = change_score

            followup[
                "doctor_alert"
            ] = {
                "required": (
                    significant_change
                ),

                "reason": alert_reason
            }

            lesion[
                "latest_change_score"
            ] = change_score

            lesion[
                "monitoring_status"
            ] = monitoring_status

            lesion[
                "doctor_alert"
            ] = {
                "required": (
                    significant_change
                ),

                "reason": alert_reason
            }

            _save_monitoring_data(
                data
            )

            return comparison

    raise ValueError(
        f"Follow-up not found: {followup_id}"
    )


# =========================================================
# COMPARE LATEST FOLLOW-UP
# =========================================================

def compare_latest_followup(
    lesion_id: str
) -> dict:
    """
    Compare the latest follow-up
    against the baseline.
    """

    lesion = get_lesion(
        lesion_id
    )

    if lesion is None:
        raise ValueError(
            f"Lesion not found: {lesion_id}"
        )

    followups = lesion.get(
        "followups",
        []
    )

    if not followups:
        raise ValueError(
            "No follow-up available "
            "for this lesion."
        )

    latest_followup = followups[-1]

    return compare_baseline_with_followup(
        lesion_id=lesion_id,
        followup_id=latest_followup[
            "followup_id"
        ]
    )


# =========================================================
# LONGITUDINAL TIMELINE
# =========================================================

def get_timeline(
    lesion_id: str
) -> list:
    """
    Return baseline + all follow-ups
    as a chronological monitoring timeline.
    """

    lesion = get_lesion(
        lesion_id
    )

    if lesion is None:
        raise ValueError(
            f"Lesion not found: {lesion_id}"
        )

    timeline = []

    baseline = lesion.get(
        "baseline",
        {}
    )

    timeline.append({
        "type": "baseline",

        "id": lesion_id,

        "created_at": baseline.get(
            "created_at"
        ),

        "image_path": baseline.get(
            "image_path"
        ),

        "measurements": baseline.get(
            "measurements",
            {}
        ),

        "change_score": 0.0,

        "doctor_alert": {
            "required": False,
            "reason": None
        }
    })

    for followup in lesion.get(
        "followups",
        []
    ):

        timeline.append({
            "type": "followup",

            "id": followup.get(
                "followup_id"
            ),

            "created_at": followup.get(
                "created_at"
            ),

            "image_path": followup.get(
                "image_path"
            ),

            "measurements": followup.get(
                "measurements",
                {}
            ),

            "change_score": followup.get(
                "change_score",
                0.0
            ),

            "doctor_alert": followup.get(
                "doctor_alert",
                {
                    "required": False,
                    "reason": None
                }
            ),

            "comparison": followup.get(
                "comparison"
            )
        })

    return timeline


# =========================================================
# DELETE LESION
# =========================================================

def delete_lesion(
    lesion_id: str
) -> bool:
    """
    Delete a lesion monitoring record
    from the JSON file.
    """

    data = _load_monitoring_data()

    original_count = len(data)

    filtered_data = [
        lesion
        for lesion in data
        if lesion.get(
            "lesion_id"
        ) != lesion_id
    ]

    if len(filtered_data) == original_count:
        return False

    _save_monitoring_data(
        filtered_data
    )

    return True