import React from 'react';
import { X, Download, ZoomIn } from 'lucide-react';

interface ImageModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  imageSrc: string;
  onClose: () => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({
  isOpen,
  title,
  subtitle,
  imageSrc,
  onClose,
}) => {
  if (!isOpen) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageSrc;
    link.download = `${title.toLowerCase().replace(/\s+/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-navy-950 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-navy-900/60">
          <div>
            <h3 className="text-base font-semibold text-white tracking-wide">{title}</h3>
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 hover:text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-medical-cyan" />
              Download PNG
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Image Display */}
        <div className="flex-1 overflow-auto p-6 flex items-center justify-center bg-navy-950/80">
          <img
            src={imageSrc}
            alt={title}
            className="max-w-full max-h-[70vh] object-contain rounded-lg border border-slate-800/80 shadow-lg"
          />
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800/80 bg-navy-900/40 flex items-center justify-between text-[11px] text-slate-400">
          <span>Native Attention U-Net Restored Resolution (565 &times; 584)</span>
          <span className="font-mono text-medical-teal">RetinaVision AI Telemetry</span>
        </div>
      </div>
    </div>
  );
};
