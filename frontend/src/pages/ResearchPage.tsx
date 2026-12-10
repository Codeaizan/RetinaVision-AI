import React, { useState } from 'react';
import {
  BookOpen,
  Layers,
  Cpu,
  Database,
  ArrowRight,
  GitBranch,
  Sliders,
  CheckCircle,
  ExternalLink,
  Code2,
  Sparkles,
  HelpCircle,
  FileCode,
  ShieldAlert,
  TrendingUp,
  Activity,
  CheckCircle2,
  Info
} from 'lucide-react';

export const ResearchPage: React.FC = () => {
  const [activeArchTab, setActiveArchTab] = useState<'attention' | 'standard'>('attention');

  return (
    <div className="min-h-screen py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      {/* Paper Header & Title */}
      <div className="space-y-4 border-b border-slate-800 pb-10 text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-medical-teal/15 border border-medical-teal/30 text-medical-cyan text-xs font-semibold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5" />
          Academic Research Publication &bull; Version 2 Upgrade
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Attention U-Net Based Fine Retinal Blood Vessel Segmentation and Vascular Analysis for Glaucoma and Diabetic Retinopathy Screening Research
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-2 font-mono">
          <span>Ophthalmic AI Research Group</span>
          <span>&bull;</span>
          <span>DRIVE Benchmark + Clinical Transfer Cohort</span>
          <span>&bull;</span>
          <span>PyTorch Neural Framework</span>
        </div>
      </div>

      {/* 1. Abstract */}
      <section className="glass-panel p-8 rounded-3xl border border-medical-teal/30 space-y-4 bg-gradient-to-br from-navy-900/90 via-navy-950 to-navy-900/80 text-left">
        <span className="text-xs font-bold uppercase tracking-wider text-medical-teal">
          Executive Summary
        </span>
        <h2 className="text-xl font-bold text-white tracking-wide">Abstract</h2>
        <p className="text-sm text-slate-300 leading-relaxed font-serif">
          Automated segmentation of retinal microvasculature from color fundus photography is pivotal in ophthalmic screening for diabetic retinopathy (DR), glaucoma, and systemic arteriolar sclerosis. However, conventional convolutional architectures struggle to resolve delicate peripheral capillaries due to low optical contrast, optic disc brightness saturation, and background choroidal non-uniformities. In this research, we implement an Attention U-Net architecture featuring three cascading spatial attention gates embedded within the skip connections. Initially trained on the DRIVE dataset (512 &times; 512 rescaled images, green channel CLAHE), the Version 1 model achieved a 72.65% validation Dice coefficient. In Version 2, we introduce an advanced native-resolution patch-based inference engine (512 &times; 512 patches with stride 256 and 2D Hanning window reconstruction), combined with semi-supervised fine-tuning across a prospective clinical cohort of 28 patients (36 total source training images). Under identical native-resolution patch evaluation, the fine-tuned Version 2 model achieves a peak validation Dice score of 78.73% at epoch 31, representing a controlled improvement of +43.10 percentage points over the unadapted V1 baseline (35.63%). Extracted vascular features—including vessel density, medial skeleton length, Euclidean distance width, and topological branch clusters—provide objective telemetry for non-invasive ocular disease screening research.
        </p>
      </section>

      {/* 2. Version 2: Semi-Supervised Clinical Fine-Tuning & Patch-Based Pipeline */}
      <section className="space-y-6 text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-medical-cyan/15 border border-medical-cyan/30 text-medical-cyan text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          Version 2 Methodology
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Semi-Supervised Clinical Fine-Tuning & Patch Reconstruction
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Standard global downsampling discards fine 1-to-2 pixel capillary endpoints. Version 2 transitions from full-image downsampling to a native-resolution patch-based paradigm, coupled with semi-supervised domain adaptation:
        </p>

        {/* 5-Step Pipeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-medical-cyan font-bold">
              <span className="w-2 h-2 rounded-full bg-medical-cyan" />
              1. Transfer-Learned Weight Initialization
            </div>
            <p className="text-slate-400 leading-relaxed">
              Model parameters are initialized from the converged Version 1 Attention U-Net trained on the DRIVE benchmark (77 epochs), preserving fundamental vascular edge and branch representations.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-medical-teal font-bold">
              <span className="w-2 h-2 rounded-full bg-medical-teal" />
              2. Pseudo-Labeling with Confidence Filtering
            </div>
            <p className="text-slate-400 leading-relaxed">
              Clinical training images are annotated via high-confidence pseudo-labels. Pixels with ambiguous intermediate probabilities are masked out during loss calculation, preventing gradient corruption from unconfirmed vascular edges.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              3. Balanced Patch Extraction (512×512, Stride 256)
            </div>
            <p className="text-slate-400 leading-relaxed">
              Retinal photographs are sliced into native 512×512 patches with a 50% overlap (stride 256). Balanced sampling alternates between DRIVE ground-truth patches and clinical pseudo-labeled patches.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-indigo-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
              4. Masked BCE + Soft Dice Loss Function
            </div>
            <p className="text-slate-400 leading-relaxed">
              Trained under a compound loss: <code className="text-medical-cyan">L = L_BCE(masked) + L_Dice(masked)</code>. Masking ensures gradients backpropagate strictly through certain pixels and inner retinal FOV.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-2 md:col-span-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              5. 2D Hanning Weighted Overlapping Patch Reconstruction
            </div>
            <p className="text-slate-400 leading-relaxed">
              During inference, predicted probability patches are blended into the canvas using a two-dimensional Hanning window. Edge boundary artifacts are suppressed by tapering window weights to zero near patch borders, ensuring continuous vessel tracks across stitching boundaries.
            </p>
          </div>
        </div>

        {/* Dataset Breakdown Card */}
        <div className="p-6 rounded-2xl glass-panel border border-slate-800 bg-slate-900/60 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-medical-teal" />
            Dataset Composition & Partitioning (DRIVE + Clinical Cohort)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Clinical Cohort</span>
              <span className="text-white font-bold text-lg">28 Patients</span>
              <span className="text-[10px] text-slate-500 block">1 eye / patient</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Clinical Split</span>
              <span className="text-medical-cyan font-bold text-lg">20 / 4 / 4</span>
              <span className="text-[10px] text-slate-500 block">Train / Val / Test</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">DRIVE Benchmark</span>
              <span className="text-emerald-400 font-bold text-lg">16 / 4</span>
              <span className="text-[10px] text-slate-500 block">Train / Val</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Total Source Train</span>
              <span className="text-teal-300 font-bold text-lg">36 Images</span>
              <span className="text-[10px] text-slate-500 block">Combined Train</span>
            </div>
          </div>
        </div>

        {/* Clinical Pseudo-Label Notice */}
        <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-amber-300 font-bold">Clinical Pseudo-Label Notice & Methodological Integrity</h4>
            <p className="leading-relaxed text-amber-200/80">
              Clinical pseudo-labels utilized during semi-supervised transfer learning were automatically generated using confidence filtering from our baseline model, rather than independent manual annotations by certified clinical ophthalmologists. Validation metrics reflect held-out DRIVE validation cases with certified expert ground truth, not clinical diagnostic sensitivity.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Problem Statement & Clinical Motivation */}
      <section className="space-y-4 text-left">
        <span className="text-xs font-bold uppercase tracking-wider text-medical-cyan">
          Clinical Background
        </span>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          Problem Statement & Existing Challenges
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              Microvascular Resolution Bottlenecks
            </h3>
            <p>
              Retinal vessels range from major arcade trunks (8&ndash;15 pixels wide) down to minute terminal capillaries (1&ndash;2 pixels wide). In standard U-Net architectures, repeated downsampling in max-pooling layers discards high-frequency spatial gradients, leading to disconnected vessel segments and false negatives in fine capillary beds.
            </p>
          </div>

          <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Retinal Optical Artifacts
            </h3>
            <p>
              Non-uniform illumination across the spherical retina, central light reflex along arterial trunks, and false-positive boundaries around the brightly saturated optic disc and crescent choroidal pigmentation produce significant noise in standard convolutional segmentations.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Dedicated Interactive Comparison: Standard U-Net vs Attention U-Net */}
      <section className="space-y-6 text-left">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-medical-teal">
              Comparative Architecture Analysis
            </span>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Standard U-Net vs. Attention U-Net
            </h2>
          </div>

          {/* Toggle Tab */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              onClick={() => setActiveArchTab('attention')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeArchTab === 'attention'
                  ? 'bg-medical-teal text-navy-950 shadow-glow-teal font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Attention U-Net (Ours)
            </button>
            <button
              onClick={() => setActiveArchTab('standard')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeArchTab === 'standard'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Standard Baseline U-Net
            </button>
          </div>
        </div>

        {activeArchTab === 'attention' ? (
          <div className="p-8 rounded-3xl glass-panel border border-medical-cyan/40 bg-navy-900/60 space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <span className="text-sm font-bold text-medical-cyan">Attention U-Net (Gated Skip Connections)</span>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-medical-teal/20 text-medical-cyan border border-medical-teal/40">
                Active Architecture
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              In Attention U-Net, Attention Gates (AGs) are inserted before each skip connection. The deeper, coarser gating signal <strong className="text-white font-mono">g</strong> disambiguates the spatial activations <strong className="text-white font-mono">x</strong> coming from the encoder. Irrelevant activations (optic cup margins, retinal background noise) are actively attenuated with coefficients <strong className="text-white font-mono">&alpha; &rarr; 0</strong>, while fine vessel branches are amplified (<strong className="text-white font-mono">&alpha; &rarr; 1</strong>).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[11px] font-bold text-medical-teal block mb-1">Attention Gate 1</span>
                <span className="text-xs text-white font-mono">Gate: 32 &bull; Skip: 32 &bull; Inter: 16</span>
                <p className="text-[11px] text-slate-400 mt-1">Refines fine 1-pixel capillary extremities and junction boundaries.</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[11px] font-bold text-medical-cyan block mb-1">Attention Gate 2</span>
                <span className="text-xs text-white font-mono">Gate: 64 &bull; Skip: 64 &bull; Inter: 32</span>
                <p className="text-[11px] text-slate-400 mt-1">Isolates secondary arteriolar and venular branches against macular noise.</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[11px] font-bold text-emerald-400 block mb-1">Attention Gate 3</span>
                <span className="text-xs text-white font-mono">Gate: 128 &bull; Skip: 128 &bull; Inter: 64</span>
                <p className="text-[11px] text-slate-400 mt-1">Focuses semantic context on major temporal and nasal vascular arcades.</p>
              </div>
            </div>

            {/* Mathematical Formulation */}
            <div className="p-4 rounded-xl bg-navy-950 border border-slate-800 font-mono text-xs text-slate-300 space-y-2">
              <div className="text-medical-teal font-semibold">Mathematical Gate Formulation:</div>
              <div className="text-slate-200">
                &alpha; = &sigma;( &psi;<sup>T</sup> &bull; ReLU( W<sub>g</sub><sup>T</sup>g<sub>i</sub> + W<sub>x</sub><sup>T</sup>x<sub>i</sub><sup>l</sup> + b<sub>g</sub> ) + b<sub>&psi;</sub> )
              </div>
              <div className="text-slate-400 text-[11px]">
                Where W<sub>g</sub> and W<sub>x</sub> are 1&times;1 convolutions mapping channels to intermediate dimension, &sigma; is Sigmoid, and &alpha; scales the skip tensor x&#770;<sub>i</sub><sup>l</sup> = x<sub>i</sub><sup>l</sup> &bull; &alpha;<sub>i</sub>.
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 rounded-3xl glass-panel border border-slate-700 bg-navy-900/40 space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <span className="text-sm font-bold text-slate-300">Standard U-Net (Ronneberger et al., 2015)</span>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800 text-slate-400 border border-slate-700">
                Traditional Baseline
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Standard U-Net uses unweighted concatenation across skip connections: <strong className="text-white font-mono">d<sub>l</sub> = [d<sub>l</sub>, e<sub>l</sub>]</strong>. Because all spatial pixels from the early encoder layers are preserved without suppression, non-retinal background textures, illumination halos, and optic disc reflections propagate directly into the decoder, yielding higher false positive rates in non-vascular parenchyma.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[11px] font-bold text-slate-300 block mb-1">Unfiltered Concatenation</span>
                <p className="text-[11px] text-slate-400 mt-1">Carries redundant background clutter, leading to fuzzy vessel margins.</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[11px] font-bold text-slate-300 block mb-1">Capillary Discontinuity</span>
                <p className="text-[11px] text-slate-400 mt-1">Frequently fragments terminal vessels that have low contrast against background fundus.</p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 5. Vascular Biomarker Algorithms */}
      <section className="space-y-6 text-left">
        <span className="text-xs font-bold uppercase tracking-wider text-medical-teal">
          Biomarker Extraction Methodology
        </span>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          Morphological Algorithms & Telemetry Extraction
        </h2>

        <div className="space-y-4 text-xs text-slate-300">
          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="text-medical-cyan font-mono">01.</span>
              Medial Axis Skeletonization & Centerline Length
            </h4>
            <p className="text-slate-400 leading-relaxed">
              Implemented using Zhang-Suen morphological thinning via <code className="text-medical-teal">skimage.morphology.skeletonize</code>. Reduces segmented vessel trees to a topologically 1-pixel wide centerline. The sum of skeleton pixels provides a direct estimate of total retinal vessel length.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="text-medical-cyan font-mono">02.</span>
              Branching Point & Cluster Detection
            </h4>
            <p className="text-slate-400 leading-relaxed">
              A 3&times;3 convolution kernel with central zero weight counts 8-connected neighbors along the skeleton. Pixels with &ge; 3 neighbors represent vascular bifurcations. Connected junction pixels are grouped using <code className="text-medical-teal">scipy.ndimage.label</code> into discrete branch clusters to prevent overcounting thick junctions.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="text-medical-cyan font-mono">03.</span>
              Euclidean Distance Transform Caliber (Width) Estimation
            </h4>
            <p className="text-slate-400 leading-relaxed">
              Calculated using <code className="text-medical-teal">scipy.ndimage.distance_transform_edt</code> on the binary mask. The vessel caliber at any centerline coordinate is estimated from the distance transform along skeleton pixels, yielding calibrated average vessel width.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="text-medical-cyan font-mono">04.</span>
              Vessel Density Computation within Functional Field of View
            </h4>
            <p className="text-slate-400 leading-relaxed">
              Calculates the ratio of segmented vessel foreground pixels strictly to the detected inner retinal Field of View (FOV) area: <code className="text-medical-cyan">Density (%) = (Vessel Pixels / FOV Pixels) &times; 100</code>, invariant to camera framing and border black bars.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Academic References */}
      <section className="space-y-4 border-t border-slate-800 pt-10 text-left">
        <h2 className="text-lg font-bold text-white tracking-wide">Academic References</h2>
        <ul className="space-y-3 text-xs text-slate-400">
          <li className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            [1] <strong>Oktay, O., Schlemper, J., Folgoc, L. L., et al. (2018).</strong> Attention U-Net: Learning Where to Look for the Pancreas. <em>arXiv preprint arXiv:1804.03999</em>.
          </li>
          <li className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            [2] <strong>Ronneberger, O., Fischer, P., & Brox, T. (2015).</strong> U-Net: Convolutional Networks for Biomedical Image Segmentation. <em>Medical Image Computing and Computer-Assisted Intervention (MICCAI)</em>, LNCS 9351, pp. 234–241.
          </li>
          <li className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            [3] <strong>Staal, J., Abràmoff, M. D., Niemeijer, M., Viergever, M. A., & van Ginneken, B. (2004).</strong> Ridge-based vessel segmentation in color images of the retina. <em>IEEE Transactions on Medical Imaging</em>, 23(4), 501-509.
          </li>
        </ul>
      </section>
    </div>
  );
};
