import sys
import os
sys.path.insert(0, os.path.abspath('RetinaVision_Website'))

import torch
import cv2
import numpy as np
from PIL import Image
from model import AttentionUNet
from preprocessing import preprocess_image
from vascular import extract_vascular_features

# 1. Load model
print("Loading model...")
model = AttentionUNet()
state_dict = torch.load('RetinaVision_Website/best_attention_unet.pth', map_location='cpu')
model.load_state_dict(state_dict)
model.eval()

# 2. Preprocess sample image
img_path = 'sample_data/images/21_training.tif'
orig_img = Image.open(img_path).convert('RGB')
orig_w, orig_h = orig_img.size
print(f"Original image size: {orig_w}x{orig_h}")

preprocessed = preprocess_image(img_path)
print(f"Preprocessed shape: {preprocessed.shape}, min: {preprocessed.min():.4f}, max: {preprocessed.max():.4f}")

# 3. Predict with Attention U-Net
tensor_input = torch.from_numpy(preprocessed).unsqueeze(0).unsqueeze(0) # [1, 1, 512, 512]
with torch.inference_mode():
    logits = model(tensor_input)
    prob_map = torch.sigmoid(logits).squeeze().cpu().numpy() # [512, 512]

print(f"Prob map shape: {prob_map.shape}, min: {prob_map.min():.4f}, max: {prob_map.max():.4f}, mean: {prob_map.mean():.4f}")

# 4. Restore probabilities to original dimensions
prob_orig = cv2.resize(prob_map, (orig_w, orig_h), interpolation=cv2.INTER_LINEAR)

# 5. Load FOV mask
mask_path = 'sample_data/masks/21_training_mask.gif'
if os.path.exists(mask_path):
    fov_mask = np.array(Image.open(mask_path).convert('L')) > 128
else:
    # Auto-estimate FOV
    gray = cv2.cvtColor(np.array(orig_img), cv2.COLOR_RGB2GRAY)
    _, fov_mask = cv2.threshold(gray, 20, 255, cv2.THRESH_BINARY)
    fov_mask = fov_mask > 0

# 6. Apply threshold and FOV mask
binary_mask = (prob_orig >= 0.5) & fov_mask
print(f"Binary vessel pixels: {np.sum(binary_mask)} / {np.sum(fov_mask)} valid FOV pixels")

# 7. Extract vascular features
features = extract_vascular_features(binary_mask, fov_mask)
print("Extracted vascular features:")
for k, v in features.items():
    print(f"  {k}: {v}")

# 8. Compare with Ground Truth if available
gt_path = 'sample_data/gt/21_manual1.gif'
if os.path.exists(gt_path):
    gt_mask = np.array(Image.open(gt_path).convert('L')) > 128
    intersection = np.logical_and(binary_mask, gt_mask).sum()
    union = np.logical_or(binary_mask, gt_mask).sum()
    dice = 2.0 * intersection / (binary_mask.sum() + gt_mask.sum())
    iou = intersection / union if union > 0 else 0
    print(f"Sample 21 Validation: Dice={dice*100:.2f}%, IoU={iou*100:.2f}%")
