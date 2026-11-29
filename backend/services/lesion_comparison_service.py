from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np


# =========================================================
# IMAGE LOADING
# =========================================================

def _load_image(image_path: str) -> np.ndarray:
    """
    Load an image from disk.
    """

    image = cv2.imread(image_path)

    if image is None:
        raise ValueError(
            f"Unable to read image: {image_path}"
        )

    return image


# =========================================================
# IMAGE ALIGNMENT
# =========================================================

def align_images(
    baseline_path: str,
    followup_path: str
) -> tuple[np.ndarray, np.ndarray]:
    """
    Align the follow-up image to the baseline image.

    This helps reduce differences caused by
    small changes in image position or scale.

    Returns:
        aligned_baseline,
        aligned_followup
    """

    baseline = _load_image(
        baseline_path
    )

    followup = _load_image(
        followup_path
    )

    # Same working resolution
    target_size = (512, 512)

    baseline = cv2.resize(
        baseline,
        target_size,
        interpolation=cv2.INTER_AREA
    )

    followup = cv2.resize(
        followup,
        target_size,
        interpolation=cv2.INTER_AREA
    )

    baseline_gray = cv2.cvtColor(
        baseline,
        cv2.COLOR_BGR2GRAY
    )

    followup_gray = cv2.cvtColor(
        followup,
        cv2.COLOR_BGR2GRAY
    )

    # ORB feature detection
    orb = cv2.ORB_create(
        nfeatures=1000
    )

    keypoints1, descriptors1 = (
        orb.detectAndCompute(
            baseline_gray,
            None
        )
    )

    keypoints2, descriptors2 = (
        orb.detectAndCompute(
            followup_gray,
            None
        )
    )

    # If features cannot be detected,
    # use resized images directly.
    if (
        descriptors1 is None
        or descriptors2 is None
        or len(keypoints1) < 4
        or len(keypoints2) < 4
    ):
        return baseline, followup

    matcher = cv2.BFMatcher(
        cv2.NORM_HAMMING,
        crossCheck=True
    )

    matches = matcher.match(
        descriptors1,
        descriptors2
    )

    if len(matches) < 4:
        return baseline, followup

    matches = sorted(
        matches,
        key=lambda match: match.distance
    )

    # Use the strongest matches
    good_matches = matches[
        :min(100, len(matches))
    ]

    points1 = np.float32([
        keypoints1[m.queryIdx].pt
        for m in good_matches
    ]).reshape(-1, 1, 2)

    points2 = np.float32([
        keypoints2[m.trainIdx].pt
        for m in good_matches
    ]).reshape(-1, 1, 2)

    homography, mask = cv2.findHomography(
        points2,
        points1,
        cv2.RANSAC,
        5.0
    )

    if homography is None:
        return baseline, followup

    aligned_followup = cv2.warpPerspective(
        followup,
        homography,
        target_size
    )

    return baseline, aligned_followup


# =========================================================
# SAME LESION VERIFICATION
# =========================================================

def verify_same_lesion(
    baseline_path: str,
    followup_path: str
) -> dict:
    """
    Verify whether baseline and follow-up images
    appear to represent the same lesion.

    This is a visual consistency check.

    It does NOT identify a patient.
    """

    baseline = _load_image(
        baseline_path
    )

    followup = _load_image(
        followup_path
    )

    baseline = cv2.resize(
        baseline,
        (512, 512),
        interpolation=cv2.INTER_AREA
    )

    followup = cv2.resize(
        followup,
        (512, 512),
        interpolation=cv2.INTER_AREA
    )

    gray1 = cv2.cvtColor(
        baseline,
        cv2.COLOR_BGR2GRAY
    )

    gray2 = cv2.cvtColor(
        followup,
        cv2.COLOR_BGR2GRAY
    )

    orb = cv2.ORB_create(
        nfeatures=1500
    )

    keypoints1, descriptors1 = (
        orb.detectAndCompute(
            gray1,
            None
        )
    )

    keypoints2, descriptors2 = (
        orb.detectAndCompute(
            gray2,
            None
        )
    )

    if (
        descriptors1 is None
        or descriptors2 is None
    ):
        return {
            "same_lesion": False,
            "similarity_score": 0.0,
            "matched_features": 0,
            "message": (
                "Unable to verify lesion "
                "correspondence."
            )
        }

    matcher = cv2.BFMatcher(
        cv2.NORM_HAMMING,
        crossCheck=True
    )

    matches = matcher.match(
        descriptors1,
        descriptors2
    )

    if not matches:
        return {
            "same_lesion": False,
            "similarity_score": 0.0,
            "matched_features": 0,
            "message": (
                "No corresponding visual "
                "features were found."
            )
        }

    matches = sorted(
        matches,
        key=lambda match: match.distance
    )

    # ORB distance normally ranges from
    # 0 (very similar) to larger values.
    #
    # Convert average distance into
    # an approximate similarity score.
    top_matches = matches[
        :min(100, len(matches))
    ]

    average_distance = float(
        np.mean([
            match.distance
            for match in top_matches
        ])
    )

    similarity_score = max(
        0.0,
        min(
            100.0,
            100.0
            - (
                average_distance
                / 2.0
            )
        )
    )

    matched_features = len(
        top_matches
    )

    # This threshold is intentionally conservative
    # for a prototype-level same-lesion check.
    same_lesion = (
        matched_features >= 10
        and similarity_score >= 50.0
    )

    if same_lesion:
        message = (
            "Images appear to represent "
            "the same lesion."
        )
    else:
        message = (
            "Images may represent different "
            "lesions or have insufficient "
            "visual correspondence."
        )

    return {
        "same_lesion": bool(
            same_lesion
        ),

        "similarity_score": round(
            similarity_score,
            2
        ),

        "matched_features": (
            matched_features
        ),

        "message": message
    }


# =========================================================
# DIFFERENCE HEATMAP
# =========================================================

def generate_difference_heatmap(
    baseline_path: str,
    followup_path: str,
    output_path: str
) -> dict:
    """
    Generate a visual difference heatmap
    between baseline and follow-up images.

    The heatmap highlights regions where
    the two aligned images differ.

    It does NOT represent cancer probability.
    """

    baseline, aligned_followup = (
        align_images(
            baseline_path,
            followup_path
        )
    )

    baseline_gray = cv2.cvtColor(
        baseline,
        cv2.COLOR_BGR2GRAY
    )

    followup_gray = cv2.cvtColor(
        aligned_followup,
        cv2.COLOR_BGR2GRAY
    )

    # Absolute pixel difference
    difference = cv2.absdiff(
        baseline_gray,
        followup_gray
    )

    # Smooth noise
    difference = cv2.GaussianBlur(
        difference,
        (5, 5),
        0
    )

    # Normalize to 0-255
    normalized = cv2.normalize(
        difference,
        None,
        0,
        255,
        cv2.NORM_MINMAX
    )

    # Apply heatmap
    heatmap = cv2.applyColorMap(
        normalized,
        cv2.COLORMAP_JET
    )

    # Blend with follow-up image
    overlay = cv2.addWeighted(
        aligned_followup,
        0.60,
        heatmap,
        0.40,
        0
    )

    output = Path(
        output_path
    )

    output.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    success = cv2.imwrite(
        str(output),
        overlay
    )

    if not success:
        raise ValueError(
            "Unable to save difference heatmap."
        )

    # Calculate overall pixel difference
    mean_difference = float(
        np.mean(normalized)
    )

    return {
        "heatmap_path": str(output),

        "mean_pixel_difference": round(
            mean_difference,
            2
        ),

        "message": (
            "Difference heatmap generated "
            "successfully."
        )
    }