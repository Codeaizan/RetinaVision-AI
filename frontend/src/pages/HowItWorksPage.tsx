import React from 'react';
import {
  Upload,
  Layers,
  Sparkles,
  Binary,
  Cpu,
  MapPin,
  Sliders,
  GitBranch,
  Compass,
  FileText,
  ArrowDown,
  ArrowRight,
  Sun,
  Grid,
  CheckCircle2,
  Filter
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const HowItWorksPage: React.FC = () => {
  const stepsV2 = [
    {
      step: '01',
      title: 'Fundus Image Upload & RGB Conversion',
      icon: <Upload className="w-5 h-5 text-medical-cyan" />,
      desc: 'High-resolution color fundus photographs are received in JPG, PNG, or TIFF formats. The image is converted to standard 3-channel RGB color space with spatial dimensions preserved.',
      technical: 'cv2.cvtColor(img, cv2.COLOR_BGR2RGB)',
      visualBadge: 'RGB Input'
    },
    {
      step: '02',
      title: 'Retinal Field of View (FOV) Detection',
      icon: <MapPin className="w-5 h-5 text-emerald-400" />,
      desc: 'Automatic thresholding detects the illuminated spherical retina boundary and isolates it from external camera framing and sensor black bars.',
      technical: 'Morphological closing on grayscale intensity > threshold',
      visualBadge: 'Automated FOV'
    },
    {
      step: '03',
      title: 'Green Channel Extraction',
      icon: <Layers className="w-5 h-5 text-medical-teal" />,
      desc: 'Retinal blood contains hemoglobin, which absorbs green wavelengths (~540 nm) strongly while red wavelengths penetrate deep into the choroid. Green channel provides peak optical contrast.',
      technical: 'green_channel = rgb_img[:, :, 1]',
      visualBadge: 'Peak Optical Contrast'
    },
    {
      step: '04',
      title: 'Advanced Illumination Correction',
      icon: <Sun className="w-5 h-5 text-amber-400" />,
      desc: 'Large-scale illumination gradients across the spherical retina are estimated using a large Gaussian kernel (sigma = min(H, W) / 25) and subtracted to flatten background shading.',
      technical: 'bg = cv2.GaussianBlur(green, (0, 0), sigma); corrected = green - bg',
      visualBadge: 'Illumination Flattening'
    },
    {
      step: '05',
      title: 'Percentile-Based Intensity Normalization',
      icon: <Sliders className="w-5 h-5 text-sky-400" />,
      desc: 'Robust min-max scaling between the 1st and 99th percentiles of pixels inside the FOV eliminates extreme outlier glares while standardizing dynamic range to [0.0, 1.0].',
      technical: 'np.clip((img - p1) / (p99 - p1 + 1e-6), 0.0, 1.0)',
      visualBadge: 'Robust 1%-99% Scaling'
    },
    {
      step: '06',
      title: 'CLAHE Local Contrast Enhancement',
      icon: <Sparkles className="w-5 h-5 text-teal-400" />,
      desc: 'Contrast-Limited Adaptive Histogram Equalization is applied over an 8×8 tile grid with a clip limit of 2.0 to reveal subtle capillary beds in underexposed peripheral zones.',
      technical: 'cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))',
      visualBadge: 'Adaptive CLAHE'
    },
    {
      step: '07',
      title: 'Native-Resolution Patch Extraction',
      icon: <Grid className="w-5 h-5 text-indigo-400" />,
      desc: 'Rather than downsampling the entire image and losing 1-pixel capillaries, the full-resolution retina is sliced into 512×512 patches with a 50% overlap (stride 256).',
      technical: 'Overlapping patch generator with spatial coordinate tracking',
      visualBadge: '512×512 Native Patches'
    },
    {
      step: '08',
      title: 'Attention U-Net Forward Inference',
      icon: <Cpu className="w-5 h-5 text-medical-cyan" />,
      desc: 'Each patch traverses our clinical fine-tuned Attention U-Net. Spatial attention gates filter high-resolution skip connections, suppressing non-vascular tissue.',
      technical: 'PyTorch model(patch_tensor) with GPU / CPU auto-selection',
      visualBadge: 'Spatial Gating'
    },
    {
      step: '09',
      title: '2D Hanning Weighted Patch Reconstruction',
      icon: <Layers className="w-5 h-5 text-emerald-400" />,
      desc: 'Overlapping predicted patches are accumulated onto a full-sized canvas weighted by a 2D Hanning window. Border weights taper to zero, eliminating tile seam artifacts.',
      technical: 'canvas += patch_prob * hanning_window; weight_canvas += hanning_window',
      visualBadge: 'Seamless Blending'
    },
    {
      step: '10',
      title: 'Interactive Decision Thresholding',
      icon: <Sliders className="w-5 h-5 text-medical-teal" />,
      desc: 'A calibrated decision threshold (default τ = 0.80 for V2, τ = 0.50 for V1) segments probability maps into crisp binary vessel masks. Users can adjust τ between 0.30 and 0.95.',
      technical: 'binary_mask = (prob_map >= threshold).astype(np.uint8)',
      visualBadge: 'Threshold τ = 0.80'
    },
    {
      step: '11',
      title: 'Retinal Boundary Noise Suppression',
      icon: <Filter className="w-5 h-5 text-pink-400" />,
      desc: 'The outer edge of the fundus circle often produces high-contrast false positives. An eroded FOV mask (5-pixel morphological erosion) eliminates border ring artifacts.',
      technical: 'binary_mask = binary_mask & cv2.erode(fov_mask, kernel(5, 5))',
      visualBadge: 'FOV Edge Erosion'
    },
    {
      step: '12',
      title: 'Small Connected-Component Removal',
      icon: <CheckCircle2 className="w-5 h-5 text-amber-400" />,
      desc: 'Isolated noise clusters smaller than 40 connected pixels are filtered out, preserving genuine contiguous vascular networks while purifying background parenchyma.',
      technical: 'skimage.morphology.remove_small_objects(mask, min_size=40)',
      visualBadge: 'Noise Filtration ≥40px'
    },
    {
      step: '13',
      title: 'High-Contrast Vessel Overlay Synthesis',
      icon: <Layers className="w-5 h-5 text-sky-400" />,
      desc: 'The cleaned binary segmentation is overlaid onto the original fundus photograph in high-visibility medical teal/green with alpha blending for clinical review.',
      technical: 'alpha_blend(original_fundus, vessel_mask, color=[0, 255, 128], alpha=0.55)',
      visualBadge: 'Overlay Inspection'
    },
    {
      step: '14',
      title: 'Medial-Axis Centerline Skeletonization',
      icon: <GitBranch className="w-5 h-5 text-indigo-400" />,
      desc: 'Zhang-Suen topological thinning erodes binary vessels down to a continuous 1-pixel wide centerline tree, quantifying total functional vessel length.',
      technical: 'skimage.morphology.skeletonize(clean_mask)',
      visualBadge: '1-Pixel Skeleton'
    },
    {
      step: '15',
      title: 'Vascular Feature Extraction',
      icon: <Compass className="w-5 h-5 text-teal-300" />,
      desc: 'Extracts objective morphometrics: Vessel Density (%), Skeleton Pixel Count, Estimated Average Vessel Width (px) via Euclidean distance transform, and Estimated Branch Clusters.',
      technical: 'scipy.ndimage distance transform & 8-connected label clustering',
      visualBadge: 'Objective Metrics'
    },
    {
      step: '16',
      title: 'Interactive Dossier & Multi-Format Export',
      icon: <FileText className="w-5 h-5 text-emerald-400" />,
      desc: 'The extracted telemetry, visual comparison sliders, and difference maps are compiled into the interactive dashboard with instant CSV, JSON, and PDF document exports.',
      technical: 'Full-stack FastAPI + React pipeline with vector PDF export',
      visualBadge: 'Export Telemetry'
    }
  ];

  return (
    <div className="min-h-screen py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      {/* Header */}
      <div className="space-y-4 border-b border-slate-800 pb-10 text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-medical-teal/15 border border-medical-teal/30 text-medical-cyan text-xs font-semibold uppercase tracking-wider">
          <Layers className="w-3.5 h-3.5" />
          Technical Architecture &bull; Version 2 Pipeline
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
          The 16-Stage Retinal Vascular Pipeline
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          RetinaVision AI Version 2 processes fundus photographs through a native-resolution, patch-based inference and spatial attention architecture. Slicing images into 512×512 overlapping tiles prevents downsampling blur and enables precise micro-capillary segmentation.
        </p>
      </div>

      {/* 16-Stage Step-by-Step Flow */}
      <div className="space-y-6 relative before:absolute before:inset-0 before:left-8 before:w-0.5 before:bg-slate-800 before:hidden md:before:block">
        {stepsV2.map((item, idx) => (
          <div
            key={item.step}
            className="relative flex flex-col md:flex-row items-start gap-6 p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800/80 hover:border-medical-teal/40 transition-all text-left group"
          >
            {/* Step Number Badge */}
            <div className="flex-shrink-0 flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-900 border border-slate-700/80 group-hover:border-medical-cyan transition-colors shadow-lg z-10">
              <span className="text-sm font-extrabold font-mono text-medical-cyan">
                {item.step}
              </span>
            </div>

            {/* Content */}
            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                    {item.icon}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-medical-cyan transition-colors">
                    {item.title}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-[10px] font-mono font-semibold text-medical-teal">
                  {item.visualBadge}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {item.desc}
              </p>

              {/* Technical Implementation Code Block */}
              <div className="p-3 rounded-xl bg-navy-950/80 border border-slate-800/80 font-mono text-[11px] text-slate-400">
                <span className="text-medical-cyan font-semibold">Implementation: </span>
                <code>{item.technical}</code>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CTA Box */}
      <div className="p-8 sm:p-12 rounded-3xl glass-panel border border-medical-teal/30 bg-gradient-to-br from-navy-900/80 via-navy-950 to-navy-900/90 text-center space-y-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Experience the Pipeline in Action
        </h2>
        <p className="text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
          Upload any color fundus photograph or select from clinical benchmark cases to inspect preprocessed tiles, probability heatmaps, interactive thresholds, and vessel skeletons.
        </p>
        <Link
          to="/analyze"
          className="inline-flex items-center px-7 py-3.5 rounded-xl text-sm font-semibold text-navy-950 bg-gradient-to-r from-medical-teal to-medical-cyan hover:from-medical-cyan hover:to-medical-teal shadow-glow-cyan transition-all"
        >
          Launch Analysis Workspace
          <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </div>
    </div>
  );
};
