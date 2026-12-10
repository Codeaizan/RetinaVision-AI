import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, ShieldAlert, Cpu, Database, ExternalLink, GitBranch, BookOpen } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-navy-950 border-t border-slate-800/80 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand & Description */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-medical-teal/20 border border-medical-teal/40">
                <Eye className="w-5 h-5 text-medical-cyan" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                RetinaVision<span className="text-medical-teal">AI</span>
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed text-xs">
              Deep Learning Attention U-Net platform for fine retinal vessel segmentation and microvascular biomarker extraction, engineered for ophthalmologic screening research.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Academic Prototype &bull; PyTorch 2.14 Backend</span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-4">Navigation</h4>
            <ul className="space-y-2.5">
              <li>
                <Link to="/" className="hover:text-medical-cyan transition-colors">Home Overview</Link>
              </li>
              <li>
                <Link to="/analyze" className="hover:text-medical-cyan transition-colors">Retinal Analysis Dashboard</Link>
              </li>
              <li>
                <Link to="/research" className="hover:text-medical-cyan transition-colors">Research Paper & Methodology</Link>
              </li>
              <li>
                <Link to="/performance" className="hover:text-medical-cyan transition-colors">Model Metrics & Confusion Matrix</Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-medical-cyan transition-colors">Visual Pipeline Workflow</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-medical-cyan transition-colors">About & Clinical Relevance</Link>
              </li>
            </ul>
          </div>

          {/* Academic References */}
          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-4">Academic References</h4>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="https://arxiv.org/abs/1804.03999"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-medical-cyan transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-medical-teal" />
                  <span>Oktay et al. (Attention U-Net 2018)</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href="https://arxiv.org/abs/1505.04597"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-medical-cyan transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-medical-teal" />
                  <span>Ronneberger et al. (U-Net 2015)</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href="https://drive.isi.uu.nl/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-medical-cyan transition-colors"
                >
                  <Database className="w-3.5 h-3.5 text-medical-teal" />
                  <span>DRIVE Benchmark Dataset (Staal et al.)</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              </li>
            </ul>
          </div>

          {/* Technology Stack */}
          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-4">Core Technology Stack</h4>
            <div className="flex flex-wrap gap-1.5">
              {[
                'PyTorch 2.14',
                'FastAPI',
                'Attention U-Net',
                'React 18',
                'TypeScript',
                'Tailwind CSS',
                'OpenCV CLAHE',
                'Scikit-Image',
                'SciPy',
                'ReportLab PDF'
              ].map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-300 font-mono"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Academic Research Disclaimer Banner */}
        <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-800/40 text-amber-300/90 flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-8">
          <ShieldAlert className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-[11px] leading-relaxed">
            <strong className="text-amber-200">Academic Research Prototype:</strong> This application is developed strictly for academic research and educational evaluation on retinal vascular morphology. It is not an FDA-cleared or CE-marked medical device and must never be utilized for primary clinical diagnosis or patient triage without board-certified ophthalmologist review.
          </p>
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-slate-800/80 text-[11px] text-slate-400">
          <p>&copy; {new Date().getFullYear()} RetinaVision AI Research Project. All rights reserved.</p>
          <p className="mt-2 sm:mt-0 font-mono text-slate-400">
            DRIVE Validation Dice: 72.65% &bull; Epochs: 77 &bull; Input: 512 &times; 512 &times; 1
          </p>
        </div>
      </div>
    </footer>
  );
};
