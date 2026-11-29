from pathlib import Path
from collections import Counter

from PIL import Image
from torch.utils.data import DataLoader
from torchvision import datasets, transforms


# ---------------------------------------------------------
# Paths
# ---------------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATASET_ROOT = (
    PROJECT_ROOT
    / "ai_model"
    / "infection"
    / "dataset"
    / "skin-disease-dataset"
)

TRAIN_DIR = DATASET_ROOT / "train_set"
TEST_DIR = DATASET_ROOT / "test_set"


# ---------------------------------------------------------
# Class names
# ---------------------------------------------------------

CLASS_NAMES = [
    "BA-cellulitis",
    "BA-impetigo",
    "FU-athlete-foot",
    "FU-nail-fungus",
    "FU-ringworm",
    "PA-cutaneous-larva-migrans",
    "VI-chickenpox",
    "VI-shingles",
]

NUM_CLASSES = len(CLASS_NAMES)


# ---------------------------------------------------------
# Display names
# ---------------------------------------------------------

DISPLAY_NAMES = {
    "BA-cellulitis": "Cellulitis",
    "BA-impetigo": "Impetigo",
    "FU-athlete-foot": "Athlete's Foot",
    "FU-nail-fungus": "Nail Fungus",
    "FU-ringworm": "Ringworm",
    "PA-cutaneous-larva-migrans": "Cutaneous Larva Migrans",
    "VI-chickenpox": "Chickenpox",
    "VI-shingles": "Shingles",
}


# ---------------------------------------------------------
# Image transformations
# ---------------------------------------------------------

TRAIN_TRANSFORMS = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(p=0.5),
    transforms.RandomVerticalFlip(p=0.5),
    transforms.RandomRotation(15),
    transforms.ColorJitter(
        brightness=0.15,
        contrast=0.15,
        saturation=0.15
    ),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    ),
])


TEST_TRANSFORMS = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    ),
])


# ---------------------------------------------------------
# Dataset creation
# ---------------------------------------------------------

def create_datasets():
    if not TRAIN_DIR.exists():
        raise FileNotFoundError(
            f"Training directory not found:\n{TRAIN_DIR}"
        )

    if not TEST_DIR.exists():
        raise FileNotFoundError(
            f"Testing directory not found:\n{TEST_DIR}"
        )

    train_dataset = datasets.ImageFolder(
        root=str(TRAIN_DIR),
        transform=TRAIN_TRANSFORMS
    )

    test_dataset = datasets.ImageFolder(
        root=str(TEST_DIR),
        transform=TEST_TRANSFORMS
    )

    return train_dataset, test_dataset


# ---------------------------------------------------------
# Verify class order
# ---------------------------------------------------------

def verify_classes(dataset):
    detected_classes = dataset.classes

    expected_classes = sorted(CLASS_NAMES)

    if detected_classes != expected_classes:
        raise ValueError(
            "\nDataset class mismatch!\n"
            f"Expected: {expected_classes}\n"
            f"Found:    {detected_classes}\n"
        )


# ---------------------------------------------------------
# Class distribution
# ---------------------------------------------------------

def get_class_distribution(dataset):
    counter = Counter(dataset.targets)

    distribution = {}

    for index, class_name in enumerate(dataset.classes):
        distribution[class_name] = counter.get(index, 0)

    return distribution


# ---------------------------------------------------------
# DataLoaders
# ---------------------------------------------------------

def create_dataloaders(batch_size=8, num_workers=0):

    train_dataset, test_dataset = create_datasets()

    verify_classes(train_dataset)
    verify_classes(test_dataset)

    train_loader = DataLoader(
        train_dataset,
        batch_size=batch_size,
        shuffle=True,
        num_workers=num_workers
    )

    test_loader = DataLoader(
        test_dataset,
        batch_size=batch_size,
        shuffle=False,
        num_workers=num_workers
    )

    return (
        train_dataset,
        test_dataset,
        train_loader,
        test_loader
    )


# ---------------------------------------------------------
# Main verification
# ---------------------------------------------------------

if __name__ == "__main__":

    print("=" * 60)
    print("DermaVision AI - Infection Dataset Verification")
    print("=" * 60)

    print(f"\nDataset root:")
    print(DATASET_ROOT)

    print(f"\nTrain directory:")
    print(TRAIN_DIR)

    print(f"\nTest directory:")
    print(TEST_DIR)

    train_dataset, test_dataset = create_datasets()

    verify_classes(train_dataset)
    verify_classes(test_dataset)

    print("\nDataset loaded successfully!")

    print(f"\nNumber of training images: {len(train_dataset)}")
    print(f"Number of testing images : {len(test_dataset)}")

    print(f"\nNumber of classes: {NUM_CLASSES}")

    print("\nClasses:")

    for index, class_name in enumerate(train_dataset.classes):
        print(
            f"{index}: "
            f"{class_name} "
            f"-> {DISPLAY_NAMES.get(class_name, class_name)}"
        )

    print("\nTraining distribution:")

    train_distribution = get_class_distribution(train_dataset)

    for class_name, count in train_distribution.items():
        print(f"{DISPLAY_NAMES[class_name]:30s}: {count}")

    print("\nTesting distribution:")

    test_distribution = get_class_distribution(test_dataset)

    for class_name, count in test_distribution.items():
        print(f"{DISPLAY_NAMES[class_name]:30s}: {count}")

    print("\n" + "=" * 60)
    print("Dataset verification completed successfully.")
    print("=" * 60)