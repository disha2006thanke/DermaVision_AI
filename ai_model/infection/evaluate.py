import os
import json
import numpy as np
import torch
import matplotlib.pyplot as plt

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
    ConfusionMatrixDisplay,
)

from model import create_model, CLASS_NAMES, NUM_CLASSES
from dataset import create_datasets


# ============================================================
# CONFIGURATION
# ============================================================

PROJECT_ROOT = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..")
)

MODEL_PATH = os.path.join(
    PROJECT_ROOT,
    "ai_model",
    "infection",
    "models",
    "dermavision_infection_efficientnet_b0_best.pth",
)

DATASET_ROOT = os.path.join(
    PROJECT_ROOT,
    "ai_model",
    "infection",
    "dataset",
    "skin-disease-dataset",
)

OUTPUT_DIR = os.path.join(
    PROJECT_ROOT,
    "ai_model",
    "infection",
    "training",
)

CONFUSION_MATRIX_PATH = os.path.join(
    OUTPUT_DIR,
    "confusion_matrix.png",
)

EVALUATION_JSON_PATH = os.path.join(
    OUTPUT_DIR,
    "evaluation_results.json",
)

BATCH_SIZE = 8
NUM_WORKERS = 0


# ============================================================
# DEVICE
# ============================================================

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

print("=" * 70)
print("DERMAVISION AI - INFECTION MODEL EVALUATION")
print("=" * 70)

print(f"Device      : {DEVICE}")
print(f"Model Path  : {MODEL_PATH}")
print(f"Dataset Path: {DATASET_ROOT}")


# ============================================================
# CHECK FILES
# ============================================================

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(
        f"\nModel file not found:\n{MODEL_PATH}"
    )

if not os.path.exists(DATASET_ROOT):
    raise FileNotFoundError(
        f"\nDataset folder not found:\n{DATASET_ROOT}"
    )

os.makedirs(OUTPUT_DIR, exist_ok=True)


# ============================================================
# LOAD TEST DATASET
# ============================================================

print("\nLoading test dataset...")

train_dataset, test_dataset = create_datasets()

print(f"Test images: {len(test_dataset)}")
print(f"Classes    : {NUM_CLASSES}")


test_loader = torch.utils.data.DataLoader(
    test_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=NUM_WORKERS,
)


# ============================================================
# LOAD MODEL
# ============================================================

print("\nLoading trained model...")

model = create_model(
    pretrained=False,
    num_classes=NUM_CLASSES,
    dropout=0.30,
)

checkpoint = torch.load(
    MODEL_PATH,
    map_location=DEVICE,
)

# Handle checkpoint format
if "model_state_dict" in checkpoint:
    model.load_state_dict(checkpoint["model_state_dict"])
else:
    model.load_state_dict(checkpoint)

model = model.to(DEVICE)
model.eval()

print("Model loaded successfully.")


# ============================================================
# EVALUATION
# ============================================================

all_labels = []
all_predictions = []
all_probabilities = []

total_loss = 0.0
criterion = torch.nn.CrossEntropyLoss()

print("\nRunning evaluation...")

with torch.no_grad():

    for images, labels in test_loader:

        images = images.to(DEVICE)
        labels = labels.to(DEVICE)

        outputs = model(images)

        loss = criterion(outputs, labels)

        probabilities = torch.softmax(outputs, dim=1)

        predictions = torch.argmax(outputs, dim=1)

        total_loss += loss.item() * images.size(0)

        all_labels.extend(labels.cpu().numpy())
        all_predictions.extend(predictions.cpu().numpy())
        all_probabilities.extend(probabilities.cpu().numpy())


# Convert to NumPy
y_true = np.array(all_labels)
y_pred = np.array(all_predictions)
y_prob = np.array(all_probabilities)

average_loss = total_loss / len(test_dataset)


# ============================================================
# OVERALL METRICS
# ============================================================

accuracy = accuracy_score(y_true, y_pred)

precision = precision_score(
    y_true,
    y_pred,
    average="weighted",
    zero_division=0,
)

recall = recall_score(
    y_true,
    y_pred,
    average="weighted",
    zero_division=0,
)

f1 = f1_score(
    y_true,
    y_pred,
    average="weighted",
    zero_division=0,
)

macro_precision = precision_score(
    y_true,
    y_pred,
    average="macro",
    zero_division=0,
)

macro_recall = recall_score(
    y_true,
    y_pred,
    average="macro",
    zero_division=0,
)

macro_f1 = f1_score(
    y_true,
    y_pred,
    average="macro",
    zero_division=0,
)


# ============================================================
# PRINT OVERALL RESULTS
# ============================================================

print("\n" + "=" * 70)
print("OVERALL RESULTS")
print("=" * 70)

print(f"Test Loss          : {average_loss:.4f}")
print(f"Accuracy           : {accuracy * 100:.2f}%")
print(f"Weighted Precision : {precision:.4f}")
print(f"Weighted Recall    : {recall:.4f}")
print(f"Weighted F1-score  : {f1:.4f}")

print(f"\nMacro Precision    : {macro_precision:.4f}")
print(f"Macro Recall       : {macro_recall:.4f}")
print(f"Macro F1-score     : {macro_f1:.4f}")


# ============================================================
# CLASSIFICATION REPORT
# ============================================================

print("\n" + "=" * 70)
print("PER-CLASS CLASSIFICATION REPORT")
print("=" * 70)

report = classification_report(
    y_true,
    y_pred,
    target_names=CLASS_NAMES,
    digits=4,
    zero_division=0,
)

print(report)


# ============================================================
# CONFUSION MATRIX
# ============================================================

print("\nGenerating confusion matrix...")

cm = confusion_matrix(
    y_true,
    y_pred,
    labels=list(range(NUM_CLASSES)),
)

fig, ax = plt.subplots(
    figsize=(12, 10)
)

disp = ConfusionMatrixDisplay(
    confusion_matrix=cm,
    display_labels=CLASS_NAMES,
)

disp.plot(
    ax=ax,
    xticks_rotation=45,
    cmap="Blues",
    colorbar=True,
)

ax.set_title(
    "DermaVision AI - Infection Classification Confusion Matrix"
)

ax.set_xlabel("Predicted Class")
ax.set_ylabel("Actual Class")

plt.tight_layout()

plt.savefig(
    CONFUSION_MATRIX_PATH,
    dpi=300,
    bbox_inches="tight",
)

plt.close()

print(f"Confusion matrix saved:")
print(CONFUSION_MATRIX_PATH)


# ============================================================
# PER-CLASS METRICS
# ============================================================

class_precision = precision_score(
    y_true,
    y_pred,
    average=None,
    labels=list(range(NUM_CLASSES)),
    zero_division=0,
)

class_recall = recall_score(
    y_true,
    y_pred,
    average=None,
    labels=list(range(NUM_CLASSES)),
    zero_division=0,
)

class_f1 = f1_score(
    y_true,
    y_pred,
    average=None,
    labels=list(range(NUM_CLASSES)),
    zero_division=0,
)

class_support = np.bincount(
    y_true,
    minlength=NUM_CLASSES,
)


print("\n" + "=" * 70)
print("PER-CLASS METRICS")
print("=" * 70)

class_results = {}

for i, class_name in enumerate(CLASS_NAMES):

    class_results[class_name] = {
        "precision": float(class_precision[i]),
        "recall": float(class_recall[i]),
        "f1_score": float(class_f1[i]),
        "support": int(class_support[i]),
    }

    print(f"\n{class_name}")
    print(f"  Precision : {class_precision[i]:.4f}")
    print(f"  Recall    : {class_recall[i]:.4f}")
    print(f"  F1-score  : {class_f1[i]:.4f}")
    print(f"  Images    : {class_support[i]}")


# ============================================================
# SAVE RESULTS TO JSON
# ============================================================

evaluation_results = {
    "project": "DermaVision AI",
    "model": "EfficientNet-B0",
    "task": "Skin Infection Classification",
    "dataset": "Skin-Disease-Dataset",
    "number_of_classes": NUM_CLASSES,
    "test_images": len(test_dataset),
    "device": str(DEVICE),

    "overall_metrics": {
        "test_loss": float(average_loss),
        "accuracy": float(accuracy),
        "accuracy_percentage": float(accuracy * 100),

        "weighted_precision": float(precision),
        "weighted_recall": float(recall),
        "weighted_f1": float(f1),

        "macro_precision": float(macro_precision),
        "macro_recall": float(macro_recall),
        "macro_f1": float(macro_f1),
    },

    "classes": CLASS_NAMES,

    "per_class_metrics": class_results,

    "confusion_matrix": cm.tolist(),

    "classification_report": classification_report(
        y_true,
        y_pred,
        target_names=CLASS_NAMES,
        output_dict=True,
        zero_division=0,
    ),
}


with open(
    EVALUATION_JSON_PATH,
    "w",
    encoding="utf-8",
) as file:

    json.dump(
        evaluation_results,
        file,
        indent=4,
    )


# ============================================================
# FINAL MESSAGE
# ============================================================

print("\n" + "=" * 70)
print("EVALUATION COMPLETED SUCCESSFULLY")
print("=" * 70)

print("\nGenerated files:")

print(f"1. {EVALUATION_JSON_PATH}")
print(f"2. {CONFUSION_MATRIX_PATH}")

print("\nFinal Test Accuracy:")
print(f"{accuracy * 100:.2f}%")

print("\nDermaVision AI infection model evaluation finished.")
