import json
import random
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
from sklearn.metrics import (
    accuracy_score,
    precision_recall_fscore_support,
)
from torch.optim import AdamW
from torch.optim.lr_scheduler import ReduceLROnPlateau

from ai_model.normality.model import (
    create_model,
    CLASS_NAMES,
)
from ai_model.normality.dataset import create_dataloaders


# ============================================================
# DermaVision AI
# Normal vs Abnormal Gate Training
# EfficientNet-B0
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

MODEL_DIR = (
    PROJECT_ROOT
    / "ai_model"
    / "normality"
    / "models"
)

TRAINING_DIR = (
    PROJECT_ROOT
    / "ai_model"
    / "normality"
    / "training"
)

MODEL_DIR.mkdir(parents=True, exist_ok=True)
TRAINING_DIR.mkdir(parents=True, exist_ok=True)


# ============================================================
# Configuration
# ============================================================

SEED = 42

BATCH_SIZE = 8

MAX_EPOCHS = 10

LEARNING_RATE = 1e-4

WEIGHT_DECAY = 1e-4

PATIENCE = 4

NUM_WORKERS = 0

DROPOUT = 0.30


# ============================================================
# Reproducibility
# ============================================================

def set_seed(seed=SEED):

    random.seed(seed)
    np.random.seed(seed)

    torch.manual_seed(seed)

    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


# ============================================================
# Device
# ============================================================

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# ============================================================
# Save JSON safely
# ============================================================

def save_json(data, path):

    with open(path, "w", encoding="utf-8") as f:
        json.dump(
            data,
            f,
            indent=4
        )


# ============================================================
# Evaluate model
# ============================================================

def evaluate_model(model, loader, criterion):

    model.eval()

    running_loss = 0.0

    all_labels = []
    all_predictions = []

    with torch.no_grad():

        for images, labels in loader:

            images = images.to(DEVICE)
            labels = labels.to(DEVICE)

            outputs = model(images)

            loss = criterion(
                outputs,
                labels
            )

            running_loss += (
                loss.item() * images.size(0)
            )

            predictions = torch.argmax(
                outputs,
                dim=1
            )

            all_labels.extend(
                labels.cpu().numpy()
            )

            all_predictions.extend(
                predictions.cpu().numpy()
            )

    total = len(all_labels)

    epoch_loss = running_loss / total

    accuracy = accuracy_score(
        all_labels,
        all_predictions
    )

    precision, recall, f1, _ = (
        precision_recall_fscore_support(
            all_labels,
            all_predictions,
            average="weighted",
            zero_division=0
        )
    )

    return {
        "loss": float(epoch_loss),
        "accuracy": float(accuracy),
        "precision": float(precision),
        "recall": float(recall),
        "f1": float(f1),
    }


# ============================================================
# Training
# ============================================================

def train():

    set_seed()

    print("=" * 70)
    print("DermaVision AI")
    print("Normal vs Abnormal Gate Training")
    print("=" * 70)

    print()
    print("Device       :", DEVICE)
    print("Batch size   :", BATCH_SIZE)
    print("Max epochs   :", MAX_EPOCHS)
    print("Learning rate:", LEARNING_RATE)
    print("Dropout      :", DROPOUT)
    print("Classes      :", CLASS_NAMES)

    print()
    print("Loading datasets...")

    (
        train_loader,
        valid_loader,
        test_loader
    ) = create_dataloaders(
        batch_size=BATCH_SIZE,
        num_workers=NUM_WORKERS
    )

    print("Train images:", len(train_loader.dataset))
    print("Valid images:", len(valid_loader.dataset))
    print("Test images :", len(test_loader.dataset))

    # --------------------------------------------------------
    # Model
    # --------------------------------------------------------

    print()
    print("Creating EfficientNet-B0...")

    model = create_model(
        pretrained=True,
        num_classes=2,
        dropout=DROPOUT
    )

    model = model.to(DEVICE)

    # --------------------------------------------------------
    # Class weights
    # --------------------------------------------------------
    #
    # Dataset is already balanced, but calculate weights
    # automatically so the code remains robust.
    # --------------------------------------------------------

    class_counts = np.zeros(2, dtype=np.int64)

    for _, labels in train_loader:

        for label in labels.numpy():

            class_counts[label] += 1

    print()
    print("Class counts:")
    print("abnormal:", class_counts[0])
    print("normal  :", class_counts[1])

    total_samples = class_counts.sum()

    class_weights = (
        total_samples /
        (2.0 * class_counts)
    )

    class_weights = torch.tensor(
        class_weights,
        dtype=torch.float32
    ).to(DEVICE)

    print()
    print("Class weights:")
    print(class_weights)

    # --------------------------------------------------------
    # Loss
    # --------------------------------------------------------

    criterion = nn.CrossEntropyLoss(
        weight=class_weights
    )

    # --------------------------------------------------------
    # Optimizer
    # --------------------------------------------------------

    optimizer = AdamW(
        model.parameters(),
        lr=LEARNING_RATE,
        weight_decay=WEIGHT_DECAY
    )

    # --------------------------------------------------------
    # Scheduler
    # --------------------------------------------------------

    scheduler = ReduceLROnPlateau(
        optimizer,
        mode="max",
        factor=0.5,
        patience=1
    )

    # --------------------------------------------------------
    # Training history
    # --------------------------------------------------------

    history = {
        "train_loss": [],
        "train_accuracy": [],
        "val_loss": [],
        "val_accuracy": [],
        "val_precision": [],
        "val_recall": [],
        "val_f1": [],
        "learning_rate": [],
    }

    best_val_f1 = -1.0

    best_epoch = 0

    epochs_without_improvement = 0

    best_model_path = (
        MODEL_DIR
        / "dermavision_normality_efficientnet_b0_best.pth"
    )

    final_model_path = (
        MODEL_DIR
        / "dermavision_normality_efficientnet_b0_final.pth"
    )

    print()
    print("=" * 70)
    print("STARTING TRAINING")
    print("=" * 70)

    training_start = time.time()

    # ========================================================
    # Epoch loop
    # ========================================================

    for epoch in range(1, MAX_EPOCHS + 1):

        epoch_start = time.time()

        model.train()

        running_loss = 0.0

        correct = 0

        total = 0

        # ----------------------------------------------------
        # Training batches
        # ----------------------------------------------------

        for batch_index, (images, labels) in enumerate(
            train_loader,
            start=1
        ):

            images = images.to(DEVICE)
            labels = labels.to(DEVICE)

            optimizer.zero_grad()

            outputs = model(images)

            loss = criterion(
                outputs,
                labels
            )

            loss.backward()

            optimizer.step()

            running_loss += (
                loss.item() * images.size(0)
            )

            predictions = torch.argmax(
                outputs,
                dim=1
            )

            correct += (
                predictions == labels
            ).sum().item()

            total += labels.size(0)

            # Progress every 50 batches
            if batch_index % 50 == 0:

                print(
                    f"Epoch {epoch}/{MAX_EPOCHS} "
                    f"| Batch {batch_index}/{len(train_loader)}",
                    flush=True
                )

        # ----------------------------------------------------
        # Training metrics
        # ----------------------------------------------------

        train_loss = running_loss / total

        train_accuracy = correct / total

        # ----------------------------------------------------
        # Validation
        # ----------------------------------------------------

        val_metrics = evaluate_model(
            model,
            valid_loader,
            criterion
        )

        val_loss = val_metrics["loss"]

        val_accuracy = val_metrics["accuracy"]

        val_precision = val_metrics["precision"]

        val_recall = val_metrics["recall"]

        val_f1 = val_metrics["f1"]

        # ----------------------------------------------------
        # Scheduler
        # ----------------------------------------------------

        scheduler.step(val_f1)

        current_lr = optimizer.param_groups[0]["lr"]

        # ----------------------------------------------------
        # Save history
        # ----------------------------------------------------

        history["train_loss"].append(
            float(train_loss)
        )

        history["train_accuracy"].append(
            float(train_accuracy)
        )

        history["val_loss"].append(
            float(val_loss)
        )

        history["val_accuracy"].append(
            float(val_accuracy)
        )

        history["val_precision"].append(
            float(val_precision)
        )

        history["val_recall"].append(
            float(val_recall)
        )

        history["val_f1"].append(
            float(val_f1)
        )

        history["learning_rate"].append(
            float(current_lr)
        )

        # ----------------------------------------------------
        # Epoch output
        # ----------------------------------------------------

        epoch_time = time.time() - epoch_start

        print()
        print(
            f"Epoch {epoch}/{MAX_EPOCHS}"
        )

        print(
            f"Train Loss     : {train_loss:.4f}"
        )

        print(
            f"Train Accuracy : {train_accuracy * 100:.2f}%"
        )

        print(
            f"Val Loss       : {val_loss:.4f}"
        )

        print(
            f"Val Accuracy   : {val_accuracy * 100:.2f}%"
        )

        print(
            f"Val Precision  : {val_precision:.4f}"
        )

        print(
            f"Val Recall     : {val_recall:.4f}"
        )

        print(
            f"Val F1         : {val_f1:.4f}"
        )

        print(
            f"Learning Rate  : {current_lr:.7f}"
        )

        print(
            f"Time           : {epoch_time:.1f} sec"
        )

        # ----------------------------------------------------
        # Save best model
        # ----------------------------------------------------

        if val_f1 > best_val_f1:

            best_val_f1 = val_f1

            best_epoch = epoch

            epochs_without_improvement = 0

            checkpoint = {

                "epoch": epoch,

                "model_state_dict":
                    model.state_dict(),

                "optimizer_state_dict":
                    optimizer.state_dict(),

                "scheduler_state_dict":
                    scheduler.state_dict(),

                "best_val_f1":
                    best_val_f1,

                "class_names":
                    CLASS_NAMES,

                "num_classes":
                    2,

                "dropout":
                    DROPOUT,

                "history":
                    history,
            }

            torch.save(
                checkpoint,
                best_model_path
            )

            print()
            print(
                "✓ BEST MODEL SAVED"
            )

        else:

            epochs_without_improvement += 1

            print(
                f"No improvement "
                f"({epochs_without_improvement}/{PATIENCE})"
            )

        # ----------------------------------------------------
        # Early stopping
        # ----------------------------------------------------

        if epochs_without_improvement >= PATIENCE:

            print()
            print(
                "Early stopping triggered."
            )

            break

    # ========================================================
    # Save final model
    # ========================================================

    torch.save(
        {
            "epoch": epoch,
            "model_state_dict":
                model.state_dict(),
            "class_names":
                CLASS_NAMES,
            "num_classes":
                2,
            "history":
                history,
        },
        final_model_path
    )

    # ========================================================
    # Save history
    # ========================================================

    history_path = (
        TRAINING_DIR
        / "training_history.json"
    )

    save_json(
        history,
        history_path
    )

    # ========================================================
    # Load BEST model
    # ========================================================

    print()
    print("=" * 70)
    print("LOADING BEST MODEL FOR TEST EVALUATION")
    print("=" * 70)

    checkpoint = torch.load(
        best_model_path,
        map_location=DEVICE
    )

    model.load_state_dict(
        checkpoint["model_state_dict"]
    )

    # ========================================================
    # Test evaluation
    # ========================================================

    test_metrics = evaluate_model(
        model,
        test_loader,
        criterion
    )

    # ========================================================
    # Save evaluation results
    # ========================================================

    evaluation_results = {

        "test_loss":
            test_metrics["loss"],

        "test_accuracy":
            test_metrics["accuracy"],

        "test_precision":
            test_metrics["precision"],

        "test_recall":
            test_metrics["recall"],

        "test_f1":
            test_metrics["f1"],

        "best_validation_f1":
            best_val_f1,

        "best_epoch":
            best_epoch,

        "classes":
            CLASS_NAMES,

        "test_samples":
            len(test_loader.dataset),

        "model":
            "EfficientNet-B0",

        "device":
            str(DEVICE),
    }

    evaluation_path = (
        TRAINING_DIR
        / "evaluation_results.json"
    )

    save_json(
        evaluation_results,
        evaluation_path
    )

    total_training_time = (
        time.time() - training_start
    )

    # ========================================================
    # Final output
    # ========================================================

    print()
    print("=" * 70)
    print("TRAINING COMPLETE")
    print("=" * 70)

    print()
    print(
        f"Best Epoch       : {best_epoch}"
    )

    print(
        f"Best Val F1      : {best_val_f1:.4f}"
    )

    print()
    print("TEST RESULTS")

    print(
        f"Test Loss        : "
        f"{test_metrics['loss']:.4f}"
    )

    print(
        f"Test Accuracy    : "
        f"{test_metrics['accuracy'] * 100:.2f}%"
    )

    print(
        f"Test Precision   : "
        f"{test_metrics['precision']:.4f}"
    )

    print(
        f"Test Recall      : "
        f"{test_metrics['recall']:.4f}"
    )

    print(
        f"Test F1          : "
        f"{test_metrics['f1']:.4f}"
    )

    print()
    print(
        f"Training Time    : "
        f"{total_training_time / 60:.2f} minutes"
    )

    print()
    print("Best model:")
    print(best_model_path)

    print()
    print("Final model:")
    print(final_model_path)

    print()
    print("Training history:")
    print(history_path)

    print()
    print("Evaluation results:")
    print(evaluation_path)

    print()
    print("=" * 70)
    print("NORMALITY GATE TRAINING SUCCESS")
    print("=" * 70)


# ============================================================
# Main
# ============================================================

if __name__ == "__main__":
    train()