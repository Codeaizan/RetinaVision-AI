import React, { useState, useEffect } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Cpu,
  Database,
  Info,
  Layers,
  LineChart as LineChartIcon,
  Sparkles,
  Zap,
  GitBranch,
  Compass,
  Ruler,
  PieChart as PieIcon,
  Filter,
  TrendingUp,
  Activity,
  ShieldAlert,
  ArrowUpRight,
  UserCheck
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import type { EvaluationData } from '../types';

export const PerformancePage: React.FC = () => {
  const [evaluation, setEvaluation] = useState<EvaluationData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [modelMode, setModelMode] = useState<'v2' | 'v1' | 'compare'>('v2');
  const [v2ActiveTab, setV2ActiveTab] = useState<'dice' | 'loss' | 'clinical_tests' | 'comparison_matrix'>('dice');
  const [v1ActiveTab, setV1ActiveTab] = useState<'loss' | 'dice' | 'roc' | 'pr' | 'matrix' | 'test_vascular'>('loss');
  const [selectedVascMetric, setSelectedVascMetric] = useState<string>('vessel_density');

  useEffect(() => {
    fetch('/api/evaluation')
      .then((res) => res.json())
      .then((data: EvaluationData) => {
        setEvaluation(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch evaluation metrics:', err);
        setLoading(false);
      });
  }, []);

  if (loading || !evaluation) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">
        <div className="flex items-center gap-3">
          <span className="w-4 h-4 rounded-full border-2 border-medical-cyan border-t-transparent animate-spin" />
          <span className="text-sm font-medium">Loading Empirical Model Research Dossier...</span>
        </div>
      </div>
    );
  }

  const { metrics, confusion_matrix, history, roc_curve, pr_curve, test_vascular_images, test_summary, v2, comparison_summary } = evaluation;

  const vascMetricLabels: Record<string, { label: string; unit: string; color: string }> = {
    vessel_density: { label: 'Vessel Density', unit: '%', color: '#22D3EE' },
    centerline_pixels: { label: 'Centerline Pixels', unit: 'px', color: '#14B8A6' },
    branching_points: { label: 'Branching Points', unit: 'pts', color: '#10B981' },
    avg_width: { label: 'Average Width', unit: 'px', color: '#38BDF8' },
    max_width: { label: 'Maximum Width', unit: 'px', color: '#818CF8' },
    avg_tortuosity: { label: 'Average Tortuosity', unit: '', color: '#FBBF24' },
    max_tortuosity: { label: 'Maximum Tortuosity', unit: '', color: '#F97316' },
  };

  return (
    <div className="min-h-screen py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-left">
      {/* Page Header */}
      <div className="space-y-3 border-b border-slate-800 pb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-medical-cyan/15 border border-medical-cyan/30 text-medical-cyan text-xs font-semibold uppercase tracking-wider">
          <Award className="w-3.5 h-3.5" />
          Model Evaluation & Empirical Research Benchmarks
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Attention U-Net Empirical Performance Dossier
            </h1>
            <p className="text-sm text-slate-400 max-w-3xl leading-relaxed mt-1">
              Actual metrics exported directly from our Attention U-Net training runs on the DRIVE benchmark dataset and clinical transfer cohort, comparing Version 1 full-image and patch-based baselines against Version 2 clinical fine-tuning.
            </p>
          </div>

          {/* Model Mode Toggle Pill */}
          <div className="flex items-center p-1.5 rounded-2xl bg-slate-900 border border-slate-800 flex-shrink-0">
            <button
              onClick={() => setModelMode('v2')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                modelMode === 'v2'
                  ? 'bg-medical-teal text-navy-950 font-bold shadow-glow-teal'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Version 2 (Fine-Tuned)
            </button>
            <button
              onClick={() => setModelMode('compare')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                modelMode === 'compare'
                  ? 'bg-medical-cyan text-navy-950 font-bold shadow-glow-cyan'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Controlled Comparison
            </button>
            <button
              onClick={() => setModelMode('v1')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                modelMode === 'v1'
                  ? 'bg-slate-700 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Version 1 (DRIVE Baseline)
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODE 1: VERSION 2 (FINE-TUNED & PATCH BENCHMARK)                          */}
      {/* ========================================================================= */}
      {modelMode === 'v2' && (
        <div className="space-y-10 animate-fadeIn">
          {/* Primary KPI Metrics Grid for V2 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'V2 Val Dice (Patch)', value: `${comparison_summary?.v2_patch_validation_dice ?? 78.73}%`, sub: `Peak Epoch ${v2?.best_epoch ?? 31}`, highlight: true, color: 'text-medical-cyan' },
              { label: 'Controlled Gain', value: `+${comparison_summary?.patch_improvement_points ?? 43.10}%`, sub: 'vs V1 Patch Baseline', highlight: true, color: 'text-emerald-400' },
              { label: 'V1 Patch Baseline', value: `${comparison_summary?.v1_patch_validation_dice ?? 35.63}%`, sub: 'Identical Patch Protocol', highlight: false, color: 'text-slate-300' },
              { label: 'Clinical Images', value: '28', sub: '20 Train / 4 Val / 4 Test', highlight: false, color: 'text-white' },
              { label: 'Source Training', value: '36', sub: '16 DRIVE + 20 Clinical', highlight: false, color: 'text-white' },
              { label: 'Optimal Threshold', value: 'τ = 0.80', sub: 'Noise-Suppressed Segment', highlight: false, color: 'text-teal-300' },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className={`p-5 rounded-2xl glass-panel border ${
                  kpi.highlight ? 'border-medical-teal/50 shadow-glow-teal/20 bg-medical-teal/5' : 'border-slate-800/80'
                } space-y-1`}
              >
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  {kpi.label}
                </span>
                <span className={`text-2xl sm:text-3xl font-extrabold tracking-tight block ${kpi.color}`}>
                  {kpi.value}
                </span>
                <span className="text-[10px] text-slate-400 block font-mono">{kpi.sub}</span>
              </div>
            ))}
          </div>

          {/* V2 Training Details Banner */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 flex flex-wrap items-center justify-between gap-6 text-xs bg-slate-900/40">
            <div>
              <span className="text-slate-400 block">Fine-Tuning Epochs:</span>
              <span className="text-lg font-bold font-mono text-emerald-400">{v2?.history?.length ?? 41} Epochs</span>
            </div>
            <div>
              <span className="text-slate-400 block">Peak Validation Epoch:</span>
              <span className="text-lg font-bold font-mono text-medical-cyan">Epoch {v2?.best_epoch ?? 31} (78.73% Dice)</span>
            </div>
            <div>
              <span className="text-slate-400 block">Patch Processing:</span>
              <span className="text-sm font-semibold text-white font-mono">512×512, Stride 256, Hanning Blend</span>
            </div>
            <div>
              <span className="text-slate-400 block">Contrast & Normalization:</span>
              <span className="text-sm font-semibold text-white font-mono">CLAHE 2.0 (8×8) + 1-99% Percentile</span>
            </div>
            <div>
              <span className="text-slate-400 block">Post-Processing Filter:</span>
              <span className="text-sm font-semibold text-teal-300 font-mono">FOV Erosion 5px + Min CC 40px</span>
            </div>
          </div>

          {/* V2 Tabs */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
              {[
                { id: 'dice', label: '1. V2 Validation Dice vs. V1 Baseline (Epochs 1-41)' },
                { id: 'loss', label: '2. V2 Training & Validation Loss' },
                { id: 'clinical_tests', label: '3. Clinical Test Cohort Telemetry (4 Patients)' },
                { id: 'comparison_matrix', label: '4. Controlled Evaluation Architecture' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setV2ActiveTab(tab.id as any)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    v2ActiveTab === tab.id
                      ? 'bg-medical-teal text-navy-950 shadow-glow-teal font-bold'
                      : 'bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* V2 Tab 1: Dice Curve with V1 Baseline */}
            {v2ActiveTab === 'dice' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white">V2 Validation Dice Progression vs. V1 Patch Baseline</h3>
                    <p className="text-xs text-slate-400">
                      Actual progression across 41 fine-tuning epochs from <code className="text-medical-cyan">training_history_v2.json</code>. Peak validation Dice reaches 78.73% at epoch 31, outperforming the V1 patch baseline (35.63%) by 43.10 percentage points.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1.5 rounded-xl bg-medical-cyan/15 border border-medical-cyan/30 text-medical-cyan text-xs font-mono font-bold">
                      Best Epoch: 31 (78.73%)
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono">
                      V1 Baseline: 35.63%
                    </span>
                  </div>
                </div>

                <div className="h-80 sm:h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={v2?.history}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="epoch" stroke="#64748B" fontSize={11} label={{ value: 'Fine-Tuning Epoch', position: 'insideBottomRight', offset: -5 }} />
                      <YAxis stroke="#64748B" fontSize={11} domain={[20, 85]} unit="%" />
                      <RechartsTooltip contentStyle={{ backgroundColor: '#07111F', borderColor: '#334155', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                      <ReferenceLine y={35.63} stroke="#F43F5E" strokeDasharray="4 4" label={{ value: 'V1 Patch Baseline: 35.63%', fill: '#F43F5E', fontSize: 11, position: 'top' }} />
                      <Line type="monotone" dataKey="train_dice" name="V2 Training Dice (%)" stroke="#10B981" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="val_dice" name="V2 Validation Dice (%)" stroke="#22D3EE" strokeWidth={2.5} dot={{ r: 2 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-medical-cyan flex-shrink-0" />
                  <span>
                    <strong>Why V1 dropped on patches:</strong> V1 was trained on full rescaled 512×512 fundus images. When evaluated on native-resolution 512×512 patches with stride 256, it over-segmented peripheral noise and background textures. V2 was explicitly fine-tuned on patches with confidence-filtered pseudo-labels, achieving high-fidelity continuity across microvascular branches.
                  </span>
                </div>
              </div>
            )}

            {/* V2 Tab 2: Loss Curves */}
            {v2ActiveTab === 'loss' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4 animate-fadeIn">
                <div>
                  <h3 className="text-base font-bold text-white">V2 Loss Convergence Progression (Epochs 1 &ndash; 41)</h3>
                  <p className="text-xs text-slate-400">
                    Fine-tuning loss convergence under masked Binary Cross-Entropy and Soft Dice loss. Notice rapid initial convergence from transfer-learned DRIVE weights.
                  </p>
                </div>
                <div className="h-80 sm:h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={v2?.history}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="epoch" stroke="#64748B" fontSize={11} label={{ value: 'Epoch', position: 'insideBottomRight', offset: -5 }} />
                      <YAxis stroke="#64748B" fontSize={11} domain={['auto', 'auto']} />
                      <RechartsTooltip contentStyle={{ backgroundColor: '#07111F', borderColor: '#334155', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                      <Line type="monotone" dataKey="train_loss" name="V2 Train Loss (Masked BCE + Soft Dice)" stroke="#10B981" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="val_loss" name="V2 Validation Loss" stroke="#22D3EE" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* V2 Tab 3: Clinical Test Cohort Telemetry (4 Patients) */}
            {v2ActiveTab === 'clinical_tests' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-medical-teal/30 space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <UserCheck className="w-4 h-4 text-medical-teal" />
                      <span className="text-xs font-bold uppercase tracking-wider text-medical-teal">
                        Clinical Transfer Evaluation (4 Unseen Patients)
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">Vascular Biomarker Analysis Across 4 Clinical Test Patients</h3>
                    <p className="text-xs text-slate-400">
                      Exported directly from <code className="text-medical-cyan font-mono">vascular_analysis_v2.csv</code>. Evaluated using Version 2's native-resolution patch reconstruction pipeline at threshold τ = 0.80.
                    </p>
                  </div>
                </div>

                {/* 4 Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {v2?.clinical_tests?.map((pt) => (
                    <div
                      key={pt.patient}
                      className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 hover:border-medical-teal/50 transition-colors"
                    >
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-sm font-bold text-white">{pt.patient}</span>
                        <span className="px-2 py-0.5 rounded bg-medical-teal/15 text-medical-cyan text-[10px] font-mono">
                          Clinical Test
                        </span>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Vessel Density:</span>
                          <span className="text-medical-cyan font-bold font-mono">{pt.vessel_density}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Skeleton Pixels:</span>
                          <span className="text-white font-mono">{pt.skeleton_pixels.toLocaleString()} px</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Average Width:</span>
                          <span className="text-sky-300 font-mono">{pt.avg_width} px</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Branch Clusters:</span>
                          <span className="text-emerald-400 font-bold font-mono">{pt.branch_clusters} clusters</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Comparison Bar Chart */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Vessel Density & Skeleton Caliber Across the 4 Clinical Patients
                  </h4>
                  <div className="h-64 sm:h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={v2?.clinical_tests}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                        <XAxis dataKey="patient" stroke="#64748B" fontSize={11} />
                        <YAxis stroke="#64748B" fontSize={11} unit="%" />
                        <RechartsTooltip
                          contentStyle={{ backgroundColor: '#07111F', borderColor: '#334155', borderRadius: '8px' }}
                          formatter={(val: any) => [`${val}%`, 'Vessel Density']}
                        />
                        <Bar dataKey="vessel_density" name="Vessel Density (%)" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {/* V2 Tab 4: Comparison Matrix */}
            {v2ActiveTab === 'comparison_matrix' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6 animate-fadeIn">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white">Controlled Model Evaluation Protocol</h3>
                  <p className="text-xs text-slate-400">
                    Rigorous comparative breakdown between original V1 full-image inference, V1 under native patch reconstruction, and fine-tuned V2.
                  </p>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-navy-950">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 font-mono">
                        <th className="p-3.5 pl-5">Model Configuration</th>
                        <th className="p-3.5">Input Resolution</th>
                        <th className="p-3.5">Threshold</th>
                        <th className="p-3.5">Evaluation Protocol</th>
                        <th className="p-3.5 text-right pr-5">Validation Dice</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 font-mono">
                      <tr className="hover:bg-slate-900/60 transition-colors">
                        <td className="p-3.5 pl-5 font-bold text-slate-300">
                          Attention U-Net V1 (Original)
                        </td>
                        <td className="p-3.5 text-slate-400">512 × 512 Rescaled</td>
                        <td className="p-3.5 text-slate-400">τ = 0.50</td>
                        <td className="p-3.5 text-slate-400">Global Rescaling Pipeline</td>
                        <td className="p-3.5 text-right pr-5 text-white font-bold">72.65%</td>
                      </tr>
                      <tr className="hover:bg-slate-900/60 transition-colors bg-rose-950/10">
                        <td className="p-3.5 pl-5 font-bold text-rose-300">
                          Attention U-Net V1 (Patch Baseline)
                        </td>
                        <td className="p-3.5 text-slate-400">Native 512×512 Patches</td>
                        <td className="p-3.5 text-slate-400">τ = 0.80</td>
                        <td className="p-3.5 text-slate-400">Overlapping Hanning Patch Reconstruction</td>
                        <td className="p-3.5 text-right pr-5 text-rose-300 font-bold">35.63%</td>
                      </tr>
                      <tr className="hover:bg-slate-900/60 transition-colors bg-emerald-950/15">
                        <td className="p-3.5 pl-5 font-bold text-emerald-400 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          Attention U-Net V2 (Clinical Fine-Tuned)
                        </td>
                        <td className="p-3.5 text-emerald-200">Native 512×512 Patches</td>
                        <td className="p-3.5 text-emerald-200">τ = 0.80</td>
                        <td className="p-3.5 text-emerald-200">Overlapping Hanning Patch Reconstruction</td>
                        <td className="p-3.5 text-right pr-5 text-emerald-300 font-bold text-sm">78.73%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 space-y-1">
                  <h4 className="font-bold text-white flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-medical-cyan" />
                    Controlled Comparison Rigor Statement
                  </h4>
                  <p className="leading-relaxed text-slate-400">
                    {comparison_summary?.rigor_statement}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: CONTROLLED COMPARISON DEEP-DIVE                                   */}
      {/* ========================================================================= */}
      {modelMode === 'compare' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Headline Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Model 1 &bull; V1 Full-Image Pipeline
              </span>
              <div className="text-3xl font-extrabold text-white">72.65%</div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Trained and evaluated on global 512×512 rescaled fundus images (τ = 0.50). High accuracy on major vascular arcades, but loses fine capillary endpoints during downsampling.
              </p>
            </div>

            <div className="p-6 rounded-3xl glass-panel border border-rose-500/30 bg-rose-950/10 space-y-3">
              <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider block">
                Model 2 &bull; V1 Advanced Patch Baseline
              </span>
              <div className="text-3xl font-extrabold text-rose-300">35.63%</div>
              <p className="text-xs text-slate-400 leading-relaxed">
                V1 weights evaluated under native-resolution 512×512 patches with stride 256. Lacks local context adaptation, resulting in high background noise.
              </p>
            </div>

            <div className="p-6 rounded-3xl glass-panel border border-medical-cyan/50 bg-medical-cyan/10 space-y-3 shadow-glow-cyan/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-medical-cyan uppercase tracking-wider block">
                  Model 3 &bull; V2 Clinical Fine-Tuned
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  +43.10% Controlled Gain
                </span>
              </div>
              <div className="text-3xl font-extrabold text-medical-cyan">78.73%</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Under the exact identical patch reconstruction protocol, V2 fine-tuned with confidence-filtered clinical pseudo-labels achieves 78.73% validation Dice.
              </p>
            </div>
          </div>

          {/* Side-by-Side Comparison Chart */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white">Controlled Validation Dice Comparison</h3>
            <p className="text-xs text-slate-400">
              Direct comparison of validation Dice scores across the three configurations.
            </p>
            <div className="h-64 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { name: 'V1 Full-Image (Rescaled)', dice: 72.65, fill: '#64748B' },
                    { name: 'V1 Patch Baseline', dice: 35.63, fill: '#F43F5E' },
                    { name: 'V2 Patch Fine-Tuned', dice: 78.73, fill: '#22D3EE' }
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} domain={[0, 90]} unit="%" />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: '#07111F', borderColor: '#334155', borderRadius: '8px' }}
                    formatter={(val: any) => [`${val}%`, 'Validation Dice']}
                  />
                  <Bar dataKey="dice" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 3: VERSION 1 (DRIVE BASELINE)                                        */}
      {/* ========================================================================= */}
      {modelMode === 'v1' && (
        <div className="space-y-10 animate-fadeIn">
          {/* Primary KPI Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Validation Dice', value: `${metrics.best_val_dice}%`, sub: 'Peak F1 Score', highlight: true },
              { label: 'ROC-AUC', value: metrics.roc_auc.toFixed(4), sub: 'Area Under ROC', highlight: true },
              { label: 'Pixel Accuracy', value: `${metrics.accuracy}%`, sub: 'Global Precision', highlight: false },
              { label: 'Sensitivity / Recall', value: `${metrics.sensitivity}%`, sub: 'Vessel True Positives', highlight: false },
              { label: 'Specificity', value: `${metrics.specificity}%`, sub: 'Parenchyma True Neg', highlight: false },
              { label: 'IoU (Jaccard)', value: `${metrics.iou_jaccard}%`, sub: 'Intersection over Union', highlight: false },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className={`p-5 rounded-2xl glass-panel border ${
                  kpi.highlight ? 'border-medical-teal/50 shadow-glow-teal/20' : 'border-slate-800/80'
                } space-y-1`}
              >
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  {kpi.label}
                </span>
                <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight block">
                  {kpi.value}
                </span>
                <span className="text-[10px] text-slate-400 block font-mono">{kpi.sub}</span>
              </div>
            ))}
          </div>

          {/* Secondary Loss & Training Details Banner */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 flex flex-wrap items-center justify-between gap-6 text-xs bg-slate-900/40">
            <div>
              <span className="text-slate-400 block">Final Training Loss:</span>
              <span className="text-lg font-bold font-mono text-emerald-400">{metrics.final_train_loss}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Final Validation Loss:</span>
              <span className="text-lg font-bold font-mono text-medical-cyan">{metrics.final_val_loss}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Hardware / Accelerator:</span>
              <span className="text-sm font-semibold text-white font-mono">{metrics.hardware}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Optimizer & Learning Rate:</span>
              <span className="text-sm font-semibold text-white font-mono">{metrics.optimizer}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Average Precision (PR-AUC):</span>
              <span className="text-lg font-bold font-mono text-medical-teal">{metrics.pr_auc.toFixed(4)}</span>
            </div>
          </div>

          {/* Interactive Tabs for V1 Visualizations */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
              {[
                { id: 'loss', label: '1. Training & Validation Loss (77 Epochs)' },
                { id: 'dice', label: '2. Training & Validation Dice Curves' },
                { id: 'roc', label: '3. ROC Curve (AUC 0.956)' },
                { id: 'pr', label: '4. Precision-Recall Curve' },
                { id: 'matrix', label: '5. Confusion Matrix' },
                { id: 'test_vascular', label: '6. 20 DRIVE Test Images Vascular Comparison' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setV1ActiveTab(tab.id as any)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    v1ActiveTab === tab.id
                      ? 'bg-medical-teal text-navy-950 shadow-glow-teal font-bold'
                      : 'bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Loss Progression Across 77 Epochs */}
            {v1ActiveTab === 'loss' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4 animate-fadeIn">
                <div>
                  <h3 className="text-base font-bold text-white">Loss Convergence Progression (Epochs 1 &ndash; 77)</h3>
                  <p className="text-xs text-slate-400">
                    Empirical training and validation loss curves from <code className="text-medical-cyan">training_history.json</code>, converging to Final Train Loss: {metrics.final_train_loss} and Val Loss: {metrics.final_val_loss}.
                  </p>
                </div>
                <div className="h-80 sm:h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="epoch" stroke="#64748B" fontSize={11} label={{ value: 'Epoch', position: 'insideBottomRight', offset: -5 }} />
                      <YAxis stroke="#64748B" fontSize={11} domain={[0.48, 0.82]} />
                      <RechartsTooltip contentStyle={{ backgroundColor: '#07111F', borderColor: '#334155', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                      <Line type="monotone" dataKey="train_loss" name="Training Loss (BCE + Dice)" stroke="#10B981" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="val_loss" name="Validation Loss" stroke="#22D3EE" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Tab 2: Training & Validation Dice Curves */}
            {v1ActiveTab === 'dice' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4 animate-fadeIn">
                <div>
                  <h3 className="text-base font-bold text-white">Training vs. Validation Dice Score Progression</h3>
                  <p className="text-xs text-slate-400">
                    Comparison of training Dice and held-out validation Dice score curves across all 77 epochs from <code className="text-medical-cyan">training_history.json</code> (Peak Val Dice: {metrics.best_val_dice}%).
                  </p>
                </div>
                <div className="h-80 sm:h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="epoch" stroke="#64748B" fontSize={11} label={{ value: 'Epoch', position: 'insideBottomRight', offset: -5 }} />
                      <YAxis stroke="#64748B" fontSize={11} domain={[0, 80]} unit="%" />
                      <RechartsTooltip contentStyle={{ backgroundColor: '#07111F', borderColor: '#334155', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                      <Line type="monotone" dataKey="train_dice" name="Training Dice (%)" stroke="#10B981" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="val_dice" name="Validation Dice (%)" stroke="#14B8A6" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Tab 3: ROC Curve */}
            {v1ActiveTab === 'roc' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">Receiver Operating Characteristic (ROC)</h3>
                    <p className="text-xs text-slate-400">
                      True Positive Rate (Sensitivity = {metrics.sensitivity}%) vs. False Positive Rate (1 - Specificity = {(100 - metrics.specificity).toFixed(2)}%) across decision thresholds.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-medical-cyan/20 border border-medical-cyan/40 text-medical-cyan font-mono font-bold text-xs">
                    Empirical ROC-AUC: {metrics.roc_auc.toFixed(4)}
                  </span>
                </div>
                <div className="h-80 sm:h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={roc_curve}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="fpr" stroke="#64748B" fontSize={11} label={{ value: 'False Positive Rate (FPR)', position: 'insideBottom', offset: -5 }} />
                      <YAxis dataKey="tpr" stroke="#64748B" fontSize={11} label={{ value: 'True Positive Rate (TPR)', angle: -90, position: 'insideLeft' }} />
                      <RechartsTooltip contentStyle={{ backgroundColor: '#07111F', borderColor: '#334155', borderRadius: '8px' }} />
                      <Line type="monotone" dataKey="tpr" name="Attention U-Net ROC" stroke="#22D3EE" strokeWidth={3} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Tab 4: Precision-Recall Curve */}
            {v1ActiveTab === 'pr' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">Precision-Recall (PR) Curve</h3>
                    <p className="text-xs text-slate-400">
                      Precision vs. Recall curve under extreme pixel class imbalance (Average Precision = {metrics.pr_auc.toFixed(4)}).
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-mono font-bold text-xs">
                    Average Precision: {metrics.pr_auc.toFixed(4)}
                  </span>
                </div>
                <div className="h-80 sm:h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={pr_curve}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="recall" stroke="#64748B" fontSize={11} label={{ value: 'Recall (Sensitivity)', position: 'insideBottom', offset: -5 }} />
                      <YAxis dataKey="precision" stroke="#64748B" fontSize={11} label={{ value: 'Precision', angle: -90, position: 'insideLeft' }} />
                      <RechartsTooltip contentStyle={{ backgroundColor: '#07111F', borderColor: '#334155', borderRadius: '8px' }} />
                      <Line type="monotone" dataKey="precision" name="Precision-Recall" stroke="#10B981" strokeWidth={3} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Tab 5: Confusion Matrix */}
            {v1ActiveTab === 'matrix' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6 animate-fadeIn">
                <div>
                  <h3 className="text-base font-bold text-white">Validation Confusion Matrix</h3>
                  <p className="text-xs text-slate-400">
                    Pixel-level confusion calculated from actual sensitivity ({metrics.sensitivity}%) and specificity ({metrics.specificity}%) on the 4 DRIVE validation images.
                  </p>
                </div>

                <div className="max-w-xl mx-auto overflow-hidden rounded-2xl border border-slate-700 bg-navy-950">
                  <table className="w-full text-center border-collapse">
                    <thead>
                      <tr className="bg-slate-900 border-b border-slate-800 text-xs text-slate-400">
                        <th className="p-4 text-left">Ground Truth \ Predicted</th>
                        <th className="p-4 text-emerald-400 font-bold">Predicted Vessel</th>
                        <th className="p-4 text-slate-300 font-bold">Predicted Background</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      <tr className="border-b border-slate-800">
                        <td className="p-4 font-bold text-emerald-400 text-left bg-slate-900/60 text-xs">
                          Actual Vessel
                        </td>
                        <td className="p-4 bg-emerald-950/30 font-mono text-emerald-300 font-bold">
                          {confusion_matrix.true_positive.toLocaleString()}
                          <span className="block text-[10px] text-emerald-500 font-normal">True Positive (TP)</span>
                        </td>
                        <td className="p-4 bg-rose-950/20 font-mono text-rose-300">
                          {confusion_matrix.false_negative.toLocaleString()}
                          <span className="block text-[10px] text-rose-400 font-normal">False Negative (FN)</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="p-4 font-bold text-slate-400 text-left bg-slate-900/60 text-xs">
                          Actual Background
                        </td>
                        <td className="p-4 bg-amber-950/20 font-mono text-amber-300">
                          {confusion_matrix.false_positive.toLocaleString()}
                          <span className="block text-[10px] text-amber-400 font-normal">False Positive (FP)</span>
                        </td>
                        <td className="p-4 bg-slate-900/40 font-mono text-slate-200 font-bold">
                          {confusion_matrix.true_negative.toLocaleString()}
                          <span className="block text-[10px] text-slate-400 font-normal">True Negative (TN)</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-center">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Precision</span>
                    <span className="text-white font-bold">{metrics.precision}%</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Sensitivity (Recall)</span>
                    <span className="text-white font-bold">{metrics.sensitivity}%</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Specificity</span>
                    <span className="text-white font-bold">{metrics.specificity}%</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Dice Score (F1)</span>
                    <span className="text-medical-cyan font-bold">{metrics.best_val_dice}%</span>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 6: 20 Test Images Vascular Comparison */}
            {v1ActiveTab === 'test_vascular' && test_vascular_images && test_summary && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-medical-cyan/30 space-y-8 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-2 h-2 rounded-full bg-medical-cyan" />
                      <span className="text-xs font-bold uppercase tracking-wider text-medical-cyan">
                        Independent Test Cohort (20 Images)
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">Vascular Biomarker Analysis Across 20 Test Images</h3>
                    <p className="text-xs text-slate-400">
                      Extracted directly from <code className="text-medical-teal font-mono">vascular_analysis.csv</code>. These 20 images represent independent prospective model inference without manual ground truth masks.
                    </p>
                  </div>

                  {/* Metric Selector Dropdown/Buttons */}
                  <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800 text-xs">
                    <Filter className="w-3.5 h-3.5 text-medical-teal ml-1" />
                    <select
                      value={selectedVascMetric}
                      onChange={(e) => setSelectedVascMetric(e.target.value)}
                      className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer pr-2"
                    >
                      <option value="vessel_density" className="bg-navy-950">Vessel Density (%)</option>
                      <option value="centerline_pixels" className="bg-navy-950">Centerline Pixels</option>
                      <option value="branching_points" className="bg-navy-950">Branching Points</option>
                      <option value="avg_width" className="bg-navy-950">Average Width (px)</option>
                      <option value="max_width" className="bg-navy-950">Maximum Width (px)</option>
                      <option value="avg_tortuosity" className="bg-navy-950">Average Tortuosity</option>
                      <option value="max_tortuosity" className="bg-navy-950">Maximum Tortuosity</option>
                    </select>
                  </div>
                </div>

                {/* Test Summary KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Cohort Mean Density</span>
                    <span className="text-xl font-bold font-mono text-medical-cyan">{test_summary.mean_density}%</span>
                    <span className="text-[10px] text-slate-500 block">Range: {test_summary.min_density}% &ndash; {test_summary.max_density}%</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Mean Centerline</span>
                    <span className="text-xl font-bold font-mono text-white">{test_summary.mean_centerline.toLocaleString()} px</span>
                    <span className="text-[10px] text-slate-500 block">Topological Length</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Mean Branching</span>
                    <span className="text-xl font-bold font-mono text-emerald-400">{test_summary.mean_branching_points} pts</span>
                    <span className="text-[10px] text-slate-500 block">Bifurcation Junctions</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Mean Vessel Caliber</span>
                    <span className="text-xl font-bold font-mono text-sky-400">{test_summary.mean_width} px</span>
                    <span className="text-[10px] text-slate-500 block">Euclidean Distance</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Mean Tortuosity</span>
                    <span className="text-xl font-bold font-mono text-amber-300">{test_summary.mean_tortuosity}</span>
                    <span className="text-[10px] text-slate-500 block">Arc-Chord Ratio</span>
                  </div>
                </div>

                {/* Interactive Bar Chart for the Selected Metric across all 20 Test Images */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    {vascMetricLabels[selectedVascMetric].label} across Images 01 &ndash; 20:
                  </h4>
                  <div className="h-72 sm:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={test_vascular_images}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                        <XAxis dataKey="image_id" stroke="#64748B" fontSize={11} label={{ value: 'Test Image ID', position: 'insideBottom', offset: -5 }} />
                        <YAxis stroke="#64748B" fontSize={11} unit={vascMetricLabels[selectedVascMetric].unit} />
                        <RechartsTooltip
                          contentStyle={{ backgroundColor: '#07111F', borderColor: '#334155', borderRadius: '8px' }}
                          formatter={(val: any) => [`${val} ${vascMetricLabels[selectedVascMetric].unit}`, vascMetricLabels[selectedVascMetric].label]}
                        />
                        <Bar
                          dataKey={selectedVascMetric}
                          fill={vascMetricLabels[selectedVascMetric].color}
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Complete Data Table of the 20 Images */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Tabular Telemetry Breakdown (20 DRIVE Test Images)
                  </h4>
                  <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-800 bg-navy-950">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 bg-slate-900 border-b border-slate-800 text-[11px] text-slate-400 font-mono">
                        <tr>
                          <th className="p-2.5 pl-4">Image ID</th>
                          <th className="p-2.5">Density (%)</th>
                          <th className="p-2.5">Centerline (px)</th>
                          <th className="p-2.5">Branches</th>
                          <th className="p-2.5">Avg Width (px)</th>
                          <th className="p-2.5">Max Width (px)</th>
                          <th className="p-2.5">Avg Tortuosity</th>
                          <th className="p-2.5 pr-4">Max Tortuosity</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850 font-mono text-slate-300">
                        {test_vascular_images.map((img) => (
                          <tr key={img.image_id} className="hover:bg-slate-900/60 transition-colors">
                            <td className="p-2.5 pl-4 font-bold text-medical-cyan">Patient {img.image_id}</td>
                            <td className="p-2.5">{img.vessel_density}%</td>
                            <td className="p-2.5">{img.centerline_pixels.toLocaleString()}</td>
                            <td className="p-2.5">{img.branching_points}</td>
                            <td className="p-2.5">{img.avg_width}</td>
                            <td className="p-2.5">{img.max_width}</td>
                            <td className="p-2.5">{img.avg_tortuosity}</td>
                            <td className="p-2.5 pr-4 text-amber-300">{img.max_tortuosity}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Explicit Distinction Notice */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 text-slate-300 text-xs flex items-start gap-3">
        <Info className="w-5 h-5 text-medical-teal flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-white font-bold">Rigor Notice: Validation Metrics vs. Clinical Diagnostic Accuracy</h4>
          <p className="leading-relaxed text-slate-400">
            {evaluation.comparison_summary?.rigor_statement || evaluation.test_set_notice}
          </p>
        </div>
      </div>
    </div>
  );
};
