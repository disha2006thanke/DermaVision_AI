from pathlib import Path
import random
import shutil

# ============================================================
# DermaVision AI - Normal vs Abnormal Gate Dataset
# ============================================================

# Project root = DermaVision-AI
PROJECT_ROOT = Path(__file__).resolve().parents[2]

# All AI datasets are inside ai_model
AI_MODEL = PROJECT_ROOT / "ai_model"

# ------------------------------------------------------------
# Existing HAM10000
# ------------------------------------------------------------

HAM_PART1 = AI_MODEL / "database" / "HAM1000" / "images_part_1"
HAM_PART2 = AI_MODEL / "database" / "HAM1000" / "images_part_2"

# ------------------------------------------------------------
# Existing Infection Dataset
# ------------------------------------------------------------

INFECTION_ROOT = (
    AI_MODEL
    / "infection"
    / "dataset"
    / "skin-disease-dataset"
)

INFECTION_TRAIN = INFECTION_ROOT / "train_set"
INFECTION_TEST = INFECTION_ROOT / "test_set"

# ------------------------------------------------------------
# Normal Skin Dataset
# ------------------------------------------------------------

NORMAL_ROOT = (
    AI_MODEL
    / "normality"
    / "dataset"
    / "Oily-Dry-Skin-Types"
)

# ------------------------------------------------------------
# Final Gate Dataset
# ------------------------------------------------------------

GATE_ROOT = (
    AI_MODEL
    / "normality"
    / "dataset"
    / "gate"
)

SEED = 42

IMAGE_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp"
}


def get_images(folder):

    if not folder.exists():
        print(f"WARNING: Folder not found: {folder}")
        return []

    return [
        p
        for p in folder.rglob("*")
        if p.is_file()
        and p.suffix.lower() in IMAGE_EXTENSIONS
    ]


def copy_images(images, destination, count, prefix):

    destination.mkdir(parents=True, exist_ok=True)

    selected = images[:count]

    for index, source in enumerate(selected, start=1):

        new_name = (
            f"{prefix}_{index:05d}"
            f"{source.suffix.lower()}"
        )

        target = destination / new_name

        shutil.copy2(source, target)

    return len(selected)


# ============================================================
# NORMAL DATA
# ============================================================

def prepare_normal():

    print()
    print("Preparing NORMAL images...")
    print()

    splits = {
        "train": NORMAL_ROOT / "train" / "normal",
        "valid": NORMAL_ROOT / "valid" / "normal",
        "test": NORMAL_ROOT / "test" / "normal",
    }

    expected = {
        "train": 1104,
        "valid": 111,
        "test": 59,
    }

    for split, source in splits.items():

        images = get_images(source)

        destination = (
            GATE_ROOT
            / split
            / "normal"
        )

        count = copy_images(
            images,
            destination,
            expected[split],
            f"normal_{split}"
        )

        print(
            f"{split.upper():8} NORMAL = {count}"
        )


# ============================================================
# ABNORMAL DATA
# ============================================================

def prepare_abnormal():

    print()
    print("Preparing ABNORMAL images...")
    print()

    # Get HAM images
    ham_images = (
        get_images(HAM_PART1)
        + get_images(HAM_PART2)
    )

    # Get infection images
    infection_train_images = get_images(
        INFECTION_TRAIN
    )

    infection_test_images = get_images(
        INFECTION_TEST
    )

    # Remove duplicate paths
    ham_images = list(dict.fromkeys(ham_images))

    infection_train_images = list(
        dict.fromkeys(infection_train_images)
    )

    infection_test_images = list(
        dict.fromkeys(infection_test_images)
    )

    print(
        f"HAM10000 images       : {len(ham_images)}"
    )

    print(
        f"Infection train images: "
        f"{len(infection_train_images)}"
    )

    print(
        f"Infection test images : "
        f"{len(infection_test_images)}"
    )

    # --------------------------------------------------------
    # Random but reproducible
    # --------------------------------------------------------

    rng = random.Random(SEED)

    rng.shuffle(ham_images)
    rng.shuffle(infection_train_images)
    rng.shuffle(infection_test_images)

    # --------------------------------------------------------
    # Required numbers
    # --------------------------------------------------------

    TRAIN_COUNT = 1104
    VALID_COUNT = 111
    TEST_COUNT = 59

    # --------------------------------------------------------
    # TRAIN
    # --------------------------------------------------------

    train_pool = (
        ham_images
        + infection_train_images
    )

    rng.shuffle(train_pool)

    train_images = train_pool[:TRAIN_COUNT]

    used = set(train_images)

    # --------------------------------------------------------
    # VALIDATION
    # --------------------------------------------------------

    remaining = [
        image
        for image in train_pool
        if image not in used
    ]

    valid_images = remaining[:VALID_COUNT]

    used.update(valid_images)

    # --------------------------------------------------------
    # TEST
    # --------------------------------------------------------

    test_pool = [
        image
        for image in infection_test_images
        if image not in used
    ]

    remaining_ham = [
        image
        for image in ham_images
        if image not in used
    ]

    test_pool.extend(remaining_ham)

    rng.shuffle(test_pool)

    test_images = test_pool[:TEST_COUNT]

    # --------------------------------------------------------
    # COPY TRAIN
    # --------------------------------------------------------

    train_copied = copy_images(
        train_images,
        GATE_ROOT / "train" / "abnormal",
        TRAIN_COUNT,
        "abnormal_train"
    )

    # --------------------------------------------------------
    # COPY VALIDATION
    # --------------------------------------------------------

    valid_copied = copy_images(
        valid_images,
        GATE_ROOT / "valid" / "abnormal",
        VALID_COUNT,
        "abnormal_valid"
    )

    # --------------------------------------------------------
    # COPY TEST
    # --------------------------------------------------------

    test_copied = copy_images(
        test_images,
        GATE_ROOT / "test" / "abnormal",
        TEST_COUNT,
        "abnormal_test"
    )

    print()
    print(
        f"TRAIN     ABNORMAL = {train_copied}"
    )

    print(
        f"VALID     ABNORMAL = {valid_copied}"
    )

    print(
        f"TEST      ABNORMAL = {test_copied}"
    )


# ============================================================
# VERIFY
# ============================================================

def verify_dataset():

    print()
    print("=" * 60)
    print("FINAL NORMALITY GATE DATASET")
    print("=" * 60)

    for split in [
        "train",
        "valid",
        "test"
    ]:

        normal_folder = (
            GATE_ROOT
            / split
            / "normal"
        )

        abnormal_folder = (
            GATE_ROOT
            / split
            / "abnormal"
        )

        normal_count = len(
            get_images(normal_folder)
        )

        abnormal_count = len(
            get_images(abnormal_folder)
        )

        print()
        print(split.upper())

        print(
            f"Normal   : {normal_count}"
        )

        print(
            f"Abnormal : {abnormal_count}"
        )

    print()
    print("=" * 60)
    print("DATASET PREPARATION COMPLETE")
    print("=" * 60)


# ============================================================
# MAIN
# ============================================================

if __name__ == "__main__":

    print("=" * 60)
    print("DermaVision AI")
    print("Normal vs Abnormal Gate")
    print("=" * 60)

    prepare_normal()

    prepare_abnormal()

    verify_dataset()