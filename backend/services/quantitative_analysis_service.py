import cv2
import numpy as np


def _largest_contour(mask):
    """
    Find the largest lesion contour from a binary mask.
    """
    contours, _ = cv2.findContours(
        mask,
        cv2.RETR_EXTERNAL,
        cv2.CHAIN_APPROX_SIMPLE
    )

    if not contours:
        return None

    return max(contours, key=cv2.contourArea)


def _calculate_colour_variation(image, mask):
    """
    Calculate image-based colour variation inside the lesion.
    Uses Lab colour space and the average standard deviation
    across L, a and b channels.
    """
    lesion_pixels = image[mask > 0]

    if len(lesion_pixels) < 2:
        return 0.0

    lab_image = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
    lab_pixels = lab_image[mask > 0].astype(np.float32)

    std_values = np.std(lab_pixels, axis=0)

    return float(np.mean(std_values))


def analyze_lesion(image, mask):
    """
    Calculate quantitative image measurements from a lesion image
    and its binary segmentation mask.

    Measurements are image-based and expressed in pixels/relative
    image units. They are not physical measurements such as mm.
    """

    if image is None:
        raise ValueError("Invalid image.")

    if mask is None:
        raise ValueError("Invalid lesion mask.")

    # Ensure mask is binary
    mask_binary = np.where(mask > 0, 255, 0).astype(np.uint8)

    contour = _largest_contour(mask_binary)

    if contour is None:
        return {
            "available": False,
            "message": "No lesion contour could be detected."
        }

    # -------------------------
    # Area
    # -------------------------
    area = float(cv2.contourArea(contour))

    # -------------------------
    # Perimeter
    # -------------------------
    perimeter = float(cv2.arcLength(contour, True))

    # -------------------------
    # Length & Width
    # -------------------------
    rect = cv2.minAreaRect(contour)
    (_, _), (w, h), _ = rect

    length = float(max(w, h))
    width = float(min(w, h))

    # -------------------------
    # Aspect Ratio
    # -------------------------
    aspect_ratio = (
        length / width
        if width > 0
        else 0.0
    )

    # -------------------------
    # Circularity
    # Formula:
    # 4πA / P²
    # -------------------------
    circularity = (
        (4.0 * np.pi * area) / (perimeter ** 2)
        if perimeter > 0
        else 0.0
    )

    # Keep within a sensible numerical range
    circularity = float(min(max(circularity, 0.0), 1.0))

    # -------------------------
    # Border Irregularity
    # -------------------------
    hull = cv2.convexHull(contour)
    hull_perimeter = float(cv2.arcLength(hull, True))

    border_irregularity = (
        perimeter / hull_perimeter
        if hull_perimeter > 0
        else 0.0
    )

    # -------------------------
    # Colour Variation
    # -------------------------
    colour_variation = _calculate_colour_variation(
        image,
        mask_binary
    )

    # -------------------------
    # Lesion area percentage
    # -------------------------
    total_pixels = mask_binary.shape[0] * mask_binary.shape[1]

    area_percentage = (
        (area / total_pixels) * 100.0
        if total_pixels > 0
        else 0.0
    )

    return {
        "available": True,

        "area": round(area, 2),
        "area_percentage": round(area_percentage, 2),

        "perimeter": round(perimeter, 2),

        "length": round(length, 2),
        "width": round(width, 2),

        "aspect_ratio": round(aspect_ratio, 3),

        "circularity": round(circularity, 3),

        "border_irregularity": round(
            border_irregularity,
            3
        ),

        "colour_variation": round(
            colour_variation,
            2
        ),

        "units": {
            "area": "pixels²",
            "perimeter": "pixels",
            "length": "pixels",
            "width": "pixels",
            "aspect_ratio": "ratio",
            "circularity": "0–1",
            "border_irregularity": "ratio",
            "colour_variation": "Lab standard deviation"
        },

        "message": (
            "These are image-based quantitative measurements "
            "of the detected lesion. They are not diagnostic "
            "criteria by themselves."
        )
    }