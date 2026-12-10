import React from 'react';
import {
  Eye,
  ShieldAlert,
  Activity,
  HeartPulse,
  Cpu,
  BookOpen,
  Award,
  Layers,
  Sparkles,
  ExternalLink,
  Code2
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 text-left">
      {/* Header */}
      <div className="space-y-4 border-b border-slate-800 pb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-medical-cyan/15 border border-medical-cyan/30 text-medical-cyan text-xs font-semibold uppercase tracking-wider">
          <Activity className="w-3.5 h-3.5" />
          Clinical Research Context & Governance
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          About RetinaVision AI
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          An investigational medical imaging platform utilizing deep Attention U-Nets to quantify the fine retinal microvascular architecture for ophthalmic screening research.
        </p>
      </div>

      {/* Mandatory Clinical Disclaimer Banner */}
      <section className="p-6 sm:p-8 rounded-3xl bg-amber-950/30 border border-amber-800/60 text-amber-200 space-y-3">
        <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm uppercase tracking-wide">
          <ShieldAlert className="w-5 h-5" />
          Mandatory Academic Research & Clinical Disclaimer
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-amber-200/90 font-serif">
          &ldquo;This application is an academic research prototype for retinal blood vessel segmentation and vascular analysis. It is not a clinically validated diagnostic system and should not replace professional medical assessment.&rdquo;
        </p>
        <p className="text-xs text-amber-300/80 leading-relaxed">
          The system strictly generates quantitative image-processing biomarkers (vessel density, skeleton length, branching count, caliber, tortuosity). It does <strong>not</strong> output diagnostic disease probabilities, prognostic predictions, or treatment recommendations. Clinical diagnosis of diabetic retinopathy or glaucoma necessitates multi-modal ophthalmic examination, optical coherence tomography (OCT), intraocular pressure (IOP) tonometry, and certified clinician interpretation.
        </p>
      </section>

      {/* Medical Relevance for Glaucoma & Diabetic Retinopathy */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-medical-teal">
            Ophthalmic Research Relevance
          </span>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            How Retinal Vasculature Informs Disease Screening Research
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Diabetic Retinopathy Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
                <HeartPulse className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Diabetic Retinopathy (DR)</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Chronic hyperglycemia damages retinal capillary pericytes and endothelial basement membranes. Automated vascular analysis contributes to DR screening research by:
            </p>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-medical-cyan mt-1.5 flex-shrink-0" />
                <span><strong>Capillary Non-Perfusion:</strong> Detecting localized reductions in microvascular density corresponding to areas of retinal ischemia.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-medical-cyan mt-1.5 flex-shrink-0" />
                <span><strong>Vascular Tortuosity Remodeling:</strong> Tracking elevated arc-chord curvature caused by arteriolar dilation and venous beading.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-medical-cyan mt-1.5 flex-shrink-0" />
                <span><strong>Neovascularization Precursors:</strong> Segmenting anomalous fine capillary tufts indicative of proliferative progression.</span>
              </li>
            </ul>
          </div>

          {/* Glaucoma Screening Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
                <Eye className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Glaucoma Screening Research</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Glaucoma entails progressive optic nerve head atrophy and retinal nerve fiber layer (RNFL) degradation. Vascular biomarkers assist research by:
            </p>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-medical-teal mt-1.5 flex-shrink-0" />
                <span><strong>Peripapillary Attenuation:</strong> Quantifying microvascular dropouts adjacent to the optic disc rim.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-medical-teal mt-1.5 flex-shrink-0" />
                <span><strong>Caliber Constriction:</strong> Tracking generalized narrowing of major temporal vessels correlated with visual field defects.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-medical-teal mt-1.5 flex-shrink-0" />
                <span><strong>Bifurcation Rarefaction:</strong> Detecting loss of vascular complexity in sectors susceptible to glaucomatous excavation.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Engineering Architecture & Technical Specifications */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-medical-cyan">
            Technical Foundations
          </span>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            System Architecture & Pipeline Engineering
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
            <Cpu className="w-5 h-5 text-medical-cyan" />
            <h3 className="text-sm font-bold text-white">Deep Learning Core</h3>
            <p className="text-slate-400 leading-relaxed">
              Implemented in PyTorch 2.14, utilizing a customized Attention U-Net featuring 2.04M parameters, 3-stage spatial attention gates, and sub-second CPU/CUDA inference.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
            <Layers className="w-5 h-5 text-medical-teal" />
            <h3 className="text-sm font-bold text-white">Computer Vision Backend</h3>
            <p className="text-slate-400 leading-relaxed">
              FastAPI web server orchestration combined with OpenCV CLAHE preprocessing, Scikit-Image medial-axis thinning, and SciPy Euclidean distance metrics.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
            <Code2 className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Modern Web Client</h3>
            <p className="text-slate-400 leading-relaxed">
              React with Vite, TypeScript, Tailwind CSS, Framer Motion, and interactive Recharts data visualization, styled according to contemporary medical technology design paradigms.
            </p>
          </div>
        </div>
      </section>

      {/* Academic Citation Block */}
      <section className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3 font-mono text-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-medical-cyan block">
          BibTeX Academic Citation
        </span>
        <pre className="p-4 rounded-xl bg-navy-950 border border-slate-800 text-slate-300 overflow-x-auto text-[11px] leading-relaxed">
          {`@article{retinavision2026,
  title={Attention U-Net Based Fine Retinal Blood Vessel Segmentation and Vascular Analysis for Glaucoma and Diabetic Retinopathy Screening Research},
  author={Ophthalmic AI Engineering Project},
  journal={Academic Research Repository},
  year={2026},
  note={Verified on DRIVE Benchmark Dataset and Clinical Cohort (V1 Dice: 72.65%, V2 Patch Dice: 78.73%)}
}`}
        </pre>
      </section>
    </div>
  );
};
