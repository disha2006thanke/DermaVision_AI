from pathlib import Path

import cv2
import numpy as np
import torch


class GradCAM:
    """
    Generic Grad-CAM implementation.

    Grad-CAM explains a model prediction by identifying
    the image regions that contributed most to the
    selected class prediction.
    """

    def __init__(self, model, target_layer, device):
        self.model = model
        self.target_layer = target_layer
        self.device = device

        self.activations = None
        self.gradients = None

        self.forward_handle = target_layer.register_forward_hook(
            self._forward_hook
        )

        self.backward_handle = target_layer.register_full_backward_hook(
            self._backward_hook
        )

    def _forward_hook(self, module, inputs, output):
        self.activations = output.detach()

    def _backward_hook(self, module, grad_input, grad_output):
        self.gradients = grad_output[0].detach()

    def generate(self, tensor, target_class):
        """
        Generate Grad-CAM for the selected prediction class.

        Parameters
        ----------
        tensor:
            Preprocessed image tensor with shape [1, C, H, W].

        target_class:
            Integer class index of the prediction to explain.

        Returns
        -------
        numpy.ndarray
            Normalized Grad-CAM heatmap in range 0-1.
        """

        self.model.zero_grad(set_to_none=True)

        tensor = tensor.to(self.device)

        output = self.model(tensor)

        # Select the score of the exact class predicted by the model.
        target_score = output[:, target_class].sum()

        target_score.backward()

        if self.activations is None:
            raise RuntimeError(
                "Grad-CAM activations were not captured."
            )

        if self.gradients is None:
            raise RuntimeError(
                "Grad-CAM gradients were not captured."
            )

        # Average gradients spatially to obtain channel importance.
        weights = self.gradients.mean(
            dim=(2, 3),
            keepdim=True,
        )

        # Weighted combination of feature maps.
        cam = (
            weights * self.activations
        ).sum(
            dim=1,
            keepdim=True,
        )

        # Keep only positive influence.
        cam = torch.relu(cam)

        cam = cam.squeeze().cpu().numpy()

        # Normalize heatmap to 0-1.
        cam -= cam.min()

        max_value = cam.max()

        if max_value > 0:
            cam /= max_value

        return cam

    def close(self):
        """
        Remove registered hooks.
        """

        self.forward_handle.remove()
        self.backward_handle.remove()


def get_efficientnet_target_layer(model):
    """
    Return the final convolutional feature layer
    from the existing EfficientNet-B0 model.
    """

    try:
        return model.backbone.features[-1]

    except AttributeError as exc:
        raise ValueError(
            "The supplied model does not expose "
            "an EfficientNet-style backbone."
        ) from exc


def create_gradcam_overlay(
    image_path,
    heatmap,
    output_path,
    alpha=0.45,
):
    """
    Create an image overlay showing the regions
    receiving stronger Grad-CAM attention.
    """

    image_path = Path(image_path)
    output_path = Path(output_path)

    image = cv2.imread(str(image_path))

    if image is None:
        raise ValueError(
            f"Unable to read image: {image_path}"
        )

    height, width = image.shape[:2]

    # Convert normalized heatmap to 8-bit.
    heatmap_uint8 = np.uint8(
        heatmap * 255
    )

    # Resize heatmap to original image dimensions.
    heatmap_uint8 = cv2.resize(
        heatmap_uint8,
        (width, height),
        interpolation=cv2.INTER_LINEAR,
    )

    # Convert heatmap into a visual color map.
    color_map = cv2.applyColorMap(
        heatmap_uint8,
        cv2.COLORMAP_JET,
    )

    # Blend original image and heatmap.
    overlay = cv2.addWeighted(
        image,
        1.0 - alpha,
        color_map,
        alpha,
        0,
    )

    output_path.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    success = cv2.imwrite(
        str(output_path),
        overlay,
    )

    if not success:
        raise RuntimeError(
            f"Unable to save Grad-CAM image: {output_path}"
        )

    return output_path


def calculate_attention_statistics(heatmap):
    """
    Calculate quantitative statistics from
    the Grad-CAM heatmap.

    These statistics will later support the
    'Why this prediction?' explanation.
    """

    heatmap = np.asarray(
        heatmap,
        dtype=np.float32,
    )

    mean_activation = float(
        heatmap.mean()
    )

    max_activation = float(
        heatmap.max()
    )

    high_attention_ratio = float(
        (heatmap >= 0.60).mean()
    )

    return {
        "mean_activation": round(
            mean_activation,
            4,
        ),
        "max_activation": round(
            max_activation,
            4,
        ),
        "high_attention_ratio": round(
            high_attention_ratio,
            4,
        ),
    }


def generate_model_xai(
    model,
    tensor,
    target_class,
    device,
):
    """
    Generate Grad-CAM and quantitative attention
    statistics for the exact class selected by
    the existing prediction pipeline.

    This function does NOT perform a new classification
    decision. The target_class must come from the
    existing prediction result.
    """

    target_layer = get_efficientnet_target_layer(
        model
    )

    gradcam = GradCAM(
        model=model,
        target_layer=target_layer,
        device=device,
    )

    try:
        heatmap = gradcam.generate(
            tensor=tensor,
            target_class=target_class,
        )

        statistics = calculate_attention_statistics(
            heatmap
        )

        return {
            "available": True,
            "heatmap": heatmap,
            "statistics": statistics,
        }

    finally:
        gradcam.close()