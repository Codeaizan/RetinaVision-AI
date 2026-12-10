import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Eye,
  GitBranch,
  Layers,
  Maximize2,
  PieChart,
  ShieldAlert,
  Sparkles,
  Zap,
  BarChart3,
  FileText,
  Binary,
  Compass,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { ImageComparisonSlider } from '../components/ImageComparisonSlider';

export const HomePage: React.FC = () => {
  const stats = [
    {
      value: '78.73%',
      label: 'Peak V2 Validation Dice',
      sublabel: 'Fine-Tuned Patch Protocol (Epoch 31)',
      highlight: true
    },
    {
      value: '+43.10%',
      label: 'Controlled Improvement',
      sublabel: 'Gain over V1 Patch Baseline (35.63%)',
      highlight: true
    },
    {
      value: '64',
      label: 'Dataset Images',
      sublabel: '40 DRIVE + 24 Clinical Cohort',
      highlight: false
    },
    {
      value: '3',
      label: 'Attention Gates',
      sublabel: 'Multi-Stage Skip Connection Gating',
      highlight: false
    }
  ];

  const capabilities = [
    {
      icon: <Layers className="w-5 h-5 text-medical-teal" />,
      title: 'Attention U-Net V2 Segmentation',
      description: 'Clinical fine-tuned model with 512×512 overlapping patch inference (stride 256) and 2D Hanning window reconstruction.'
    },
    {
      icon: <Binary className="w-5 h-5 text-medical-cyan" />,
      title: 'Fine Micro-Capillary Detection',
      description: 'Spatial gating selectively amplifies delicate 1-to-2 pixel terminal vessels while attenuating optic disc saturation.'
    },
    {
      icon: <PieChart className="w-5 h-5 text-emerald-400" />,
      title: 'Vascular Density Analysis',
      description: 'Quantifies true vessel-to-retina area ratios strictly constrained within the detected functional field of view (FOV).'
    },
    {
      icon: <GitBranch className="w-5 h-5 text-amber-400" />,
      title: 'Branch Cluster Identification',
      description: 'Identifies arteriolar-venular bifurcations via 8-connected morphological convolution and connected component grouping.'
    },
    {
      icon: <TrendingUp className="w-5 h-5 text-indigo-400" />,
      title: 'Model Comparison Engine',
      description: 'Side-by-side comparative inference running V1 and V2 on identical patches with pixel-level difference visualization.'
    },
    {
      icon: <FileText className="w-5 h-5 text-sky-400" />,
      title: 'Visual Research Reports',
      description: 'Instantly exports comprehensive CSV, JSON, and publication-ready PDF research dossiers with complete telemetry.'
    }
  ];

  return (
    <div className="relative min-h-screen">
      {/* Background Subtle Gradient & Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-radial-gradient from-medical-cyan/10 via-medical-teal/5 to-transparent blur-3xl pointer-events-none" />

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headline & CTA */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Small Label Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/80 backdrop-blur-md shadow-sm">
              <span className="w-2 h-2 rounded-full bg-medical-cyan animate-pulse" />
              <span className="text-xs font-semibold tracking-wide text-medical-cyan uppercase">
                AI-Powered Medical Imaging Research &bull; Version 2.0
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
              See Beyond the Surface.{' '}
              <span className="gradient-text block mt-1">
                Understand the Retinal Vascular Network.
              </span>
            </h1>

            {/* Supporting Description */}
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl font-normal">
              An Attention U-Net powered medical imaging pipeline designed to identify fine retinal blood vessels and extract meaningful vascular features from fundus images, supporting ophthalmic screening research.
            </p>

            {/* CTA Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Link
                to="/analyze"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl text-sm font-semibold text-navy-950 bg-gradient-to-r from-medical-teal to-medical-cyan hover:from-medical-cyan hover:to-medical-teal transition-all duration-300 shadow-glow-cyan hover:scale-[1.02] active:scale-[0.98]"
              >
                <Activity className="w-4 h-4 mr-2" />
                Analyze Retinal Image
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Link>
              <Link
                to="/research"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-200 hover:text-white bg-slate-900/80 hover:bg-slate-800/80 border border-slate-700/80 hover:border-slate-600 transition-all duration-200"
              >
                Explore Our Research
              </Link>
            </div>

            {/* Academic Tags */}
            <div className="pt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-medical-teal" />
                Attention U-Net V2 Fine-Tuned
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-medical-cyan" />
                Native Patch Reconstruction
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Comparative Model Mode
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Scanning Fundus Visualization */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Outer decorative glow */}
              <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-medical-teal/30 to-medical-cyan/30 blur-xl opacity-50 group-hover:opacity-100 transition duration-1000" />

              {/* Slider Card Container */}
              <div className="relative rounded-2xl border border-slate-700/80 bg-navy-900/70 p-3 shadow-2xl backdrop-blur-xl">
                {/* Header tag */}
                <div className="flex items-center justify-between pb-3 px-2 border-b border-slate-800/80 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-medical-cyan opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-medical-cyan"></span>
                    </span>
                    <span className="font-semibold text-white tracking-wide">DRIVE Patient 21</span>
                  </div>
                  <span className="font-mono text-[11px] text-medical-teal">Attention U-Net V2 Segmentation</span>
                </div>

                {/* Animated Scanner Overlay Bar */}
                <div className="relative mt-3">
                  <ImageComparisonSlider
                    originalImage="/samples/drive-21.jpg"
                    processedImage="/research_data/sample_vessel_overlay.png"
                    originalLabel="Original Fundus"
                    processedLabel="Actual Model Overlay"
                    heightClass="h-80 sm:h-96"
                  />
                  {/* Subtle Scanning Line Animation */}
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-medical-cyan to-transparent opacity-40 animate-scan pointer-events-none" />
                </div>

                {/* Footer telemetry preview */}
                <div className="mt-3 pt-2.5 px-2 flex items-center justify-between border-t border-slate-800/80 text-[11px] text-slate-400">
                  <span>Threshold: <strong className="text-white font-mono">τ = 0.80</strong></span>
                  <span>V2 Val Dice: <strong className="text-medical-cyan font-mono">78.73%</strong></span>
                  <span>Controlled Gain: <strong className="text-emerald-400 font-mono">+43.10%</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Statistical Cards */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className={`p-6 rounded-2xl glass-panel border ${
                stat.highlight
                  ? 'border-medical-teal/40 shadow-glow-teal/20'
                  : 'border-slate-800/80'
              } hover:border-slate-700 transition-all duration-300 group`}
            >
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white group-hover:text-medical-cyan transition-colors">
                  {stat.value}
                </span>
                {stat.highlight && (
                  <Sparkles className="w-4 h-4 text-medical-teal opacity-70 group-hover:opacity-100" />
                )}
              </div>
              <h3 className="text-xs font-semibold text-slate-200 tracking-wide mb-1">
                {stat.label}
              </h3>
              <p className="text-[11px] text-slate-400 font-medium">
                {stat.sublabel}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-28">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-medical-teal">
            Comprehensive Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Advanced Retinal Vascular Biomarker Pipeline
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            From raw green-channel illumination correction to native-resolution patch reconstruction and Euclidean caliber extraction, explore our modular toolset designed to advance screening research.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((cap) => (
            <div
              key={cap.title}
              className="p-6 rounded-2xl glass-panel border border-slate-800/80 hover:border-slate-700/80 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group"
            >
              <div className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-5 group-hover:border-medical-teal/50 transition-colors">
                {cap.icon}
              </div>
              <h3 className="text-base font-bold text-white mb-2 group-hover:text-medical-cyan transition-colors">
                {cap.title}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {cap.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Clinical Screening Research Relevance Callout */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="rounded-3xl glass-panel border border-slate-800/80 p-8 sm:p-12 relative overflow-hidden bg-gradient-to-br from-navy-900/80 via-navy-950 to-navy-900/90">
          <div className="max-w-3xl space-y-4 text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-medical-cyan">
              Ophthalmic Screening Relevance
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Why Retinal Vascular Telemetry Matters
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              The retinal microvasculature provides a unique non-invasive window into systemic and ocular circulatory health. Subtle variations in vessel caliber, branching density, and capillary connectivity serve as early investigational biomarkers:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wide mb-1">
                  Diabetic Retinopathy Screening
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Captures early capillary non-perfusion, microaneurysm zones, and pathological vascular pruning prior to proliferative neovascularization.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <h4 className="text-xs font-bold text-sky-400 uppercase tracking-wide mb-1">
                  Glaucoma Screening Research
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Quantifies peripapillary vessel attenuation and focal microvascular rarefaction that precede severe retinal nerve fiber layer (RNFL) thinning.
                </p>
              </div>
            </div>

            <div className="pt-6">
              <Link
                to="/analyze"
                className="inline-flex items-center px-6 py-3 rounded-xl text-xs font-semibold text-navy-950 bg-gradient-to-r from-medical-teal to-medical-cyan hover:from-medical-cyan hover:to-medical-teal shadow-glow-cyan transition-all"
              >
                Launch Analysis Workspace
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
