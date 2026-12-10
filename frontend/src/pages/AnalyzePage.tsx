import React, { useState, useEffect, useRef } from 'react';
import {
  Upload,
  Eye,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sliders,
  Download,
  FileSpreadsheet,
  FileCode,
  FileText,
  Maximize2,
  Activity,
  Layers,
  Info,
  Cpu,
  GitBranch,
  Ruler,
  PieChart as PieIcon,
  ShieldAlert,
  Loader2,
  Columns,
  RotateCcw,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { ImageComparisonSlider } from '../components/ImageComparisonSlider';
import { MetricCard } from '../components/MetricCard';
import { ImageModal } from '../components/ImageModal';
import type { AnalysisResponse, SampleImage } from '../types';

export const AnalyzePage: React.FC = () => {
  // Model selection
  const [modelVersion, setModelVersion] = useState<'v2' | 'v1' | 'compare'>('v2');

  // Image input state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  const [samples, setSamples] = useState<SampleImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Analysis & Processing State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [processingStage, setProcessingStage] = useState<number>(0);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Interactive threshold state (V2 default 0.80, V1 default 0.50)
  const defaultThreshold = modelVersion === 'v1' ? 0.50 : 0.80;
  const [threshold, setThreshold] = useState<number>(0.80);
  const [isRecalculating, setIsRecalculating] = useState<boolean>(false);

  // Modal State for Enlarging
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    subtitle?: string;
    imageSrc: string;
  }>({
    isOpen: false,
    title: '',
    subtitle: '',
    imageSrc: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // When model version changes, reset default threshold
  const handleModelChange = (ver: 'v2' | 'v1' | 'compare') => {
    setModelVersion(ver);
    const newDef = ver === 'v1' ? 0.50 : 0.80;
    setThreshold(newDef);
    setAnalysisResult(null);
  };

  const handleResetThreshold = () => {
    const def = modelVersion === 'v1' ? 0.50 : 0.80;
    handleThresholdChange(def);
  };

  // 8 Real processing stages
  const processingStages = [
    { label: 'Image validation & dimension verification', detail: 'Verifying RGB channels, aspect ratio, and boundary integrity' },
    { label: 'Retinal Field of View (FOV) detection', detail: 'Morphological region isolation and binary boundary mask extraction' },
    { label: 'Green channel illumination correction', detail: 'Gaussian background subtraction & percentile-based intensity scaling' },
    { label: 'Contrast-limited adaptive equalization (CLAHE)', detail: 'Local adaptive contrast enhancement (clipLimit=2.0, tileGrid=(8,8))' },
    { label: 'Native-resolution patch extraction (512x512, stride 256)', detail: 'Sliding window tiling preserving native pixel dimensions' },
    { label: 'Attention U-Net neural inference', detail: '3-stage Attention Gates with Hanning window weighted reconstruction' },
    { label: 'Threshold-based segmentation & boundary erosion', detail: 'Suppressing perimeter noise and filtering components < 40 pixels' },
    { label: 'Vessel overlay & vascular biomarker extraction', detail: 'Medial-axis skeletonization, branch clusters & caliber distance mapping' },
  ];

  // Load sample list on mount
  useEffect(() => {
    fetch('/api/samples')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.samples) {
          setSamples(data.samples);
        }
      })
      .catch((err) => console.error('Failed to fetch samples:', err));
  }, []);

  // Handle Drag & Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = (file: File) => {
    const validExtensions = ['jpg', 'jpeg', 'png', 'tif', 'tiff'];
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !validExtensions.includes(ext)) {
      setError(`Unsupported file format (.${ext}). Please upload JPG, PNG, or TIFF fundus images.`);
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setError('File size exceeds 25 MB limit.');
      return;
    }

    setError(null);
    setSelectedFile(file);
    setSelectedSampleId(null);
    setAnalysisResult(null);

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleSelectSample = (sample: SampleImage) => {
    setError(null);
    setSelectedFile(null);
    setSelectedSampleId(sample.id);
    setPreviewUrl(sample.image_url);
    setAnalysisResult(null);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setSelectedSampleId(null);
    setPreviewUrl(null);
    setAnalysisResult(null);
    setError(null);
    setThreshold(defaultThreshold);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Run full AI Analysis
  const handleAnalyze = async () => {
    if (!selectedFile && !selectedSampleId) {
      setError('Please select or upload a retinal fundus image first.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setProcessingStage(0);

    const stageInterval = setInterval(() => {
      setProcessingStage((prev) => (prev < 6 ? prev + 1 : prev));
    }, 550);

    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append('file', selectedFile);
      } else if (selectedSampleId) {
        formData.append('sample_id', selectedSampleId);
      }
      formData.append('model_version', modelVersion);
      formData.append('threshold', threshold.toString());

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      clearInterval(stageInterval);

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Analysis failed. Please verify the image.');
      }

      setProcessingStage(7);
      const data: AnalysisResponse = await res.json();
      setAnalysisResult(data);
      setThreshold(data.threshold);
    } catch (err: any) {
      clearInterval(stageInterval);
      setError(err.message || 'An error occurred during inference.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Real-time Threshold Recalculation
  const handleThresholdChange = async (newVal: number) => {
    setThreshold(newVal);
    if (!analysisResult) return;

    setIsRecalculating(true);
    try {
      const formData = new FormData();
      formData.append('session_id', analysisResult.session_id);
      formData.append('threshold', newVal.toString());

      const res = await fetch('/api/recalculate', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setAnalysisResult((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            threshold: newVal,
            visualizations: data.visualizations || prev.visualizations,
            comparison_visualizations: data.comparison_visualizations || prev.comparison_visualizations,
            features: data.features !== undefined ? data.features : prev.features,
            features_v1: data.features_v1 !== undefined ? data.features_v1 : prev.features_v1,
            features_v2: data.features_v2 !== undefined ? data.features_v2 : prev.features_v2,
            difference_stats: data.difference_stats || prev.difference_stats,
            telemetry: {
              ...prev.telemetry,
              recalculation_ms: data.telemetry.recalculation_ms,
            },
          };
        });
      }
    } catch (err) {
      console.error('Threshold recalculation error:', err);
    } finally {
      setIsRecalculating(false);
    }
  };

  // Download PDF Report
  const handleDownloadReport = async () => {
    if (!analysisResult) return;
    try {
      const formData = new FormData();
      formData.append('session_id', analysisResult.session_id);
      formData.append('threshold', threshold.toString());

      const res = await fetch('/api/report', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Failed to generate PDF report');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RetinaVision_Report_${analysisResult.session_id.slice(0, 8)}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(`Report download error: ${err.message}`);
    }
  };

  // Download CSV
  const handleDownloadCsv = async () => {
    if (!analysisResult) return;
    try {
      const formData = new FormData();
      formData.append('session_id', analysisResult.session_id);
      formData.append('threshold', threshold.toString());

      const res = await fetch('/api/export-csv', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Failed to export CSV');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vascular_analysis_${analysisResult.session_id.slice(0, 8)}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(`CSV export error: ${err.message}`);
    }
  };

  // Download JSON
  const handleDownloadJson = async () => {
    if (!analysisResult) return;
    try {
      const formData = new FormData();
      formData.append('session_id', analysisResult.session_id);
      formData.append('threshold', threshold.toString());

      const res = await fetch('/api/export-json', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Failed to export JSON');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vascular_analysis_${analysisResult.session_id.slice(0, 8)}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(`JSON export error: ${err.message}`);
    }
  };

  const handleDownloadPng = (src: string, filename: string) => {
    const a = document.createElement('a');
    a.href = src;
    a.download = `${filename}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-left">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-medical-cyan animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-medical-cyan">
              Analysis Dashboard &bull; Version 2.0
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Retinal Vascular Telemetry & Segmentation
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Deploy the Attention U-Net V2 clinical model or compare against V1 baseline to analyze microvasculature.
          </p>
        </div>

        {/* Model Selector Pill Group */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            onClick={() => handleModelChange('v2')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              modelVersion === 'v2'
                ? 'bg-medical-teal text-navy-950 shadow-glow-teal'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            V2 (Clinical)
          </button>
          <button
            onClick={() => handleModelChange('v1')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              modelVersion === 'v1'
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            V1 (Original)
          </button>
          <button
            onClick={() => handleModelChange('compare')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              modelVersion === 'compare'
                ? 'bg-medical-cyan text-navy-950 shadow-glow-cyan'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Columns className="w-3 h-3" />
            Compare Models
          </button>
        </div>
      </div>

      {/* Mode Description Banner */}
      <div className="p-4 rounded-xl glass-panel border border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-4 h-4 text-medical-cyan flex-shrink-0" />
          <p className="text-slate-300">
            {modelVersion === 'v2' && (
              <>
                <strong className="text-white">Active Mode: Attention U-Net V2</strong> &mdash; 512x512 native-resolution sliding window patches (stride 256), Hanning weighting, illumination-corrected green CLAHE, and post-filtering (&ge;40px). Default &tau; = 0.80.
              </>
            )}
            {modelVersion === 'v1' && (
              <>
                <strong className="text-white">Active Mode: Attention U-Net V1</strong> &mdash; Original full-frame DRIVE baseline model with standard CLAHE green-channel preprocessing. Default &tau; = 0.50.
              </>
            )}
            {modelVersion === 'compare' && (
              <>
                <strong className="text-white">Active Mode: Controlled Comparison (V1 vs V2)</strong> &mdash; Runs both sets of weights under the identical advanced patch reconstruction protocol to visualize pixel-level agreements and differences.
              </>
            )}
          </p>
        </div>
      </div>

      {/* Main Grid: Upload & Preview Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Drag & Drop Upload + Sample Selector */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
                <Upload className="w-4 h-4 text-medical-cyan" />
                Input Retinal Image
              </h2>
              {(previewUrl || selectedFile) && (
                <button
                  onClick={handleReset}
                  className="text-xs text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>

            {/* Drag & Drop Zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? 'border-medical-cyan bg-medical-cyan/10'
                  : 'border-slate-700/80 hover:border-slate-600 bg-slate-900/40'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.tif,.tiff"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-400">
                <ImageIcon className="w-6 h-6 text-medical-teal" />
              </div>
              <p className="text-xs font-semibold text-slate-200 mb-1">
                Drag and drop fundus image, or <span className="text-medical-cyan underline">browse files</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Supports JPG, JPEG, PNG, TIFF up to 25 MB
              </p>
            </div>

            {/* Verified DRIVE Benchmark Sample Picker */}
            {samples.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Or select verified DRIVE sample image:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {samples.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => handleSelectSample(s)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        selectedSampleId === s.id
                          ? 'border-medical-cyan bg-medical-cyan/15 shadow-sm'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <span className="text-xs font-semibold text-white block truncate">{s.title}</span>
                      <span className="text-[10px] text-slate-400 block line-clamp-1 mt-0.5">{s.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Run Analysis Button */}
            <button
              onClick={handleAnalyze}
              disabled={(!selectedFile && !selectedSampleId) || isAnalyzing}
              className={`w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider text-navy-950 flex items-center justify-center gap-2 transition-all duration-300 ${
                (!selectedFile && !selectedSampleId) || isAnalyzing
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-medical-teal to-medical-cyan hover:from-medical-cyan hover:to-medical-teal shadow-glow-cyan hover:scale-[1.01]'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Running {modelVersion === 'compare' ? 'Dual-Model Comparison' : `${modelVersion.toUpperCase()} Pipeline`}...
                </>
              ) : (
                <>
                  <Activity className="w-4 h-4" />
                  {modelVersion === 'compare' ? 'Run Model Comparison' : `Analyze with Attention U-Net ${modelVersion.toUpperCase()}`}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Image Preview / Active Processing Telemetry */}
        <div className="lg:col-span-7">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 min-h-[420px] flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Eye className="w-4 h-4 text-medical-teal" />
                Examination Preview
              </span>
              {selectedSampleId && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-medical-teal/20 text-medical-cyan border border-medical-teal/40">
                  DRIVE: {selectedSampleId}
                </span>
              )}
            </div>

            {/* Image Preview or Processing Animation */}
            <div className="my-auto py-4 flex items-center justify-center">
              {isAnalyzing ? (
                /* Animated Real Processing Pipeline */
                <div className="w-full max-w-md space-y-3 py-4">
                  <div className="text-center space-y-1">
                    <span className="text-xs font-bold text-medical-cyan uppercase tracking-wider animate-pulse">
                      Inference Pipeline Active
                    </span>
                    <h3 className="text-base font-bold text-white">
                      {modelVersion === 'compare' ? 'Dual Attention U-Net Patch Reconstruction' : `Attention U-Net ${modelVersion.toUpperCase()} Native Reconstruction`}
                    </h3>
                  </div>

                  <div className="space-y-2">
                    {processingStages.map((stage, idx) => {
                      const isDone = processingStage > idx;
                      const isCurrent = processingStage === idx;
                      return (
                        <div
                          key={stage.label}
                          className={`p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-between ${
                            isDone
                              ? 'border-emerald-800/60 bg-emerald-950/20 text-emerald-300'
                              : isCurrent
                              ? 'border-medical-cyan bg-medical-cyan/15 text-white shadow-glow-cyan'
                              : 'border-slate-800/80 bg-slate-900/40 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono border">
                              {isDone ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              ) : isCurrent ? (
                                <Loader2 className="w-3 h-3 animate-spin text-medical-cyan" />
                              ) : (
                                idx + 1
                              )}
                            </span>
                            <div>
                              <p className="text-xs font-semibold">{stage.label}</p>
                              <p className="text-[10px] text-slate-400">{stage.detail}</p>
                            </div>
                          </div>
                          {isDone && <span className="text-[9px] font-mono text-emerald-400">Done</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : previewUrl ? (
                /* Image Loaded Preview */
                <div className="relative group max-h-[380px] overflow-hidden rounded-xl border border-slate-700/80">
                  <img
                    src={previewUrl}
                    alt="Fundus examination preview"
                    className="max-h-[360px] w-auto mx-auto object-contain rounded-lg"
                  />
                  <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded bg-navy-950/80 backdrop-blur-md text-[11px] text-slate-300 border border-slate-700">
                    Ready for Analysis
                  </div>
                </div>
              ) : (
                /* Empty Placeholder */
                <div className="text-center py-16 space-y-3 text-slate-400">
                  <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-400">
                    <ImageIcon className="w-8 h-8 opacity-40" />
                  </div>
                  <p className="text-xs font-medium">No retinal fundus photograph selected.</p>
                  <p className="text-[11px] text-slate-400">Upload an image or pick a DRIVE sample above.</p>
                </div>
              )}
            </div>

            {/* Bottom info footer */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span>Pipeline: Native Resolution Reconstruction</span>
              <span>Sliding Window 512 &times; 512 (Stride 256)</span>
            </div>
          </div>
        </div>
      </div>

      {/* ANALYSIS RESULTS DASHBOARD */}
      {analysisResult && (
        <div className="space-y-12 animate-fadeIn pt-4">
          {/* Top Banner: Success & Telemetry */}
          <div className="p-4 rounded-2xl glass-panel border border-medical-teal/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-medical-teal/15 via-navy-900 to-navy-950">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide">
                  {analysisResult.model_name} Inference Complete
                </h3>
                <p className="text-xs text-slate-300">
                  Total Processing Time:{' '}
                  <span className="font-mono text-medical-cyan font-semibold">
                    {analysisResult.telemetry.total_ms} ms
                  </span>{' '}
                  &bull; Image: {analysisResult.source_name} ({analysisResult.dimensions.width} &times; {analysisResult.dimensions.height} px)
                </p>
              </div>
            </div>

            {/* Download Actions (CSV, JSON, PDF) */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 hover:text-white transition-all shadow-sm"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-medical-teal" />
                CSV
              </button>
              <button
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 hover:text-white transition-all shadow-sm"
              >
                <FileCode className="w-3.5 h-3.5 text-medical-cyan" />
                JSON
              </button>
              <button
                onClick={handleDownloadReport}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-medical-teal to-medical-cyan text-navy-950 text-xs font-bold shadow-glow-cyan hover:scale-[1.02] transition-all"
              >
                <FileText className="w-3.5 h-3.5" />
                PDF Report
              </button>
            </div>
          </div>

          {/* Interactive Threshold Slider */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-medical-cyan" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Interactive Segmentation Threshold Control (&tau;)
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Increasing the threshold generally reduces predicted vessel pixels but may remove genuine thin vessels. Decreasing it increases sensitivity.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">Current &tau;:</span>
                <span className="px-3 py-1 rounded-lg bg-medical-teal/20 border border-medical-teal/40 font-mono text-medical-cyan font-bold text-sm">
                  {threshold.toFixed(2)}
                </span>
                <button
                  onClick={handleResetThreshold}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1 border border-slate-700 transition-colors"
                  title="Reset to default threshold"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset to Default
                </button>
                {isRecalculating && (
                  <span className="flex items-center gap-1 text-[11px] text-medical-teal">
                    <Loader2 className="w-3 h-3 animate-spin" /> Recalculating...
                  </span>
                )}
              </div>
            </div>

            {/* Slider track: min 0.30, max 0.95, step 0.01 */}
            <div className="space-y-1">
              <input
                type="range"
                min="0.30"
                max="0.95"
                step="0.01"
                value={threshold}
                onChange={(e) => handleThresholdChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-medical-cyan"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0.30 (High Sensitivity / Fine Capillaries)</span>
                <span>Default: {analysisResult.default_threshold.toFixed(2)}</span>
                <span>0.95 (High Specificity / Major Trunks)</span>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* RENDER CASE A: SINGLE MODEL MODE (V2 or V1)                */}
          {/* ========================================================= */}
          {!analysisResult.is_compare_mode && analysisResult.visualizations && (
            <div className="space-y-10">
              {/* Interactive Before & After Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-medical-teal">
                      Interactive Comparison
                    </span>
                    <h3 className="text-lg font-bold text-white">Original Fundus vs. Green Vessel Overlay</h3>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">
                    Drag handle to inspect microvascular registration
                  </span>
                </div>

                <ImageComparisonSlider
                  originalImage={analysisResult.visualizations.original}
                  processedImage={analysisResult.visualizations.overlay}
                  originalLabel="Original Fundus"
                  processedLabel={`Attention U-Net ${analysisResult.model_version.toUpperCase()} Overlay`}
                  heightClass="h-80 sm:h-[440px]"
                  onEnlarge={() =>
                    setModalConfig({
                      isOpen: true,
                      title: 'Retinal Vessel Overlay',
                      subtitle: `Threshold \u03c4 = ${threshold.toFixed(2)}`,
                      imageSrc: analysisResult.visualizations!.overlay,
                    })
                  }
                />
              </div>

              {/* 6 Visual Examination Cards */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-medical-teal">
                      Examination Cards
                    </span>
                    <h3 className="text-lg font-bold text-white">Multi-Modal Retinal Examination Visualizations</h3>
                  </div>
                  <span className="text-xs text-slate-400">Click any card to zoom/download</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    {
                      id: 'original',
                      title: '1. Original Retinal Image',
                      src: analysisResult.visualizations.original,
                      desc: 'Native unprocessed RGB digital fundus photograph.',
                      badge: 'Native RGB'
                    },
                    {
                      id: 'preprocessed',
                      title: '2. Advanced Preprocessed Image',
                      src: analysisResult.visualizations.preprocessed,
                      desc: 'Green channel with illumination correction and CLAHE.',
                      badge: 'Illumination Corrected'
                    },
                    {
                      id: 'heatmap',
                      title: '3. Vessel Probability Heatmap',
                      src: analysisResult.visualizations.heatmap,
                      desc: 'Continuous voxel probability field (Turbo colormap).',
                      badge: '0.00 - 1.00 Range'
                    },
                    {
                      id: 'segmentation',
                      title: '4. Binary Blood Vessel Segmentation',
                      src: analysisResult.visualizations.segmentation,
                      desc: `Thresholded at probability \u03c4 = ${threshold.toFixed(2)}.`,
                      badge: `${analysisResult.model_version.toUpperCase()} Binary Mask`
                    },
                    {
                      id: 'overlay',
                      title: '5. Green Vessel Overlay',
                      src: analysisResult.visualizations.overlay,
                      desc: 'Green segmented vasculature superimposed over native fundus.',
                      badge: 'Color Overlay'
                    },
                    {
                      id: 'skeleton',
                      title: '6. Vessel Skeleton Visualization',
                      src: analysisResult.visualizations.skeleton,
                      desc: 'Actual 1-pixel medial-axis skeleton with branching junctions.',
                      badge: 'Medial Axis'
                    },
                  ].map((card) => (
                    <div
                      key={card.id}
                      className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden group hover:border-medical-cyan/50 transition-all duration-300 flex flex-col justify-between"
                    >
                      <div className="p-4 pb-2 flex items-center justify-between border-b border-slate-800/60">
                        <h4 className="text-xs font-bold text-slate-200 group-hover:text-medical-cyan transition-colors">
                          {card.title}
                        </h4>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                          {card.badge}
                        </span>
                      </div>

                      <div
                        onClick={() =>
                          setModalConfig({
                            isOpen: true,
                            title: card.title,
                            subtitle: card.desc,
                            imageSrc: card.src,
                          })
                        }
                        className="relative p-3 bg-navy-950/60 cursor-pointer overflow-hidden flex items-center justify-center h-56"
                      >
                        <img
                          src={card.src}
                          alt={card.title}
                          className="max-h-52 w-auto object-contain rounded group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-navy-950/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900/90 text-xs font-semibold text-white border border-medical-cyan/40 shadow-lg">
                            <Maximize2 className="w-3.5 h-3.5 text-medical-cyan" />
                            Enlarge
                          </span>
                        </div>
                      </div>

                      <div className="p-3 pt-2.5 bg-slate-900/40 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                        <p className="line-clamp-1 pr-2">{card.desc}</p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadPng(card.src, card.id);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          title="Download PNG"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vascular Analysis Metric Cards */}
              {analysisResult.features && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-medical-teal">
                        Quantitative Biomarkers
                      </span>
                      <h3 className="text-lg font-bold text-white">Calculated Vascular Morphometrics</h3>
                    </div>
                    <span className="text-xs text-slate-400 font-mono">
                      Calculated from actual {analysisResult.model_version.toUpperCase()} segmentation mask
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <MetricCard
                      title="Predicted Vessel Density"
                      value={analysisResult.features.vessel_density}
                      unit="%"
                      icon={<PieIcon className="w-5 h-5" />}
                      description="Percentage of valid retinal area occupied by segmented vasculature."
                      clinicalSignificance="Used in research on capillary non-perfusion and vascular rarefaction. Not clinically validated for diagnostic categorization."
                      statusColor="text-medical-cyan"
                    />

                    <MetricCard
                      title="Skeleton Pixel Count"
                      value={analysisResult.features.skeleton_pixels}
                      unit="px"
                      icon={<Activity className="w-5 h-5" />}
                      description="Total 1-pixel centerline length derived via medial-axis skeletonization."
                      clinicalSignificance="Reflects cumulative microvascular tree length within the field of view."
                      statusColor="text-white"
                    />

                    <MetricCard
                      title="Estimated Average Vessel Width"
                      value={analysisResult.features.average_width_px}
                      unit="px"
                      icon={<Ruler className="w-5 h-5" />}
                      description="Mean vascular caliber computed via Euclidean Distance Transform along the medial skeleton."
                      clinicalSignificance="Quantifies global vessel thickness without classifying into normal or abnormal ranges."
                      statusColor="text-emerald-400"
                    />

                    <MetricCard
                      title="Estimated Branch Clusters"
                      value={analysisResult.features.branch_clusters}
                      unit="clusters"
                      icon={<GitBranch className="w-5 h-5" />}
                      description="Count of vascular bifurcation points identified via 8-connectivity junction analysis."
                      clinicalSignificance="Indicates geometric vascular branching complexity in research cohorts."
                      statusColor="text-amber-300"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* RENDER CASE B: COMPARE MODELS MODE (V1 vs V2)             */}
          {/* ========================================================= */}
          {analysisResult.is_compare_mode && analysisResult.comparison_visualizations && (
            <div className="space-y-10">
              {/* Difference Visualization Callout */}
              <div className="p-6 rounded-3xl glass-panel border border-medical-cyan/40 bg-navy-950/80 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-medical-cyan">
                      Controlled Model Comparison
                    </span>
                    <h3 className="text-lg font-bold text-white">
                      Pixel-Level Difference Visualization (V1 vs. V2)
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-medical-teal/20 border border-medical-teal/40 font-mono text-medical-cyan text-xs font-bold">
                    Agreement: {analysisResult.difference_stats?.dice_agreement_pct}%
                  </span>
                </div>

                {/* Color Legend */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-white shadow-sm" />
                    <span className="text-white">White: Predicted by Both ({analysisResult.difference_stats?.both_pixels.toLocaleString()} px)</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-emerald-500 shadow-sm" />
                    <span className="text-emerald-400">Green: V2 Exclusive (+{analysisResult.difference_stats?.only_v2_pixels.toLocaleString()} px)</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-rose-500 shadow-sm" />
                    <span className="text-rose-400">Red: V1 Exclusive ({analysisResult.difference_stats?.only_v1_pixels.toLocaleString()} px)</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-navy-950 border border-slate-700" />
                    <span className="text-slate-400">Black: Retinal Background</span>
                  </span>
                </div>

                {/* Difference Map Display */}
                <div
                  onClick={() =>
                    setModalConfig({
                      isOpen: true,
                      title: 'Pixel-Level Model Difference Map',
                      subtitle: 'White: Both, Green: V2 only, Red: V1 only',
                      imageSrc: analysisResult.comparison_visualizations!.difference_visualization,
                    })
                  }
                  className="relative p-4 bg-navy-950 rounded-2xl border border-slate-800 cursor-pointer overflow-hidden flex items-center justify-center max-h-[440px]"
                >
                  <img
                    src={analysisResult.comparison_visualizations.difference_visualization}
                    alt="Model Difference Map"
                    className="max-h-[420px] w-auto object-contain rounded-lg"
                  />
                  <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-navy-900/90 text-xs font-medium text-slate-300 border border-slate-700">
                    Click to enlarge
                  </div>
                </div>

                {/* Important Medical Disclaimer for Comparison */}
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-medical-cyan flex-shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Rigor Note:</strong> {analysisResult.difference_stats?.interpretation_note} Both models were executed under the identical native patch reconstruction and threshold conditions (&tau; = {threshold.toFixed(2)}).
                  </p>
                </div>
              </div>

              {/* Side-by-Side Visual Comparison Cards */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-white">Side-by-Side Model Outputs</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* V1 Outputs */}
                  <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <h4 className="text-sm font-bold text-slate-300">Attention U-Net V1 (Original)</h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">Baseline</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">Binary Mask</span>
                        <img
                          src={analysisResult.comparison_visualizations.v1_segmentation}
                          alt="V1 Mask"
                          className="rounded-lg border border-slate-800 max-h-40 w-full object-contain bg-navy-950"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">Green Overlay</span>
                        <img
                          src={analysisResult.comparison_visualizations.v1_overlay}
                          alt="V1 Overlay"
                          className="rounded-lg border border-slate-800 max-h-40 w-full object-contain bg-navy-950"
                        />
                      </div>
                    </div>
                    {analysisResult.features_v1 && (
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-slate-800/60">
                        <div>Density: <strong className="text-white">{analysisResult.features_v1.vessel_density}%</strong></div>
                        <div>Skeleton: <strong className="text-white">{analysisResult.features_v1.skeleton_pixels} px</strong></div>
                        <div>Width: <strong className="text-white">{analysisResult.features_v1.average_width_px} px</strong></div>
                        <div>Clusters: <strong className="text-white">{analysisResult.features_v1.branch_clusters}</strong></div>
                      </div>
                    )}
                  </div>

                  {/* V2 Outputs */}
                  <div className="glass-panel p-5 rounded-2xl border border-medical-teal/40 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <h4 className="text-sm font-bold text-medical-cyan">Attention U-Net V2 (Clinical Fine-Tuned)</h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-medical-teal/20 text-medical-cyan border border-medical-teal/40">Fine-Tuned</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">Binary Mask</span>
                        <img
                          src={analysisResult.comparison_visualizations.v2_segmentation}
                          alt="V2 Mask"
                          className="rounded-lg border border-slate-800 max-h-40 w-full object-contain bg-navy-950"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">Green Overlay</span>
                        <img
                          src={analysisResult.comparison_visualizations.v2_overlay}
                          alt="V2 Overlay"
                          className="rounded-lg border border-slate-800 max-h-40 w-full object-contain bg-navy-950"
                        />
                      </div>
                    </div>
                    {analysisResult.features_v2 && (
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-slate-800/60">
                        <div>Density: <strong className="text-medical-cyan">{analysisResult.features_v2.vessel_density}%</strong></div>
                        <div>Skeleton: <strong className="text-medical-cyan">{analysisResult.features_v2.skeleton_pixels} px</strong></div>
                        <div>Width: <strong className="text-medical-cyan">{analysisResult.features_v2.average_width_px} px</strong></div>
                        <div>Clusters: <strong className="text-medical-cyan">{analysisResult.features_v2.branch_clusters}</strong></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mandatory Research Disclaimer */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 text-xs flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Academic Research Prototype Notice:</strong> RetinaVision AI is an experimental retinal vessel segmentation and vascular analysis research prototype. It is not a clinically validated diagnostic tool and must not be used as a substitute for professional medical assessment.
            </p>
          </div>
        </div>
      )}

      {/* Image Zoom Modal */}
      <ImageModal
        isOpen={modalConfig.isOpen}
        title={modalConfig.title}
        subtitle={modalConfig.subtitle}
        imageSrc={modalConfig.imageSrc}
        onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
      />
    </div>
  );
};
