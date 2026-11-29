from __future__ import annotations

import cv2
import numpy as np


def _load_image(image_path: str) -> np.ndarray:
    image = cv2.imread(image_path)

    if image is None:
        raise ValueError(
            f"Unable to read image: {image_path}"
        )

    return image


def _extract_lesion_mask(
    image: np.ndarray
) -> np.ndarray:
    """
    Create an initial lesion mask.

    This is only a foundation for the monitoring module.
    It does NOT change the existing AI classification model.
    """

    gray = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2GRAY
    )

    # Reduce small image noise
    blurred = cv2.GaussianBlur(
        gray,
        (5, 5),
        0
    )

    # Otsu threshold
    _, mask = cv2.threshold(
        blurred,
        0,
        255,
        cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU
    )

    # Remove small noise
    kernel = np.ones(
        (5, 5),
        np.uint8
    )

    mask = cv2.morphologyEx(
        mask,
        cv2.MORPH_OPEN,
        kernel
    )

    # Fill small gaps
    mask = cv2.morphologyEx(
        mask,
        cv2.MORPH_CLOSE,
        kernel
    )

    return mask


def calculate_measurements(
    image_path: str
) -> dict:

    image = _load_image(image_path)

    mask = _extract_lesion_mask(image)

    contours, _ = cv2.findContours(
        mask,
        cv2.RETR_EXTERNAL,
        cv2.CHAIN_APPROX_SIMPLE
    )

    if not contours:
        return {
            "area": 0.0,
            "diameter": 0.0,
            "circularity": 0.0
        }

    # Select largest detected region
    contour = max(
        contours,
        key=cv2.contourArea
    )

    area = float(
        cv2.contourArea(contour)
    )

    perimeter = float(
        cv2.arcLength(
            contour,
            True
        )
    )

    if perimeter > 0:
        circularity = float(
            (4.0 * np.pi * area)
            / (perimeter * perimeter)
        )
    else:
        circularity = 0.0

    (_, _), radius = cv2.minEnclosingCircle(
        contour
    )

    diameter = float(
        radius * 2.0
    )

    return {
        "area": round(area, 2),
        "diameter": round(diameter, 2),
        "circularity": round(
            circularity,
            4
        )
    }



def calculate_color_index(
    image_path: str
) -> float:
    """
    Calculate a simple color index for the lesion.

    This is a visual measurement for longitudinal
    comparison. It is NOT a cancer probability.
    """

    image = _load_image(
        image_path
    )

    mask = _extract_lesion_mask(
        image
    )

    pixels = image[
        mask > 0
    ]

    if pixels.size == 0:
        return 0.0

    # Convert BGR image to LAB color space
    lab_image = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2LAB
    )

    lab_pixels = lab_image[
        mask > 0
    ]

    # Mean LAB values of detected lesion region
    mean_lab = np.mean(
        lab_pixels,
        axis=0
    )

    a_value = float(
        mean_lab[1]
    )

    b_value = float(
        mean_lab[2]
    )

    # Distance from neutral LAB chromatic point
    color_index = float(
        np.sqrt(
            (a_value - 128.0) ** 2
            +
            (b_value - 128.0) ** 2
        )
    )

    return round(
        color_index,
        4
    )