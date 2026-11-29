import torch
import torch.nn as nn
from torchvision.models import efficientnet_b0, EfficientNet_B0_Weights


NUM_CLASSES = 2

CLASS_NAMES = [
    "abnormal",
    "normal",
]

DEFAULT_DROPOUT = 0.30


class DermaVisionNormalityEfficientNet(nn.Module):
    """
    DermaVision AI
    Normal vs Abnormal Gate

    Class 0 -> abnormal
    Class 1 -> normal
    """

    def __init__(
        self,
        num_classes=NUM_CLASSES,
        dropout=DEFAULT_DROPOUT,
        pretrained=True,
    ):
        super().__init__()

        if pretrained:
            weights = EfficientNet_B0_Weights.DEFAULT
        else:
            weights = None

        self.backbone = efficientnet_b0(weights=weights)

        input_features = self.backbone.classifier[1].in_features

        self.backbone.classifier = nn.Sequential(
            nn.Dropout(p=dropout),
            nn.Linear(input_features, num_classes)
        )

    def forward(self, x):
        return self.backbone(x)


def create_model(
    pretrained=True,
    num_classes=NUM_CLASSES,
    dropout=DEFAULT_DROPOUT,
):
    return DermaVisionNormalityEfficientNet(
        num_classes=num_classes,
        dropout=dropout,
        pretrained=pretrained,
    )


if __name__ == "__main__":
    print("=" * 60)
    print("DermaVision AI")
    print("Normal vs Abnormal Gate Model")
    print("=" * 60)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    print("Device:", device)

    model = create_model(pretrained=True)
    model = model.to(device)

    dummy_input = torch.randn(1, 3, 224, 224).to(device)

    with torch.no_grad():
        output = model(dummy_input)

    print("Input shape :", dummy_input.shape)
    print("Output shape:", output.shape)
    print("Classes     :", CLASS_NAMES)

    print("=" * 60)
    print("MODEL VERIFICATION SUCCESS")
    print("=" * 60)