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
# DERMAVISION AI
# INFECTION MODEL EVALUATION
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

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# ============================================================
# HEADER
# ============================================================

print("=" * 70)
print("DERMAVISION AI - INFECTION MODEL EVALUATION")
print("=" * 70)

print(f"Device      : {DEVICE}")
print(f"Model Path  : {MODEL_PATH}")
print(f"Output Path : {OUTPUT_DIR}")


# ============================================================
# CHECK MODEL FILE
# ============================================================

if not os.path.exists(MODEL_PATH):

    raise FileNotFoundError(
        "\nTrained infection model not found:\n"
        + MODEL_PATH
    )


# Create output directory if required
os.makedirs(
    OUTPUT_DIR,
    exist_ok=True
)


# ============================================================
# LOAD DATASET
# ============================================================

print("\nLoading test dataset...")

# IMPORTANT:
# Existing dataset.py defines:
#
#     create_datasets()
#
# It does NOT accept DATASET_ROOT.
#
# Therefore we call it without arguments.

train_dataset, test_dataset = create_datasets()


print(
    f"Training images : {len(train_dataset)}"
)

print(
    f"Testing images  : {len(test_dataset)}"
)

print(
    f"Number of classes: {NUM_CLASSES}"
)


# ============================================================
# DISPLAY CLASS NAMES
# ============================================================

print("\nClasses:")

for index, class_name in enumerate(CLASS_NAMES):

    print(
        f"{index}: {class_name}"
    )


# ============================================================
# TEST DATALOADER
# ============================================================

test_loader = torch.utils.data.DataLoader(

    test_dataset,

    batch_size=BATCH_SIZE,

    shuffle=False,

    num_workers=NUM_WORKERS
)


# ============================================================
# LOAD TRAINED MODEL
# ============================================================

print("\nLoading trained infection model...")

model = create_model(

    pretrained=False,

    num_classes=NUM_CLASSES,

    dropout=0.30
)


# Load checkpoint
checkpoint = torch.load(

    MODEL_PATH,

    map_location=DEVICE
)


# Support both checkpoint formats
if isinstance(checkpoint, dict) and "model_state_dict" in checkpoint:

    model.load_state_dict(
        checkpoint["model_state_dict"]
    )

else:

    model.load_state_dict(
        checkpoint
    )


# Move model to CPU/GPU
model = model.to(DEVICE)

# Evaluation mode
model.eval()


print("Model loaded successfully.")


# ============================================================
# LOSS FUNCTION
# ============================================================

criterion = torch.nn.CrossEntropyLoss()


# ============================================================
# RUN TESTING
# ============================================================

print("\nRunning evaluation...")

all_labels = []
all_predictions = []

total_loss = 0.0


with torch.no_grad():

    for images, labels in test_loader:

        # Move data to device
        images = images.to(DEVICE)

        labels = labels.to(DEVICE)


        # Forward pass
        outputs = model(images)


        # Calculate loss
        loss = criterion(
            outputs,
            labels
        )


        # Predicted class
        predictions = torch.argmax(
            outputs,
            dim=1
        )


        # Accumulate loss
        total_loss += (
            loss.item()
            * images.size(0)
        )


        # Store actual labels
        all_labels.extend(
            labels.cpu().numpy()
        )


        # Store predictions
        all_predictions.extend(
            predictions.cpu().numpy()
        )


# ============================================================
# CONVERT TO NUMPY
# ============================================================

y_true = np.array(
    all_labels
)

y_pred = np.array(
    all_predictions
)


# ============================================================
# TEST LOSS
# ============================================================

average_loss = (
    total_loss
    / len(test_dataset)
)


# ============================================================
# OVERALL METRICS
# ============================================================

accuracy = accuracy_score(
    y_true,
    y_pred
)


weighted_precision = precision_score(
    y_true,
    y_pred,
    average="weighted",
    zero_division=0
)


weighted_recall = recall_score(
    y_true,
    y_pred,
    average="weighted",
    zero_division=0
)


weighted_f1 = f1_score(
    y_true,
    y_pred,
    average="weighted",
    zero_division=0
)


macro_precision = precision_score(
    y_true,
    y_pred,
    average="macro",
    zero_division=0
)


macro_recall = recall_score(
    y_true,
    y_pred,
    average="macro",
    zero_division=0
)


macro_f1 = f1_score(
    y_true,
    y_pred,
    average="macro",
    zero_division=0
)


# ============================================================
# PRINT OVERALL RESULTS
# ============================================================

print("\n")
print("=" * 70)
print("OVERALL RESULTS")
print("=" * 70)

print(
    f"Test Loss          : {average_loss:.4f}"
)

print(
    f"Test Accuracy      : {accuracy * 100:.2f}%"
)

print(
    f"Weighted Precision : {weighted_precision:.4f}"
)

print(
    f"Weighted Recall    : {weighted_recall:.4f}"
)

print(
    f"Weighted F1-score  : {weighted_f1:.4f}"
)

print("\nMacro Metrics")

print(
    f"Macro Precision    : {macro_precision:.4f}"
)

print(
    f"Macro Recall       : {macro_recall:.4f}"
)

print(
    f"Macro F1-score     : {macro_f1:.4f}"
)


# ============================================================
# CLASSIFICATION REPORT
# ============================================================

print("\n")
print("=" * 70)
print("PER-CLASS CLASSIFICATION REPORT")
print("=" * 70)


report_text = classification_report(

    y_true,

    y_pred,

    labels=list(
        range(NUM_CLASSES)
    ),

    target_names=CLASS_NAMES,

    digits=4,

    zero_division=0
)


print(report_text)


# ============================================================
# CONFUSION MATRIX
# ============================================================

print("\nGenerating confusion matrix...")


cm = confusion_matrix(

    y_true,

    y_pred,

    labels=list(
        range(NUM_CLASSES)
    )
)


# Create figure
fig, ax = plt.subplots(
    figsize=(12, 10)
)


# Create display
display = ConfusionMatrixDisplay(

    confusion_matrix=cm,

    display_labels=CLASS_NAMES
)


# Plot
display.plot(

    ax=ax,

    xticks_rotation=45,

    cmap="Blues",

    colorbar=True
)


# Labels
ax.set_title(
    "DermaVision AI - Infection Classification Confusion Matrix"
)

ax.set_xlabel(
    "Predicted Class"
)

ax.set_ylabel(
    "Actual Class"
)


# Layout
plt.tight_layout()


# Save image
plt.savefig(

    CONFUSION_MATRIX_PATH,

    dpi=300,

    bbox_inches="tight"
)


# Close figure
plt.close()


print(
    "\nConfusion matrix saved:"
)

print(
    CONFUSION_MATRIX_PATH
)


# ============================================================
# PER-CLASS METRICS
# ============================================================

class_precision = precision_score(

    y_true,

    y_pred,

    labels=list(
        range(NUM_CLASSES)
    ),

    average=None,

    zero_division=0
)


class_recall = recall_score(

    y_true,

    y_pred,

    labels=list(
        range(NUM_CLASSES)
    ),

    average=None,

    zero_division=0
)


class_f1 = f1_score(

    y_true,

    y_pred,

    labels=list(
        range(NUM_CLASSES)
    ),

    average=None,

    zero_division=0
)


# Number of samples in each class
class_support = np.bincount(

    y_true,

    minlength=NUM_CLASSES
)


# ============================================================
# PRINT PER-CLASS RESULTS
# ============================================================

print("\n")
print("=" * 70)
print("PER-CLASS METRICS")
print("=" * 70)


per_class_results = {}


for i, class_name in enumerate(
    CLASS_NAMES
):

    precision_value = (
        class_precision[i]
    )

    recall_value = (
        class_recall[i]
    )

    f1_value = (
        class_f1[i]
    )

    support_value = (
        class_support[i]
    )


    per_class_results[class_name] = {

        "precision": float(
            precision_value
        ),

        "recall": float(
            recall_value
        ),

        "f1_score": float(
            f1_value
        ),

        "support": int(
            support_value
        )
    }


    print(
        f"\n{class_name}"
    )

    print(
        f"  Precision   : "
        f"{precision_value:.4f}"
    )

    print(
        f"  Recall      : "
        f"{recall_value:.4f}"
    )

    print(
        f"  F1-score    : "
        f"{f1_value:.4f}"
    )

    print(
        f"  Test Images : "
        f"{support_value}"
    )


# ============================================================
# SAVE EVALUATION RESULTS
# ============================================================

evaluation_results = {

    "project":
        "DermaVision AI",

    "model":
        "EfficientNet-B0",

    "task":
        "Skin Infection Classification",

    "dataset":
        "Skin-Disease-Dataset",

    "number_of_classes":
        NUM_CLASSES,

    "test_images":
        len(test_dataset),

    "device":
        str(DEVICE),

    "overall_metrics": {

        "test_loss":
            float(average_loss),

        "accuracy":
            float(accuracy),

        "accuracy_percentage":
            float(
                accuracy * 100
            ),

        "weighted_precision":
            float(
                weighted_precision
            ),

        "weighted_recall":
            float(
                weighted_recall
            ),

        "weighted_f1":
            float(
                weighted_f1
            ),

        "macro_precision":
            float(
                macro_precision
            ),

        "macro_recall":
            float(
                macro_recall
            ),

        "macro_f1":
            float(
                macro_f1
            )
    },

    "classes":
        CLASS_NAMES,

    "per_class_metrics":
        per_class_results,

    "confusion_matrix":
        cm.tolist(),

    "classification_report":
        classification_report(

            y_true,

            y_pred,

            labels=list(
                range(NUM_CLASSES)
            ),

            target_names=CLASS_NAMES,

            output_dict=True,

            zero_division=0
        )
}


# ============================================================
# WRITE JSON FILE
# ============================================================

with open(

    EVALUATION_JSON_PATH,

    "w",

    encoding="utf-8"

) as file:

    json.dump(

        evaluation_results,

        file,

        indent=4
    )


# ============================================================
# FINAL SUMMARY
# ============================================================

print("\n")
print("=" * 70)
print("EVALUATION COMPLETED SUCCESSFULLY")
print("=" * 70)

print(
    "\nFinal Test Accuracy:"
)

print(
    f"{accuracy * 100:.2f}%"
)


print(
    "\nWeighted Precision:"
)

print(
    f"{weighted_precision:.4f}"
)


print(
    "\nWeighted Recall:"
)

print(
    f"{weighted_recall:.4f}"
)


print(
    "\nWeighted F1-score:"
)

print(
    f"{weighted_f1:.4f}"
)


print("\nGenerated files:")

print(
    "1. "
    + EVALUATION_JSON_PATH
)

print(
    "2. "
    + CONFUSION_MATRIX_PATH
)


print("\n")
print(
    "DermaVision AI infection model evaluation finished successfully."
)

print("=" * 70)