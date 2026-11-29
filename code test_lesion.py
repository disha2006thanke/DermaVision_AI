import csv
from pathlib import Path

from ai_model.classification.inference import (
    get_device,
    load_model,
    predict_image,
)

BASE_DIR = Path(__file__).resolve().parent

IMAGE_DIR = (
    BASE_DIR
    / "ai_model"
    / "database"
    / "HAM1000"
    / "images_part_1"
)

CSV_PATH = (
    BASE_DIR
    / "ai_model"
    / "database"
    / "HAM1000"
    / "HAM10000_metadata.csv"
)

MODEL_PATH = (
    BASE_DIR
    / "ai_model"
    / "models"
    / "dermavision_efficientnet_b0_best.pth"
)


# -----------------------------
# LOAD ACTUAL LABELS
# -----------------------------

ground_truth = {}

with open(CSV_PATH, "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)

    for row in reader:
        ground_truth[row["image_id"]] = row["dx"]


# -----------------------------
# LOAD MODEL
# -----------------------------

device = get_device("auto")

model = load_model(
    model_path=MODEL_PATH,
    device=device,
)


# -----------------------------
# TEST 100 IMAGES
# -----------------------------

images = sorted(
    IMAGE_DIR.glob("*.jpg")
)[:100]


correct = 0
total = 0


print()
print("=" * 70)
print("DERMAVISION AI - LESION MODEL TEST")
print("=" * 70)
print()

for image_path in images:

    image_id = image_path.stem

    actual = ground_truth.get(image_id)

    if actual is None:
        continue

    try:

        result = predict_image(
            model=model,
            image_path=image_path,
            device=device,
            top_k=3,
        )

        predicted = result["class"]

        confidence = result["confidence"]

    except Exception as e:

        print(f"{image_id} -> ERROR: {e}")
        continue


    is_correct = predicted == actual

    if is_correct:
        correct += 1

    total += 1

    status = "OK" if is_correct else "WRONG"

    print(
        f"{image_id} | "
        f"Actual: {actual:5} | "
        f"Predicted: {predicted:5} | "
        f"Confidence: {confidence:6.2f}% | "
        f"{status}"
    )


# -----------------------------
# FINAL RESULT
# -----------------------------

print()
print("=" * 70)
print("FINAL RESULT")
print("=" * 70)

print(f"Total tested : {total}")
print(f"Correct      : {correct}")
print(f"Wrong        : {total - correct}")

if total > 0:

    accuracy = (
        correct / total
    ) * 100

    print(
        f"Accuracy     : {accuracy:.2f}%"
    )

else:

    print(
        "Accuracy     : Cannot calculate"
    )

print("=" * 70)