import cv2
import numpy as np
from PIL import Image

def preprocess_image(image_path):

    image = np.array(
        Image.open(image_path).convert("RGB")
    )

    green = image[:, :, 1]

    clahe = cv2.createCLAHE(
        clipLimit=2.0,
        tileGridSize=(8, 8)
    )

    enhanced = clahe.apply(green)

    resized = cv2.resize(
        enhanced, (512, 512),
        interpolation=cv2.INTER_AREA
    )

    normalized = resized.astype(np.float32) / 255.0

    return normalized
