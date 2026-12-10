import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number | null;
  unit?: string;
  icon: React.ReactNode;
  description: string;
  clinicalSignificance?: string;
  statusColor?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  icon,
  description,
  clinicalSignificance,
  statusColor = "text-medical-cyan"
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const displayValue = value === null || value === undefined ? "Not available" : value;

  return (
    <div className="relative glass-panel rounded-xl p-5 border border-slate-800/80 hover:border-slate-700/80 transition-all duration-200 group">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800 text-medical-teal group-hover:text-medical-cyan transition-colors">
            {icon}
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 group-hover:text-slate-300 transition-colors">
              {title}
            </span>
          </div>
        </div>

        {/* Tooltip Trigger */}
        <div className="relative">
          <button
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            onClick={() => setShowTooltip(!showTooltip)}
            className="text-slate-400 hover:text-slate-300 transition-colors p-1"
            aria-label="More information"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

          {/* Floating Tooltip */}
          {showTooltip && (
            <div className="absolute right-0 top-7 z-30 w-64 p-3 rounded-lg bg-navy-950 border border-slate-700 shadow-xl text-left pointer-events-none animate-fadeIn">
              <p className="text-xs text-slate-300 mb-1.5 font-medium">{description}</p>
              {clinicalSignificance && (
                <div className="pt-1.5 border-t border-slate-800">
                  <span className="text-[10px] uppercase tracking-wider text-medical-teal font-semibold block mb-0.5">
                    Research Relevance
                  </span>
                  <p className="text-[11px] text-slate-400 leading-snug">{clinicalSignificance}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Metric Value */}
      <div className="mt-4 flex items-baseline gap-1.5">
        <span className={`text-2xl font-bold tracking-tight ${statusColor}`}>
          {displayValue}
        </span>
        {unit && value !== null && (
          <span className="text-xs font-medium text-slate-400 font-mono">
            {unit}
          </span>
        )}
      </div>

      <p className="mt-2 text-[11px] text-slate-400 line-clamp-1">
        {description}
      </p>
    </div>
  );
};
