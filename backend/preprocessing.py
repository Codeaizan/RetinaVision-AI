import cv2
import numpy as np
from PIL import Image

def preprocess_fundus(image_input):
    """
    Preprocess retinal fundus image according to the training specifications:
    1. RGB format
    2. Extract Green Channel (highest contrast for retinal vasculature)
    3. CLAHE (clipLimit=2.0, tileGridSize=(8,8))
    4. Resize to 512x512 with INTER_AREA interpolation
    5. Normalize to [0.0, 1.0]
    
    Returns:
        normalized: np.ndarray of shape (512, 512), float32
        enhanced_original_size: np.ndarray of shape (H, W), uint8 (CLAHE applied to green channel at native resolution)
        rgb_image: np.ndarray of shape (H, W, 3), uint8
    """
    if isinstance(image_input, str):
        pil_img = Image.open(image_input).convert("RGB")
    elif isinstance(image_input, Image.Image):
        pil_img = image_input.convert("RGB")
    elif isinstance(image_input, np.ndarray):
        if len(image_input.shape) == 2:
            pil_img = Image.fromarray(image_input).convert("RGB")
        elif image_input.shape[2] == 4:
            pil_img = Image.fromarray(image_input[:, :, :3]).convert("RGB")
        else:
            pil_img = Image.fromarray(image_input)
    else:
        raise ValueError("Unsupported image input type")

    rgb_array = np.array(pil_img)
    green_channel = rgb_array[:, :, 1]

    clahe = cv2.createCLAHE(
        clipLimit=2.0,
        tileGridSize=(8, 8)
    )

    enhanced = clahe.apply(green_channel)

    resized = cv2.resize(
        enhanced,
        (512, 512),
        interpolation=cv2.INTER_AREA
    )

    normalized = resized.astype(np.float32) / 255.0

    return normalized, enhanced, rgb_array


def estimate_retinal_fov(rgb_array):
    """
    Automatic Retinal Field of View (FOV) estimation for images without ground-truth masks.
    Uses adaptive luminance thresholding, morphological closing, and largest contour fill.
    Returns:
        fov_mask: np.ndarray (H, W) boolean
        is_estimated: True
    """
    h, w = rgb_array.shape[:2]
    # Use green and red channel luminance
    gray = cv2.cvtColor(rgb_array, cv2.COLOR_RGB2GRAY)
    
    # Blurring to smooth sensor noise
    blurred = cv2.GaussianBlur(gray, (9, 9), 0)
    
    # Retinal fundus images have dark outer background and bright circular retina
    # Threshold slightly above black background
    _, thresh = cv2.threshold(blurred, 15, 255, cv2.THRESH_BINARY)
    
    # Morphological closing to seal interior holes caused by dark vessel lesions
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))
    closed = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel)
    
    # Find largest contour (the retina)
    contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    if not contours:
        # Fallback to an ellipse inscribed in the frame
        mask = np.zeros((h, w), dtype=np.uint8)
        center = (w // 2, h // 2)
        axes = (int(w * 0.46), int(h * 0.46))
        cv2.ellipse(mask, center, axes, 0, 0, 360, 255, -1)
        return mask > 0, True
    
    # Largest contour
    largest_cnt = max(contours, key=cv2.contourArea)
    area = cv2.contourArea(largest_cnt)
    
    # If contour is too tiny (less than 10% of image), fallback to circular mask
    if area < (h * w * 0.10):
        mask = np.zeros((h, w), dtype=np.uint8)
        center = (w // 2, h // 2)
        axes = (int(w * 0.46), int(h * 0.46))
        cv2.ellipse(mask, center, axes, 0, 0, 360, 255, -1)
        return mask > 0, True

    # Convex hull of the largest contour to ensure a clean circular/elliptical boundary
    hull = cv2.convexHull(largest_cnt)
    fov_mask_uint = np.zeros((h, w), dtype=np.uint8)
    cv2.drawContours(fov_mask_uint, [hull], -1, 255, -1)
    
    # Slight erode (3px) to remove boundary halo artifacts from fundus camera aperture
    erode_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    fov_mask_uint = cv2.erode(fov_mask_uint, erode_kernel, iterations=1)
    
    return fov_mask_uint > 0, True
