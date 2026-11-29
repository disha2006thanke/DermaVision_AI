import csv
from pathlib import Path

from backend.services.prediction_service import predict_uploaded_image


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


# Load actual labels
ground_truth = {}

with open(CSV_PATH, "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)

    for row in reader:
        ground_truth[row["image_id"]] = row["dx"]


# Test first 20 images
images = sorted(IMAGE_DIR.glob("*.jpg"))[:20]

correct = 0
total = 0

print()
print("==============================================")
print("DERMAVISION AI - AUTOMATED PIPELINE TEST")
print("==============================================")
print()


for image_path in images:

    image_id = image_path.stem
    actual = ground_truth.get(image_id)

    if actual is None:
        continue

    try:

        image_bytes = image_path.read_bytes()

        result = predict_uploaded_image(image_bytes)

        predicted = result.get(
            "predicted_class",
            "unknown"
        )

        result_type = result.get(
            "result_type",
            "unknown"
        )

        confidence = result.get(
            "confidence",
            0
        )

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
        f"Predicted: {predicted:20} | "
        f"Type: {result_type:10} | "
        f"Confidence: {confidence:6.2f}% | "
        f"{status}"
    )


print()
print("==============================================")
print("FINAL RESULT")
print("==============================================")

print(f"Total tested : {total}")
print(f"Correct      : {correct}")
print(f"Wrong        : {total - correct}")

if total > 0:

    accuracy = (correct / total) * 100

    print(f"Accuracy     : {accuracy:.2f}%")

else:

    print("Accuracy     : Cannot calculate")

print("==============================================")