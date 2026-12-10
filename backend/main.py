import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import io
import time
import base64
import json
import uuid
import numpy as np
import cv2
import torch
from pathlib import Path
from PIL import Image
from fastapi import FastAPI, File, UploadFile, Form, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse, FileResponse
from fastapi.staticfiles import StaticFiles

from model import AttentionUNet
from preprocessing import preprocess_fundus, estimate_retinal_fov
from vascular import extract_vascular_features as extract_v1_features
from evaluation_data import EVALUATION_DATA
from report_generator import generate_pdf_report

# Import V2 inference pipeline
import inference_v2
from inference_v2 import (
    generate_fov_mask as generate_fov_v2,
    advanced_preprocess as preprocess_v2,
    predict_with_patches as predict_patches_v2,
    postprocess as postprocess_v2,
    create_overlay as create_overlay_v2,
    extract_vascular_features as extract_v2_features,
    CONFIG as CONFIG_V2
)

# Initialize FastAPI App
app = FastAPI(
    title="RetinaVision AI Backend",
    description="Attention U-Net V2 Fine Retinal Blood Vessel Segmentation and Microvascular Analysis",
    version="2.1.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SESSION_CACHE = {}
MAX_SESSIONS = 25

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
BASE_DIR = Path(__file__).resolve().parent

# Checkpoint paths
V1_CKPT = None
for candidate in [
    BASE_DIR / "checkpoints" / "best_attention_unet.pth",
    BASE_DIR / "best_attention_unet.pth",
    BASE_DIR.parent / "model_v2" / "best_attention_unet.pth"
]:
    if candidate.exists():
        V1_CKPT = candidate
        break

V2_CKPT = None
for candidate in [
    BASE_DIR / "checkpoints" / "best_attention_unet_v2.pth",
    BASE_DIR / "best_attention_unet_v2.pth",
    BASE_DIR.parent / "model_v2" / "best_attention_unet_v2.pth"
]:
    if candidate.exists():
        V2_CKPT = candidate
        break

print(f"[RetinaVision AI] Target Device: {DEVICE}")

# Initialize Model V1 (Original)
print(f"[RetinaVision AI] Loading Attention U-Net V1 from {V1_CKPT}...")
model_v1 = AttentionUNet().to(DEVICE)
if V1_CKPT and V1_CKPT.exists():
    state_v1 = torch.load(V1_CKPT, map_location=DEVICE, weights_only=True)
    model_v1.load_state_dict(state_v1)
    print("[RetinaVision AI] V1 Model Loaded Successfully!")
else:
    print("[RetinaVision AI] WARNING: V1 Checkpoint not found!")
model_v1.eval()

# Initialize Model V2 (Clinical Fine-Tuned)
print(f"[RetinaVision AI] Loading Attention U-Net V2 from {V2_CKPT}...")
model_v2 = AttentionUNet().to(DEVICE)
if V2_CKPT and V2_CKPT.exists():
    state_v2 = torch.load(V2_CKPT, map_location=DEVICE, weights_only=True)
    model_v2.load_state_dict(state_v2)
    print("[RetinaVision AI] V2 Model Loaded Successfully!")
else:
    print("[RetinaVision AI] WARNING: V2 Checkpoint not found!")
model_v2.eval()


def numpy_to_base64_data_url(arr, format="PNG", quality=90):
    if len(arr.shape) == 2:
        pil_img = Image.fromarray(arr.astype(np.uint8), mode="L")
    elif arr.shape[2] == 3:
        pil_img = Image.fromarray(arr.astype(np.uint8), mode="RGB")
    elif arr.shape[2] == 4:
        pil_img = Image.fromarray(arr.astype(np.uint8), mode="RGBA")
    else:
        raise ValueError("Invalid array shape for image encoding")

    buf = io.BytesIO()
    if format.upper() in ["JPEG", "JPG"]:
        pil_img.save(buf, format="JPEG", quality=quality)
        mime = "image/jpeg"
    else:
        pil_img.save(buf, format="PNG")
        mime = "image/png"
    buf.seek(0)
    encoded = base64.b64encode(buf.read()).decode("utf-8")
    return f"data:{mime};base64,{encoded}"


def create_skeleton_visualization(mask):
    """
    Creates a high-contrast skeleton visualization from the actual binary mask.
    Features: 1-pixel white/cyan centerline on dark medical background with red branching points.
    """
    from skimage.morphology import skeletonize
    from scipy.ndimage import convolve, label

    mask_bool = mask.astype(bool)
    skeleton = skeletonize(mask_bool)
    h, w = mask.shape[:2]

    skel_canvas = np.zeros((h, w, 3), dtype=np.uint8)
    skel_canvas[:] = [8, 14, 24] # Dark navy background
    skel_canvas[skeleton] = [180, 245, 255] # Cyan-white skeleton

    kernel = np.ones((3, 3), dtype=int)
    kernel[1, 1] = 0
    neighbors = convolve(skeleton.astype(int), kernel, mode="constant", cval=0)
    branch_points = skeleton & (neighbors >= 3)
    
    # Highlight branch nodes in bright red
    branch_coords = np.argwhere(branch_points)
    for y, x in branch_coords[:800]: # Cap rendering to 800 dots
        cv2.circle(skel_canvas, (int(x), int(y)), 2, (239, 68, 68), -1)

    return skel_canvas, int(skeleton.sum())


def build_v2_visualizations(orig_rgb, preprocessed_float, prob_map, binary_mask, overlay_rgb):
    """
    Generates standard visual examination cards for single model V2 inspection.
    """
    h, w = orig_rgb.shape[:2]

    # 1. Original
    orig_url = numpy_to_base64_data_url(orig_rgb, format="JPEG")

    # 2. Advanced Preprocessed Image (illumination corrected CLAHE)
    preproc_uint8 = np.clip(preprocessed_float * 255.0, 0, 255).astype(np.uint8)
    preproc_url = numpy_to_base64_data_url(preproc_uint8, format="JPEG")

    # 3. Probability Heatmap (Continuous Turbo Colormap)
    prob_scaled = (np.clip(prob_map, 0.0, 1.0) * 255).astype(np.uint8)
    heatmap_bgr = cv2.applyColorMap(prob_scaled, cv2.COLORMAP_TURBO)
    heatmap_rgb = cv2.cvtColor(heatmap_bgr, cv2.COLOR_BGR2RGB)
    heatmap_url = numpy_to_base64_data_url(heatmap_rgb, format="JPEG")

    # 4. Binary Blood Vessel Segmentation Mask
    seg_uint8 = (binary_mask.astype(np.uint8) * 255)
    seg_url = numpy_to_base64_data_url(seg_uint8, format="PNG")

    # 5. Green Vessel Overlay
    overlay_url = numpy_to_base64_data_url(overlay_rgb, format="JPEG")

    # 6. Skeleton Visualization
    skel_img, _ = create_skeleton_visualization(binary_mask)
    skel_url = numpy_to_base64_data_url(skel_img, format="PNG")

    return {
        "original": orig_url,
        "preprocessed": preproc_url,
        "heatmap": heatmap_url,
        "segmentation": seg_url,
        "overlay": overlay_url,
        "skeleton": skel_url
    }


def build_comparison_difference_visualization(orig_rgb, mask_v1, mask_v2):
    """
    Generates pixel-level difference visualization:
    - White: Pixels predicted by both models (Agreement)
    - Green: Additional vessel pixels predicted by V2
    - Red: Vessel pixels predicted only by V1
    - Black / Deep Navy: Background
    """
    h, w = orig_rgb.shape[:2]
    diff_canvas = np.zeros((h, w, 3), dtype=np.uint8)
    diff_canvas[:] = [6, 12, 22] # Deep dark navy background

    m1 = mask_v1.astype(bool)
    m2 = mask_v2.astype(bool)

    both = m1 & m2
    only_v2 = (~m1) & m2
    only_v1 = m1 & (~m2)

    diff_canvas[both] = [255, 255, 255]     # White: Both
    diff_canvas[only_v2] = [34, 197, 94]    # Green: V2 exclusive
    diff_canvas[only_v1] = [239, 68, 68]    # Red: V1 exclusive

    diff_url = numpy_to_base64_data_url(diff_canvas, format="PNG")
    
    both_cnt = int(both.sum())
    v2_only_cnt = int(only_v2.sum())
    v1_only_cnt = int(only_v1.sum())
    total_union = both_cnt + v2_only_cnt + v1_only_cnt
    dice_agreement = round((2.0 * both_cnt / max(m1.sum() + m2.sum(), 1)) * 100, 2)

    return diff_url, {
        "both_pixels": both_cnt,
        "only_v2_pixels": v2_only_cnt,
        "only_v1_pixels": v1_only_cnt,
        "total_v1_pixels": int(m1.sum()),
        "total_v2_pixels": int(m2.sum()),
        "dice_agreement_pct": dice_agreement,
        "interpretation_note": "Do not automatically interpret additional predicted pixels as improved accuracy; differences highlight microvascular sensitivity variations under clinical fine-tuning."
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "online",
        "service": "RetinaVision AI Backend V2",
        "device": str(DEVICE),
        "cuda_available": torch.cuda.is_available(),
        "models_loaded": {
            "v1": model_v1 is not None,
            "v2": model_v2 is not None
        },
        "default_version": "v2",
        "timestamp": time.time()
    }


@app.get("/api/model-info")
def get_model_info():
    return {
        "active_default": "v2",
        "available_versions": [
            {
                "id": "v2",
                "name": "Attention U-Net V2",
                "badge": "Clinical Fine-Tuned (Recommended)",
                "description": "Enhanced multi-stage Attention U-Net fine-tuned with 28 clinical fundus examinations, native-resolution patch reconstruction, and illumination-corrected green CLAHE.",
                "default_threshold": 0.80,
                "patch_size": 512,
                "stride": 256,
                "fov_erosion": 5,
                "min_component_size": 40,
                "validation_dice_patch": 78.73,
                "architecture": "AttentionUNet"
            },
            {
                "id": "v1",
                "name": "Attention U-Net V1",
                "badge": "Original Baseline",
                "description": "Original Attention U-Net trained on the DRIVE dataset (16 training images, 77 epochs), standard CLAHE green-channel preprocessing, 512x512 full-frame interpolation.",
                "default_threshold": 0.50,
                "validation_dice_full_image": 72.65,
                "validation_dice_patch": 35.63,
                "architecture": "AttentionUNet"
            },
            {
                "id": "compare",
                "name": "Compare Models",
                "badge": "Controlled Comparison",
                "description": "Executes both V1 and V2 models under identical advanced patch-based reconstruction and generates pixel-level difference telemetry (White: both, Green: V2 only, Red: V1 only).",
                "default_threshold": 0.80
            }
        ],
        "device": str(DEVICE),
        "research_use_only": True
    }


@app.get("/api/samples")
def list_sample_images():
    manifest_path = os.path.join(os.path.dirname(__file__), "data", "samples", "manifest.json")
    if os.path.exists(manifest_path):
        with open(manifest_path, "r") as f:
            samples = json.load(f)
            return {"samples": samples}
    return {"samples": []}


@app.get("/api/samples/{filename}")
def serve_sample_image(filename: str):
    file_path = os.path.join(os.path.dirname(__file__), "data", "samples", filename)
    if os.path.exists(file_path):
        media_type = "image/jpeg" if filename.endswith((".jpg", ".jpeg")) else "image/png"
        return FileResponse(file_path, media_type=media_type)
    raise HTTPException(status_code=404, detail="Sample image not found")


@app.post("/api/analyze")
async def analyze_retinal_image(
    file: UploadFile = File(None),
    sample_id: str = Form(None),
    model_version: str = Form("v2"),
    threshold: float = Form(None)
):
    """
    Executes actual model inference using either Attention U-Net V2, V1, or Compare mode.
    """
    start_time = time.time()
    t_val_start = time.time()

    # 1. Image Resolution & Input Loading
    if file is not None and file.filename != "":
        contents = await file.read()
        try:
            pil_image = Image.open(io.BytesIO(contents)).convert("RGB")
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid image format: {str(e)}")
        source_name = file.filename
    elif sample_id:
        sample_path = os.path.join(os.path.dirname(__file__), "data", "samples", f"{sample_id}.jpg")
        if not os.path.exists(sample_path):
            sample_path = os.path.join(os.path.dirname(__file__), "data", "samples", f"{sample_id}.png")
        if not os.path.exists(sample_path):
            raise HTTPException(status_code=404, detail=f"Sample {sample_id} not found")
        pil_image = Image.open(sample_path).convert("RGB")
        source_name = sample_id
    else:
        raise HTTPException(status_code=400, detail="Must provide either an uploaded image or sample_id.")

    rgb_array = np.array(pil_image)
    orig_h, orig_w = rgb_array.shape[:2]
    
    # Validate image dimensions
    if orig_h < 100 or orig_w < 100 or orig_h > 4000 or orig_w > 4000:
        raise HTTPException(status_code=400, detail="Image dimensions must be between 100x100 and 4000x4000 pixels.")

    t_val_end = time.time()
    t_pre_start = time.time()

    # Default thresholds
    model_ver = model_version.lower().strip()
    if threshold is None:
        active_thresh = 0.80 if model_ver in ["v2", "compare"] else 0.50
    else:
        active_thresh = float(np.clip(threshold, 0.30, 0.95))

    session_id = str(uuid.uuid4())

    # ==========================================
    # MODE 1: ATTENTION U-NET V2 (DEFAULT)
    # ==========================================
    if model_ver == "v2":
        # 16-stage pipeline from inference_v2.py
        fov = generate_fov_v2(rgb_array)
        preprocessed = preprocess_v2(rgb_array, fov)
        t_pre_end = time.time()
        
        t_inf_start = time.time()
        prob_map = predict_patches_v2(
            preprocessed,
            model_v2,
            patch_size=CONFIG_V2.get("patch_size", 512),
            stride=CONFIG_V2.get("stride", 256)
        )
        prob_map = prob_map * fov
        t_inf_end = time.time()

        t_post_start = time.time()
        mask = postprocess_v2(
            prob_map,
            fov,
            threshold=active_thresh,
            min_size=CONFIG_V2.get("min_component_size", 40),
            erosion=CONFIG_V2.get("fov_erosion", 5)
        )
        overlay = create_overlay_v2(rgb_array, mask)
        features = extract_v2_features(mask, fov)
        t_post_end = time.time()

        visualizations = build_v2_visualizations(
            orig_rgb=rgb_array,
            preprocessed_float=preprocessed,
            prob_map=prob_map,
            binary_mask=mask,
            overlay_rgb=overlay
        )

        # Cache session
        if len(SESSION_CACHE) >= MAX_SESSIONS:
            oldest = min(SESSION_CACHE, key=lambda k: SESSION_CACHE[k]["timestamp"])
            SESSION_CACHE.pop(oldest, None)

        SESSION_CACHE[session_id] = {
            "model_version": "v2",
            "prob_map": prob_map,
            "fov": fov,
            "orig_rgb": rgb_array,
            "source_name": source_name,
            "threshold": active_thresh,
            "timestamp": time.time()
        }

        total_ms = (time.time() - start_time) * 1000
        return {
            "session_id": session_id,
            "model_version": "v2",
            "model_name": "Attention U-Net V2 (Clinical Fine-Tuned)",
            "source_name": source_name,
            "dimensions": {"width": orig_w, "height": orig_h},
            "threshold": active_thresh,
            "default_threshold": 0.80,
            "is_compare_mode": False,
            "visualizations": visualizations,
            "features": features,
            "fov_coverage_pct": round(float(fov.sum() / fov.size * 100), 2),
            "telemetry": {
                "validation_ms": round((t_val_end - t_val_start) * 1000, 1),
                "preprocessing_ms": round((t_pre_end - t_pre_start) * 1000, 1),
                "inference_ms": round((t_inf_end - t_inf_start) * 1000, 1),
                "feature_extraction_ms": round((t_post_end - t_post_start) * 1000, 1),
                "total_ms": round(total_ms, 1),
                "device": str(DEVICE)
            }
        }

    # ==========================================
    # MODE 2: COMPARE MODELS (V1 vs V2 Controlled Comparison)
    # ==========================================
    elif model_ver == "compare":
        # Identical advanced preprocessing & patch reconstruction
        fov = generate_fov_v2(rgb_array)
        preprocessed = preprocess_v2(rgb_array, fov)
        t_pre_end = time.time()

        t_inf_start = time.time()
        # V1 patch prediction under identical protocol
        prob_v1 = predict_patches_v2(
            preprocessed,
            model_v1,
            patch_size=CONFIG_V2.get("patch_size", 512),
            stride=CONFIG_V2.get("stride", 256)
        ) * fov

        # V2 patch prediction
        prob_v2 = predict_patches_v2(
            preprocessed,
            model_v2,
            patch_size=CONFIG_V2.get("patch_size", 512),
            stride=CONFIG_V2.get("stride", 256)
        ) * fov
        t_inf_end = time.time()

        t_post_start = time.time()
        mask_v1 = postprocess_v2(prob_v1, fov, threshold=active_thresh, min_size=CONFIG_V2.get("min_component_size", 40), erosion=CONFIG_V2.get("fov_erosion", 5))
        mask_v2 = postprocess_v2(prob_v2, fov, threshold=active_thresh, min_size=CONFIG_V2.get("min_component_size", 40), erosion=CONFIG_V2.get("fov_erosion", 5))

        overlay_v1 = create_overlay_v2(rgb_array, mask_v1)
        overlay_v2 = create_overlay_v2(rgb_array, mask_v2)

        diff_url, diff_stats = build_comparison_difference_visualization(rgb_array, mask_v1, mask_v2)

        features_v1 = extract_v2_features(mask_v1, fov)
        features_v2 = extract_v2_features(mask_v2, fov)
        t_post_end = time.time()

        # Cache session
        if len(SESSION_CACHE) >= MAX_SESSIONS:
            oldest = min(SESSION_CACHE, key=lambda k: SESSION_CACHE[k]["timestamp"])
            SESSION_CACHE.pop(oldest, None)

        SESSION_CACHE[session_id] = {
            "model_version": "compare",
            "prob_v1": prob_v1,
            "prob_v2": prob_v2,
            "fov": fov,
            "orig_rgb": rgb_array,
            "source_name": source_name,
            "threshold": active_thresh,
            "timestamp": time.time()
        }

        total_ms = (time.time() - start_time) * 1000
        return {
            "session_id": session_id,
            "model_version": "compare",
            "model_name": "Controlled Model Comparison (V1 vs V2)",
            "source_name": source_name,
            "dimensions": {"width": orig_w, "height": orig_h},
            "threshold": active_thresh,
            "default_threshold": 0.80,
            "is_compare_mode": True,
            "comparison_visualizations": {
                "original": numpy_to_base64_data_url(rgb_array, format="JPEG"),
                "v1_segmentation": numpy_to_base64_data_url((mask_v1 * 255).astype(np.uint8), format="PNG"),
                "v2_segmentation": numpy_to_base64_data_url((mask_v2 * 255).astype(np.uint8), format="PNG"),
                "v1_overlay": numpy_to_base64_data_url(overlay_v1, format="JPEG"),
                "v2_overlay": numpy_to_base64_data_url(overlay_v2, format="JPEG"),
                "difference_visualization": diff_url,
            },
            "features_v1": features_v1,
            "features_v2": features_v2,
            "difference_stats": diff_stats,
            "fov_coverage_pct": round(float(fov.sum() / fov.size * 100), 2),
            "telemetry": {
                "validation_ms": round((t_val_end - t_val_start) * 1000, 1),
                "preprocessing_ms": round((t_pre_end - t_pre_start) * 1000, 1),
                "inference_ms": round((t_inf_end - t_inf_start) * 1000, 1),
                "feature_extraction_ms": round((t_post_end - t_post_start) * 1000, 1),
                "total_ms": round(total_ms, 1),
                "device": str(DEVICE)
            }
        }

    # ==========================================
    # MODE 3: ATTENTION U-NET V1 (ORIGINAL PIPELINE)
    # ==========================================
    else:
        # Preserve existing V1 pipeline
        norm, enhanced, rgb_arr = preprocess_fundus(pil_image)
        fov, is_fov_est = estimate_retinal_fov(rgb_arr)
        t_pre_end = time.time()

        t_inf_start = time.time()
        tensor_in = torch.from_numpy(norm).unsqueeze(0).unsqueeze(0).to(DEVICE)
        with torch.inference_mode():
            logits = model_v1(tensor_in)
            prob_tensor = torch.sigmoid(logits).squeeze().cpu().numpy()

        prob_orig = cv2.resize(prob_tensor, (orig_w, orig_h), interpolation=cv2.INTER_LINEAR)
        prob_orig = prob_orig * fov
        t_inf_end = time.time()

        t_post_start = time.time()
        v1_thresh = active_thresh if threshold is not None else 0.50
        binary_mask = (prob_orig >= v1_thresh) & fov
        features_v1 = extract_v2_features(binary_mask, fov)
        overlay_v1 = create_overlay_v2(rgb_arr, binary_mask)
        t_post_end = time.time()

        visualizations = build_v2_visualizations(
            orig_rgb=rgb_arr,
            preprocessed_float=norm,
            prob_map=prob_orig,
            binary_mask=binary_mask,
            overlay_rgb=overlay_v1
        )

        # Cache session
        if len(SESSION_CACHE) >= MAX_SESSIONS:
            oldest = min(SESSION_CACHE, key=lambda k: SESSION_CACHE[k]["timestamp"])
            SESSION_CACHE.pop(oldest, None)

        SESSION_CACHE[session_id] = {
            "model_version": "v1",
            "prob_map": prob_orig,
            "fov": fov,
            "orig_rgb": rgb_arr,
            "source_name": source_name,
            "threshold": v1_thresh,
            "timestamp": time.time()
        }

        total_ms = (time.time() - start_time) * 1000
        return {
            "session_id": session_id,
            "model_version": "v1",
            "model_name": "Attention U-Net V1 (Original Model)",
            "source_name": source_name,
            "dimensions": {"width": orig_w, "height": orig_h},
            "threshold": v1_thresh,
            "default_threshold": 0.50,
            "is_compare_mode": False,
            "visualizations": visualizations,
            "features": features_v1,
            "fov_coverage_pct": round(float(fov.sum() / fov.size * 100), 2),
            "telemetry": {
                "validation_ms": round((t_val_end - t_val_start) * 1000, 1),
                "preprocessing_ms": round((t_pre_end - t_pre_start) * 1000, 1),
                "inference_ms": round((t_inf_end - t_inf_start) * 1000, 1),
                "feature_extraction_ms": round((t_post_end - t_post_start) * 1000, 1),
                "total_ms": round(total_ms, 1),
                "device": str(DEVICE)
            }
        }


@app.post("/api/recalculate")
async def recalculate_threshold(
    session_id: str = Form(...),
    threshold: float = Form(...)
):
    """
    Instantly recalculates binary mask, overlay, skeleton, and vascular metrics
    using cached probability maps without repeating neural network inference.
    """
    if session_id not in SESSION_CACHE:
        raise HTTPException(status_code=404, detail="Session expired or not found. Please analyze the image again.")

    sess = SESSION_CACHE[session_id]
    model_ver = sess["model_version"]
    fov = sess["fov"]
    orig_rgb = sess["orig_rgb"]
    active_thresh = float(np.clip(threshold, 0.30, 0.95))
    t_start = time.time()

    # Recalculate Compare Mode
    if model_ver == "compare":
        prob_v1 = sess["prob_v1"]
        prob_v2 = sess["prob_v2"]

        mask_v1 = postprocess_v2(prob_v1, fov, threshold=active_thresh, min_size=CONFIG_V2.get("min_component_size", 40), erosion=CONFIG_V2.get("fov_erosion", 5))
        mask_v2 = postprocess_v2(prob_v2, fov, threshold=active_thresh, min_size=CONFIG_V2.get("min_component_size", 40), erosion=CONFIG_V2.get("fov_erosion", 5))

        overlay_v1 = create_overlay_v2(orig_rgb, mask_v1)
        overlay_v2 = create_overlay_v2(orig_rgb, mask_v2)

        diff_url, diff_stats = build_comparison_difference_visualization(orig_rgb, mask_v1, mask_v2)
        features_v1 = extract_v2_features(mask_v1, fov)
        features_v2 = extract_v2_features(mask_v2, fov)

        t_total = time.time() - t_start
        return {
            "session_id": session_id,
            "threshold": active_thresh,
            "is_compare_mode": True,
            "comparison_visualizations": {
                "original": numpy_to_base64_data_url(orig_rgb, format="JPEG"),
                "v1_segmentation": numpy_to_base64_data_url((mask_v1 * 255).astype(np.uint8), format="PNG"),
                "v2_segmentation": numpy_to_base64_data_url((mask_v2 * 255).astype(np.uint8), format="PNG"),
                "v1_overlay": numpy_to_base64_data_url(overlay_v1, format="JPEG"),
                "v2_overlay": numpy_to_base64_data_url(overlay_v2, format="JPEG"),
                "difference_visualization": diff_url,
            },
            "features_v1": features_v1,
            "features_v2": features_v2,
            "difference_stats": diff_stats,
            "telemetry": {
                "recalculation_ms": round(t_total * 1000, 1)
            }
        }

    # Recalculate Single Mode (V2 or V1)
    else:
        prob_map = sess["prob_map"]
        if model_ver == "v2":
            mask = postprocess_v2(
                prob_map,
                fov,
                threshold=active_thresh,
                min_size=CONFIG_V2.get("min_component_size", 40),
                erosion=CONFIG_V2.get("fov_erosion", 5)
            )
            overlay = create_overlay_v2(orig_rgb, mask)
            features = extract_v2_features(mask, fov)
        else:
            mask = (prob_map >= active_thresh) & fov
            overlay = create_overlay_v2(orig_rgb, mask)
            features = extract_v2_features(mask, fov)

        skel_img, _ = create_skeleton_visualization(mask)

        visualizations = {
            "original": numpy_to_base64_data_url(orig_rgb, format="JPEG"),
            "heatmap": numpy_to_base64_data_url(cv2.applyColorMap((np.clip(prob_map, 0, 1)*255).astype(np.uint8), cv2.COLORMAP_TURBO), format="JPEG"),
            "segmentation": numpy_to_base64_data_url((mask * 255).astype(np.uint8), format="PNG"),
            "overlay": numpy_to_base64_data_url(overlay, format="JPEG"),
            "skeleton": numpy_to_base64_data_url(skel_img, format="PNG"),
        }

        t_total = time.time() - t_start
        return {
            "session_id": session_id,
            "threshold": active_thresh,
            "is_compare_mode": False,
            "visualizations": visualizations,
            "features": features,
            "telemetry": {
                "recalculation_ms": round(t_total * 1000, 1)
            }
        }


@app.get("/api/evaluation")
def get_evaluation_metrics():
    """
    Returns authentic training histories (V1 77 epochs & V2 41 epochs),
    performance benchmarks, and dataset distributions.
    """
    return EVALUATION_DATA


@app.post("/api/export-json")
async def export_vascular_json(
    session_id: str = Form(...),
    threshold: float = Form(None)
):
    """
    Exports actual calculated vascular features as JSON.
    """
    if session_id not in SESSION_CACHE:
        raise HTTPException(status_code=404, detail="Session expired or not found.")

    sess = SESSION_CACHE[session_id]
    model_ver = sess["model_version"]
    fov = sess["fov"]
    active_thresh = float(threshold) if threshold is not None else sess.get("threshold", 0.80)

    if model_ver == "compare":
        prob_v1 = sess["prob_v1"]
        prob_v2 = sess["prob_v2"]
        mask_v1 = postprocess_v2(prob_v1, fov, threshold=active_thresh)
        mask_v2 = postprocess_v2(prob_v2, fov, threshold=active_thresh)
        feat_v1 = extract_v2_features(mask_v1, fov)
        feat_v2 = extract_v2_features(mask_v2, fov)
        payload = {
            "session_id": session_id,
            "source_name": sess.get("source_name", "Retinal Subject"),
            "model_version": "compare",
            "threshold": active_thresh,
            "features_v1": feat_v1,
            "features_v2": feat_v2,
            "research_use_only": True,
            "disclaimer": "Academic research prototype. Not clinically validated."
        }
    else:
        prob = sess["prob_map"]
        mask = postprocess_v2(prob, fov, threshold=active_thresh) if model_ver == "v2" else ((prob >= active_thresh) & fov)
        feat = extract_v2_features(mask, fov)
        payload = {
            "session_id": session_id,
            "source_name": sess.get("source_name", "Retinal Subject"),
            "model_version": model_ver,
            "threshold": active_thresh,
            "features": feat,
            "research_use_only": True,
            "disclaimer": "Academic research prototype. Not clinically validated."
        }

    return Response(
        content=json.dumps(payload, indent=2),
        media_type="application/json",
        headers={"Content-Disposition": f'attachment; filename="vascular_analysis_{session_id[:8]}.json"'}
    )


@app.post("/api/export-csv")
async def export_vascular_csv(
    session_id: str = Form(...),
    threshold: float = Form(None)
):
    """
    Exports actual calculated vascular features as CSV.
    """
    if session_id not in SESSION_CACHE:
        raise HTTPException(status_code=404, detail="Session expired or not found.")

    sess = SESSION_CACHE[session_id]
    model_ver = sess["model_version"]
    fov = sess["fov"]
    source_name = sess.get("source_name", "Retinal Subject")
    active_thresh = float(threshold) if threshold is not None else sess.get("threshold", 0.80)

    if model_ver == "compare":
        prob_v1 = sess["prob_v1"]
        prob_v2 = sess["prob_v2"]
        mask_v1 = postprocess_v2(prob_v1, fov, threshold=active_thresh)
        mask_v2 = postprocess_v2(prob_v2, fov, threshold=active_thresh)
        f1 = extract_v2_features(mask_v1, fov)
        f2 = extract_v2_features(mask_v2, fov)
        csv_rows = [
            "Biomarker,Model V1 Value,Model V2 Value,Unit,Description",
            f"Subject / Source,{source_name},{source_name},,Identifier",
            f"Active Threshold,{active_thresh:.2f},{active_thresh:.2f},,Segmentation probability cut-off",
            f"Vessel Density,{f1.get('vessel_density')},{f2.get('vessel_density')},%,Vessel pixels / FOV pixels",
            f"Skeleton Pixels,{f1.get('skeleton_pixels')},{f2.get('skeleton_pixels')},pixels,Medial-axis skeleton length",
            f"Estimated Average Width,{f1.get('average_width_px')},{f2.get('average_width_px')},pixels,Euclidean distance transform average",
            f"Estimated Branch Clusters,{f1.get('branch_clusters')},{f2.get('branch_clusters')},clusters,Detected bifurcation nodes",
            "Disclaimer,Research Use Only,Research Use Only,,Academic research prototype - not clinically validated"
        ]
    else:
        prob = sess["prob_map"]
        mask = postprocess_v2(prob, fov, threshold=active_thresh) if model_ver == "v2" else ((prob >= active_thresh) & fov)
        f = extract_v2_features(mask, fov)
        csv_rows = [
            "Biomarker,Value,Unit,Description",
            f"Subject / Source,{source_name},,Identifier",
            f"Model Version,{model_ver.upper()},,Inference architecture",
            f"Active Threshold,{active_thresh:.2f},,Segmentation probability cut-off",
            f"Vessel Density,{f.get('vessel_density')},%,Vessel pixels / FOV pixels",
            f"Skeleton Pixels,{f.get('skeleton_pixels')},pixels,Medial-axis skeleton length",
            f"Estimated Average Width,{f.get('average_width_px')},pixels,Euclidean distance transform average",
            f"Estimated Branch Clusters,{f.get('branch_clusters')},clusters,Detected bifurcation nodes",
            "Disclaimer,Research Use Only,,Academic research prototype - not clinically validated"
        ]

    return Response(
        content="\n".join(csv_rows),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="vascular_analysis_{session_id[:8]}.csv"'}
    )


@app.post("/api/report")
async def download_pdf_report(
    session_id: str = Form(...),
    threshold: float = Form(None)
):
    """
    Generates an academic-grade PDF research analysis report.
    """
    if session_id not in SESSION_CACHE:
        raise HTTPException(status_code=404, detail="Session expired or not found.")

    sess = SESSION_CACHE[session_id]
    model_ver = sess["model_version"]
    fov = sess["fov"]
    orig_rgb = sess["orig_rgb"]
    source_name = sess.get("source_name", "Retinal Subject")
    active_thresh = float(threshold) if threshold is not None else sess.get("threshold", 0.80)

    if model_ver == "compare":
        prob = sess["prob_v2"]
        mask = postprocess_v2(prob, fov, threshold=active_thresh)
        model_title = "Attention U-Net V2 vs V1 Comparison"
    elif model_ver == "v2":
        prob = sess["prob_map"]
        mask = postprocess_v2(prob, fov, threshold=active_thresh)
        model_title = "Attention U-Net V2 (Clinical Fine-Tuned)"
    else:
        prob = sess["prob_map"]
        mask = (prob >= active_thresh) & fov
        model_title = "Attention U-Net V1 (Original Baseline)"

    f = extract_v2_features(mask, fov)
    overlay = create_overlay_v2(orig_rgb, mask)

    orig_pil = Image.fromarray(orig_rgb)
    seg_pil = Image.fromarray((mask * 255).astype(np.uint8), mode="L")
    overlay_pil = Image.fromarray(overlay)

    # Format metrics for PDF template
    v_metrics = {
        "vessel_density": f.get("vessel_density"),
        "centerline_pixels": f.get("skeleton_pixels"),
        "branching_points": f.get("branch_clusters"),
        "avg_width": f.get("average_width_px"),
        "max_width": None,
        "avg_tortuosity": None,
        "max_tortuosity": None,
        "analyzed_segments": f.get("branch_clusters"),
    }

    pdf_buffer = generate_pdf_report(
        original_img_pil=orig_pil,
        segmented_img_pil=seg_pil,
        overlay_img_pil=overlay_pil,
        vascular_metrics=v_metrics,
        threshold=active_thresh,
        patient_id=source_name,
        model_name=model_title
    )

    filename = f"RetinaVision_Report_{session_id[:8]}.pdf"
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


# Static file serving & SPA fallback
DIST_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
if os.path.exists(DIST_DIR):
    assets_dir = os.path.join(DIST_DIR, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    samples_dir = os.path.join(DIST_DIR, "samples")
    if os.path.exists(samples_dir):
        app.mount("/samples", StaticFiles(directory=samples_dir), name="static-samples")

    research_v2_dir = os.path.join(DIST_DIR, "research_data_v2")
    if os.path.exists(research_v2_dir):
        app.mount("/research_data_v2", StaticFiles(directory=research_v2_dir), name="static-research-v2")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api"):
            raise HTTPException(status_code=404, detail="API route not found")
        file_path = os.path.join(DIST_DIR, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(DIST_DIR, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
