# RetinaVision AI 🔬👁️ (Version 2.0)

**Attention U-Net Based Fine Retinal Blood Vessel Segmentation and Vascular Analysis for Glaucoma and Diabetic Retinopathy Screening Research**

[![PyTorch](https://img.shields.io/badge/PyTorch-2.14-EE4C2C?style=flat-square&logo=pytorch)](https://pytorch.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-Academic%20Research%20Only-blue?style=flat-square)]()

---

## 🌟 Overview

**RetinaVision AI** is a state-of-the-art medical imaging research platform integrating an **Attention U-Net** deep neural network with automated morphological biomarker extraction algorithms. Designed specifically for ophthalmic screening research, the platform segments delicate retinal microvasculature from digital color fundus photography and extracts objective vascular metrics to support investigational research on **diabetic retinopathy (DR)** and **glaucoma**.

### What's New in Version 2.0:
1. **Clinical Fine-Tuned Model (V2):** Fine-tuned using transfer learning on a prospective clinical transfer cohort of 28 patients (36 total source training images including DRIVE).
2. **Native-Resolution Patch Inference Engine:** 16-stage pipeline utilizing 512×512 overlapping patches with stride 256 and **2D Hanning window reconstruction**, preserving the native spatial resolution of fine 1–2 pixel capillary endpoints.
3. **Controlled Gain: +43.10% Validation Dice:** Under an identical patch-based evaluation protocol on held-out DRIVE validation cases, V2 achieves **78.73% Dice** (peak epoch 31), outperforming the V1 patch baseline of **35.63%**.
4. **Interactive Segmentation Threshold:** Real-time probability threshold slider ($\tau \in [0.30, 0.95]$, default $\tau = 0.80$ for V2, $\tau = 0.50$ for V1) with cached probability maps for instant recalculation.
5. **Model Selector & Controlled Comparison Mode:** Side-by-side comparative inference running both models under identical patch reconstruction, featuring a pixel-level difference visualization (White: Both agree, Green: V2 exclusive, Red: V1 exclusive).
6. **Multi-Format Telemetry Export:** Instant exports of vascular telemetry in CSV, JSON, and vector PDF formats.

---

## 🧠 Neural Network & Model Specifications

### Attention U-Net Architecture
The core network utilizes an **Attention U-Net** featuring three cascading spatial attention gates embedded within skip connections:
- **Base Architecture:** Contracting encoder (32 → 64 → 128 → 256 ch), expansive decoder (128 → 64 → 32 ch), and 3 Attention Gates.
- **Parameters:** 2,043,697 trainable weights.
- **Attention Gate 1:** Intermediate dimension 16, skips fine capillary extremities.
- **Attention Gate 2:** Intermediate dimension 32, isolates secondary arteriolar/venular branches.
- **Attention Gate 3:** Intermediate dimension 64, focuses semantic context on temporal and nasal vascular arcades.

```
                    Input [1, 512, 512]
                            │
               ┌────────────▼────────────┐
               │    Encoder 1 (32 ch)    │───────────┐
               └────────────┬────────────┘           │
                            ▼ MaxPool                │ Attention Gate 1
               ┌─────────────────────────┐           │ (Skip 32, Gate 32)
               │    Encoder 2 (64 ch)    │─────┐     │
               └────────────┬────────────┘     │     │
                            ▼ MaxPool          │     │ Attention Gate 2
               ┌─────────────────────────┐     │     │ (Skip 64, Gate 64)
               │    Encoder 3 (128 ch)   │──┐  │     │
               └────────────┬────────────┘  │  │     │
                            ▼ MaxPool       │  │     │ Attention Gate 3
               ┌─────────────────────────┐  │  │     │ (Skip 128, Gate 128)
               │   Bottleneck (256 ch)   │  │  │     │
               └────────────┬────────────┘  │  │     │
                            ▼ UpConv        │  │     │
               ┌─────────────────────────┐  │  │     │
               │    Decoder 3 (128 ch)   │◄─┘  │     │
               └────────────┬────────────┘     │     │
                            ▼ UpConv           │     │
               ┌─────────────────────────┐     │     │
               │    Decoder 2 (64 ch)    │◄────┘     │
               └────────────┬────────────┘           │
                            ▼ UpConv                 │
               ┌─────────────────────────┐           │
               │    Decoder 1 (32 ch)    │◄──────────┘
               └────────────┬────────────┘
                            │ 1x1 Conv + Sigmoid
                            ▼
              Vessel Probability Map [1, 512, 512]
```

### Model Versions Breakdown

| Specification | Version 1 (Baseline) | Version 2 (Clinical Fine-Tuned) |
|---|---|---|
| **Checkpoint** | `best_attention_unet.pth` | `best_attention_unet_v2.pth` |
| **Training Dataset** | DRIVE (16 train, 4 val) | DRIVE (16) + Clinical Cohort (20 train, 4 val, 4 test) = 36 Total |
| **Epochs Completed** | 77 Epochs | 41 Fine-Tuning Epochs (Peak Epoch 31) |
| **Inference Protocol** | Full-frame $512 \times 512$ resizing | Native-resolution $512 \times 512$ patches (stride 256, Hanning blend) |
| **Default Threshold** | $\tau = 0.50$ | $\tau = 0.80$ |
| **Full-Image Val Dice** | **72.65%** | N/A (Trained for Native Patches) |
| **Patch-Based Val Dice**| **35.63%** | **78.73%** (+43.10% Controlled Gain) |
| **Post-Processing** | Morphological cleanup | FOV Erosion (5px) + Small Object Removal ($\ge 40$ px) |

> [!NOTE]
> **Controlled Comparison Protocol:** The original full-image V1 score (72.65%) and patch-based V2 score (78.73%) reflect different evaluation pipelines. Under the exact identical patch-based validation protocol, V2 improves by **43.10 percentage points** over V1 (78.73% vs 35.63%).

---

## 🔬 The 16-Stage V2 Inference Pipeline

1. **Retinal Image Upload:** Accepts JPEG, PNG, or TIFF fundus photographs.
2. **RGB Conversion:** Normalizes image channels to standard RGB color space.
3. **Automated FOV Detection:** Identifies the illuminated circular retina boundary to exclude external camera artifacts.
4. **Green Channel Extraction:** Isolates the green wavelength (~540 nm) where hemoglobin exhibits maximum optical absorption.
5. **Advanced Illumination Correction:** Flattens spherical retinal shading using large-kernel Gaussian background subtraction ($\sigma = \min(H, W) / 25$).
6. **Percentile Intensity Normalization:** Scales pixel intensities robustly between 1st and 99th percentiles within the FOV.
7. **Adaptive CLAHE:** Contrast-Limited Adaptive Histogram Equalization with clip limit 2.0 over an 8×8 tile grid.
8. **Native-Resolution Patch Extraction:** Slices the full-resolution image into $512 \times 512$ patches with stride 256 (50% overlap).
9. **Attention U-Net Forward Pass:** High-contrast patch tensors traverse the neural network with GPU/CPU auto-selection.
10. **2D Hanning Patch Reconstruction:** Blends predicted patch probabilities using a 2D Hanning window, eliminating grid seam artifacts.
11. **Continuous Probability Heatmap:** Generates smooth, full-resolution vessel probability maps.
12. **Interactive Threshold Segmentation:** Classifies foreground vessels using decision threshold $\tau$ (default 0.80 for V2).
13. **Retinal Boundary Noise Suppression:** Suppresses border false positives using a 5-pixel morphological FOV erosion.
14. **Small Connected-Component Removal:** Eliminates isolated noise specks smaller than 40 connected pixels.
15. **High-Contrast Green Overlay Synthesis:** Blends segmented vessels onto the fundus photograph in high-visibility medical teal.
16. **Vascular Feature Extraction:** Extracts objective metrics: Vessel Density (%), Skeleton Pixel Count, Estimated Average Vessel Width (px) via Euclidean distance transform, and Estimated Branch Clusters.

---

## 📊 Extracted Vascular Features

- **Vessel Density (%):** Total vessel foreground pixels divided by the valid retinal Field of View (FOV) area.
- **Skeleton Pixel Count (px):** Topological length of the vessel tree computed via Zhang-Suen medial-axis thinning.
- **Estimated Average Width (px):** Mean vessel caliber measured along the centerline using Euclidean distance transform (`scipy.ndimage.distance_transform_edt`).
- **Estimated Branch Clusters:** Count of discrete arteriolar-venular bifurcation nodes identified via 8-connectivity neighborhood convolution and labeled clustering.

---

## 💻 Tech Stack

### Backend
- **Python 3.12**
- **PyTorch 2.14** (Attention U-Net neural inference)
- **FastAPI & Uvicorn** (Asynchronous REST API)
- **OpenCV & Pillow** (CLAHE enhancement, illumination correction, Hanning patch reconstruction)
- **Scikit-Image & SciPy** (Medial-axis skeletonization, Euclidean distance transform, branch label clustering)
- **ReportLab** (Publication-quality PDF dossier generation)

### Frontend
- **React 18 & Vite**
- **TypeScript 5.0**
- **Tailwind CSS 3.4** (Dark navy `#07111F` & medical cyan `#22D3EE` glassmorphic theme)
- **Framer Motion** (Smooth transitions & animations)
- **Recharts** (Interactive loss curves, Dice comparisons, and biomarker charts)
- **Lucide React** (Medical and analytical iconography)

---

## 🚀 Getting Started

### Prerequisites
- **Python 3.10+** (Python 3.12 recommended)
- **Node.js 18+** & **npm**

Clinical and benchmark image datasets and patient-level evaluation data are not included in this public repository. Use only data you are authorized to process, and keep it outside version control.

### 1. Installation

```bash
# Clone or navigate to the repository root
cd E:\Projects\CSE471

# Install backend dependencies
pip install -r backend/requirements_v2.txt

# Install frontend dependencies
npm --prefix frontend install
```

### 2. Running the Application

You can run the full-stack system in either development mode or production mode:

#### Option A: Development Mode (Vite Hot-Reload + FastAPI)
```bash
# Terminal 1: Start Backend API (Port 8000)
python backend/main.py

# Terminal 2: Start Frontend Development Server (Port 5173)
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

#### Option B: Unified Production Server (Single Port 8000)
```bash
# Build the frontend assets
npm run build

# Start the unified FastAPI server (serves API and compiled UI)
python backend/main.py
```
Open [http://localhost:8000](http://localhost:8000) in your browser.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Backend status, device (CPU/CUDA), and loaded model checkpoints |
| `GET` | `/api/model-info` | Available model architectures, default parameters, and configs |
| `GET` | `/api/samples` | Clinical and benchmark sample fundus images |
| `GET` | `/api/evaluation` | Empirical training histories (V1 77 epochs, V2 41 epochs), clinical tests, and comparisons |
| `POST` | `/api/analyze` | Executes V2, V1, or Compare inference on uploaded fundus photograph |
| `POST` | `/api/recalculate` | Instant threshold postprocessing using cached probability maps |
| `POST` | `/api/export-json` | Exports computed vascular telemetry as JSON |
| `POST` | `/api/export-csv` | Exports computed vascular telemetry as CSV |
| `POST` | `/api/report` | Generates a publication-grade PDF research dossier |

---

## ⚠️ Academic Research Disclaimer

> **IMPORTANT:**
> RetinaVision AI is an experimental retinal vessel segmentation and vascular analysis research prototype. It is not a clinically validated diagnostic tool and must not be used as a substitute for professional medical assessment. Clinical pseudo-labels used in semi-supervised transfer learning are not independent expert annotations.
