
import cv2
import numpy as np
import torch
import json

from pathlib import Path
from PIL import Image

from scipy.ndimage import (
    binary_fill_holes,
    binary_erosion,
    distance_transform_edt,
    convolve,
    label
)

from skimage.morphology import (
    remove_small_objects,
    skeletonize
)

from model import AttentionUNet


BASE_DIR = Path(__file__).resolve().parent

with open(BASE_DIR / "inference_config.json") as file:
    CONFIG = json.load(file)


device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# 1. Load trained model

def load_model():

    model = AttentionUNet().to(device)

    model.load_state_dict(
        torch.load(
            BASE_DIR / "best_attention_unet_v2.pth",
            map_location=device,
            weights_only=True
        )
    )

    model.eval()

    return model


# 2. Generate retinal FOV mask

def generate_fov_mask(image):

    gray = cv2.cvtColor(
        image, cv2.COLOR_RGB2GRAY
    )

    binary = (gray > 10).astype(np.uint8)

    count, labels, stats, _ = (
        cv2.connectedComponentsWithStats(
            binary, connectivity=8
        )
    )

    if count <= 1:
        raise ValueError(
            "Unable to identify retinal region"
        )

    largest = 1 + np.argmax(
        stats[1:, cv2.CC_STAT_AREA]
    )

    mask = (
        labels == largest
    ).astype(np.uint8)

    kernel = cv2.getStructuringElement(
        cv2.MORPH_ELLIPSE,
        (15, 15)
    )

    mask = cv2.morphologyEx(
        mask,
        cv2.MORPH_CLOSE,
        kernel
    )

    mask = binary_fill_holes(mask)

    return mask.astype(np.uint8)


# 3. Advanced preprocessing

def advanced_preprocess(image, fov):

    green = image[:, :, 1].astype(np.float32)

    fov_float = fov.astype(np.float32)

    sigma = min(green.shape) / 25

    numerator = cv2.GaussianBlur(
        green * fov_float,
        (0, 0),
        sigmaX=sigma
    )

    denominator = cv2.GaussianBlur(
        fov_float,
        (0, 0),
        sigmaX=sigma
    )

    background = numerator / np.maximum(
        denominator, 1e-6
    )

    corrected = green - background

    valid_pixels = corrected[fov > 0]

    low, high = np.percentile(
        valid_pixels,
        [1, 99]
    )

    corrected = np.clip(
        (corrected - low) /
        max(high - low, 1e-6),
        0, 1
    )

    corrected = (
        corrected * 255
    ).astype(np.uint8)

    clahe = cv2.createCLAHE(
        clipLimit=2.0,
        tileGridSize=(8, 8)
    )

    enhanced = clahe.apply(corrected)

    enhanced[fov == 0] = 0

    return enhanced.astype(np.float32) / 255.0


# 4. Patch-based prediction

def predict_with_patches(
    image,
    model,
    patch_size=512,
    stride=256
):

    h, w = image.shape

    pad_h = max(0, patch_size - h)
    pad_w = max(0, patch_size - w)

    padded = np.pad(
        image,
        ((0, pad_h), (0, pad_w))
    )

    H, W = padded.shape

    probability_map = np.zeros(
        (H, W), dtype=np.float32
    )

    weight_map = np.zeros(
        (H, W), dtype=np.float32
    )

    window = np.hanning(patch_size)

    weight = np.outer(
        window, window
    ).astype(np.float32)

    weight = np.maximum(weight, 0.01)

    ys = list(range(
        0, H-patch_size+1, stride
    ))

    xs = list(range(
        0, W-patch_size+1, stride
    ))

    if ys[-1] != H-patch_size:
        ys.append(H-patch_size)

    if xs[-1] != W-patch_size:
        xs.append(W-patch_size)

    model.eval()

    with torch.inference_mode():

        for y in ys:

            for x in xs:

                patch = padded[
                    y:y+patch_size,
                    x:x+patch_size
                ]

                tensor = torch.from_numpy(
                    patch.copy()
                ).float()

                tensor = tensor.unsqueeze(0)
                tensor = tensor.unsqueeze(0)

                tensor = tensor.to(device)

                logits = model(tensor)

                probability = torch.sigmoid(
                    logits
                ).squeeze().cpu().numpy()

                probability_map[
                    y:y+patch_size,
                    x:x+patch_size
                ] += probability * weight

                weight_map[
                    y:y+patch_size,
                    x:x+patch_size
                ] += weight

    probability_map /= np.maximum(
        weight_map, 1e-6
    )

    return probability_map[:h, :w]


# 5. Refine segmentation

def postprocess(
    probability,
    fov,
    threshold=0.80,
    min_size=40,
    erosion=5
):

    inner_fov = binary_erosion(
        fov.astype(bool),
        iterations=erosion
    )

    mask = (
        (probability > threshold)
        & inner_fov
    )

    mask = remove_small_objects(
        mask,
        min_size=min_size,
        connectivity=2
    )

    return mask.astype(np.uint8)


# 6. Generate vessel overlay

def create_overlay(image, mask):

    overlay = image.copy()

    green = np.zeros_like(image)
    green[:, :, 1] = 255

    mask = mask.astype(bool)

    overlay[mask] = (
        0.45 * image[mask] +
        0.55 * green[mask]
    ).astype(np.uint8)

    return overlay


# 7. Extract vascular features

def extract_vascular_features(mask, fov):

    mask = mask.astype(bool)
    fov = fov.astype(bool)

    skeleton = skeletonize(mask)

    density = (
        mask.sum() / max(fov.sum(), 1)
    ) * 100

    distance = distance_transform_edt(mask)

    widths = 2 * distance[skeleton]

    average_width = (
        widths.mean() if len(widths) else 0
    )

    kernel = np.ones((3, 3), dtype=int)
    kernel[1, 1] = 0

    neighbors = convolve(
        skeleton.astype(int),
        kernel,
        mode="constant",
        cval=0
    )

    branch_points = (
        skeleton & (neighbors >= 3)
    )

    _, branch_count = label(
        branch_points,
        structure=np.ones((3, 3))
    )

    return {

        "vessel_density": round(
            float(density), 2
        ),

        "skeleton_pixels": int(
            skeleton.sum()
        ),

        "average_width_px": round(
            float(average_width), 2
        ),

        "branch_clusters": int(
            branch_count
        )
    }


# 8. Complete prediction pipeline

def analyze_retina(
    image,
    model,
    threshold=None
):

    if threshold is None:
        threshold = CONFIG["threshold"]

    threshold = float(threshold)

    if not 0 < threshold < 1:
        raise ValueError(
            "Threshold must be between 0 and 1"
        )

    if isinstance(image, Image.Image):

        image = np.array(
            image.convert("RGB")
        )

    if (
        image.ndim != 3
        or image.shape[2] != 3
    ):
        raise ValueError("Expected an RGB image")

    fov = generate_fov_mask(image)

    processed = advanced_preprocess(
        image, fov
    )

    probability = predict_with_patches(
        processed,
        model,
        patch_size=CONFIG["patch_size"],
        stride=CONFIG["stride"]
    )

    probability = probability * fov

    mask = postprocess(
        probability,
        fov,
        threshold=threshold,
        min_size=CONFIG["min_component_size"],
        erosion=CONFIG["fov_erosion"]
    )

    overlay = create_overlay(
        image, mask
    )

    features = extract_vascular_features(
        mask, fov
    )

    return {

        "original": image,

        "preprocessed": processed,

        "probability_map": probability,

        "mask": mask,

        "overlay": overlay,

        "features": features,

        "threshold": threshold,

        "model_version": "V2",

        "research_use_only": True
    }
