from pathlib import Path

import torch
from torch.utils.data import DataLoader
from torchvision import datasets, transforms


# ============================================================
# DermaVision AI
# Normal vs Abnormal Gate Dataset
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATASET_ROOT = (
    PROJECT_ROOT
    / "ai_model"
    / "normality"
    / "dataset"
    / "gate"
)


CLASS_NAMES = [
    "abnormal",
    "normal",
]

NUM_CLASSES = 2

IMAGE_SIZE = 224


# ------------------------------------------------------------
# Transforms
# ------------------------------------------------------------

TRAIN_TRANSFORM = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),

    transforms.RandomHorizontalFlip(p=0.5),
    transforms.RandomVerticalFlip(p=0.2),
    transforms.RandomRotation(15),

    transforms.ColorJitter(
        brightness=0.15,
        contrast=0.15,
        saturation=0.10,
        hue=0.02,
    ),

    transforms.ToTensor(),

    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225],
    ),
])


VALID_TEST_TRANSFORM = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),

    transforms.ToTensor(),

    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225],
    ),
])


# ------------------------------------------------------------
# Create datasets
# ------------------------------------------------------------

def create_datasets():

    train_dir = DATASET_ROOT / "train"
    valid_dir = DATASET_ROOT / "valid"
    test_dir = DATASET_ROOT / "test"

    if not train_dir.exists():
        raise FileNotFoundError(
            f"Training directory not found: {train_dir}"
        )

    if not valid_dir.exists():
        raise FileNotFoundError(
            f"Validation directory not found: {valid_dir}"
        )

    if not test_dir.exists():
        raise FileNotFoundError(
            f"Test directory not found: {test_dir}"
        )

    train_dataset = datasets.ImageFolder(
        root=str(train_dir),
        transform=TRAIN_TRANSFORM,
    )

    valid_dataset = datasets.ImageFolder(
        root=str(valid_dir),
        transform=VALID_TEST_TRANSFORM,
    )

    test_dataset = datasets.ImageFolder(
        root=str(test_dir),
        transform=VALID_TEST_TRANSFORM,
    )

    return train_dataset, valid_dataset, test_dataset


# ------------------------------------------------------------
# Verify class mapping and image counts
# ------------------------------------------------------------

def verify_dataset():

    train_dataset, valid_dataset, test_dataset = create_datasets()

    print("=" * 60)
    print("DermaVision AI")
    print("Normal vs Abnormal Gate Dataset")
    print("=" * 60)

    print()
    print("Dataset root:")
    print(DATASET_ROOT)

    print()
    print("Class mapping:")
    print(train_dataset.class_to_idx)

    print()
    print("TRAIN")
    print("Images:", len(train_dataset))
    print("Classes:", train_dataset.classes)

    print()
    print("VALIDATION")
    print("Images:", len(valid_dataset))
    print("Classes:", valid_dataset.classes)

    print()
    print("TEST")
    print("Images:", len(test_dataset))
    print("Classes:", test_dataset.classes)

    print()
    print("Expected classes:")
    print(CLASS_NAMES)

    print()
    print("Expected number of classes:")
    print(NUM_CLASSES)

    print("=" * 60)
    print("DATASET VERIFICATION SUCCESS")
    print("=" * 60)


# ------------------------------------------------------------
# DataLoaders
# ------------------------------------------------------------

def create_dataloaders(
    batch_size=8,
    num_workers=0,
):

    train_dataset, valid_dataset, test_dataset = create_datasets()

    train_loader = DataLoader(
        train_dataset,
        batch_size=batch_size,
        shuffle=True,
        num_workers=num_workers,
        pin_memory=False,
    )

    valid_loader = DataLoader(
        valid_dataset,
        batch_size=batch_size,
        shuffle=False,
        num_workers=num_workers,
        pin_memory=False,
    )

    test_loader = DataLoader(
        test_dataset,
        batch_size=batch_size,
        shuffle=False,
        num_workers=num_workers,
        pin_memory=False,
    )

    return (
        train_loader,
        valid_loader,
        test_loader,
    )


# ------------------------------------------------------------
# Main
# ------------------------------------------------------------

if __name__ == "__main__":
    verify_dataset()

    train_loader, valid_loader, test_loader = create_dataloaders(
        batch_size=8,
        num_workers=0,
    )

    print()
    print("DataLoader verification:")
    print("Train batches:", len(train_loader))
    print("Valid batches:", len(valid_loader))
    print("Test batches :", len(test_loader))

    images, labels = next(iter(train_loader))

    print()
    print("Sample batch:")
    print("Images shape:", images.shape)
    print("Labels shape:", labels.shape)

    print()
    print("=" * 60)
    print("DATALOADER VERIFICATION SUCCESS")
    print("=" * 60)