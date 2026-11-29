import torch
import torch.nn as nn
from torchvision.models import efficientnet_b0, EfficientNet_B0_Weights


# =========================================================
# Infection Model Configuration
# =========================================================

NUM_CLASSES = 8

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


DEFAULT_DROPOUT = 0.30


# =========================================================
# EfficientNet-B0 Infection Classifier
# =========================================================

class DermaVisionInfectionEfficientNet(nn.Module):

    def __init__(
        self,
        num_classes=NUM_CLASSES,
        dropout=DEFAULT_DROPOUT,
        pretrained=True
    ):
        super().__init__()

        # Load ImageNet pretrained EfficientNet-B0
        if pretrained:
            weights = EfficientNet_B0_Weights.DEFAULT
        else:
            weights = None

        self.backbone = efficientnet_b0(weights=weights)

        # Get input features of original classifier
        classifier_input_features = (
            self.backbone.classifier[1].in_features
        )

        # Replace original classifier with 8-class classifier
        self.backbone.classifier = nn.Sequential(
            nn.Dropout(p=dropout),
            nn.Linear(
                classifier_input_features,
                num_classes
            )
        )

    def forward(self, x):
        return self.backbone(x)


# =========================================================
# Model Creation Helper
# =========================================================

def create_model(
    pretrained=True,
    num_classes=NUM_CLASSES,
    dropout=DEFAULT_DROPOUT
):

    model = DermaVisionInfectionEfficientNet(
        num_classes=num_classes,
        dropout=dropout,
        pretrained=pretrained
    )

    return model


# =========================================================
# Model Test
# =========================================================

if __name__ == "__main__":

    print("=" * 60)
    print("DermaVision AI - Infection EfficientNet-B0")
    print("=" * 60)

    device = torch.device(
        "cuda" if torch.cuda.is_available() else "cpu"
    )

    print(f"\nDevice: {device}")
    print(f"Number of classes: {NUM_CLASSES}")

    print("\nClasses:")

    for index, class_name in enumerate(CLASS_NAMES):
        print(
            f"{index}: "
            f"{class_name} -> "
            f"{DISPLAY_NAMES[class_name]}"
        )

    print("\nCreating model...")

    model = create_model(
        pretrained=True
    )

    model = model.to(device)

    print("Model created successfully!")

    # Test with dummy image
    dummy_input = torch.randn(
        1, 3, 224, 224
    ).to(device)

    with torch.no_grad():
        output = model(dummy_input)

    print(f"\nInput shape : {dummy_input.shape}")
    print(f"Output shape: {output.shape}")

    expected_shape = (1, NUM_CLASSES)

    if tuple(output.shape) == expected_shape:
        print("\nModel output verification: PASSED")
    else:
        print("\nModel output verification: FAILED")

    print("\n" + "=" * 60)
    print("Model verification completed.")
    print("=" * 60)