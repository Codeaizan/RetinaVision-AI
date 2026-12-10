import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ChevronsLeftRight, ZoomIn } from 'lucide-react';

interface ImageComparisonSliderProps {
  originalImage: string;
  processedImage: string;
  originalLabel?: string;
  processedLabel?: string;
  heightClass?: string;
  onEnlarge?: () => void;
}

export const ImageComparisonSlider: React.FC<ImageComparisonSliderProps> = ({
  originalImage,
  processedImage,
  originalLabel = "Original Fundus",
  processedLabel = "AI Vascular Overlay",
  heightClass = "h-80 sm:h-96 md:h-[450px]",
  onEnlarge,
}) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.min(Math.max((x / rect.width) * 100, 0), 100);
    setSliderPosition(percentage);
  }, []);

  const handleMouseDown = () => setIsDragging(true);
  const handleTouchStart = () => setIsDragging(true);

  useEffect(() => {
    const handleMouseUp = () => setIsDragging(false);
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) handleMove(e.clientX);
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (isDragging && e.touches[0]) handleMove(e.touches[0].clientX);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, handleMove]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden select-none border border-slate-700/80 shadow-2xl bg-navy-950 group`}
    >
      {/* Background Layer: Processed (Overlay) */}
      <img
        src={processedImage}
        alt={processedLabel}
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
      />

      {/* Foreground Layer: Original Image (Clipped) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ width: `${sliderPosition}%` }}
      >
        <img
          src={originalImage}
          alt={originalLabel}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none max-w-none"
          style={{
            width: containerRef.current ? `${containerRef.current.clientWidth}px` : '100%',
            height: '100%',
          }}
        />
      </div>

      {/* Vertical Slider Handle Line */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-gradient-to-b from-medical-cyan via-white to-medical-teal cursor-ew-resize z-20"
        style={{ left: `${sliderPosition}%` }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-navy-900 border-2 border-medical-cyan shadow-glow-cyan flex items-center justify-center text-white cursor-ew-resize hover:scale-110 active:scale-95 transition-transform">
          <ChevronsLeftRight className="w-4 h-4 text-medical-cyan" />
        </div>
      </div>

      {/* Labels */}
      <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md bg-navy-950/80 backdrop-blur-md border border-slate-700/60 text-[11px] font-medium text-slate-200 pointer-events-none flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        {originalLabel}
      </div>

      <div className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-md bg-navy-950/80 backdrop-blur-md border border-slate-700/60 text-[11px] font-medium text-medical-cyan pointer-events-none flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-medical-cyan" />
        {processedLabel}
      </div>

      {/* Enlarge Button (if callback provided) */}
      {onEnlarge && (
        <button
          onClick={onEnlarge}
          className="absolute bottom-3 right-3 z-10 p-2 rounded-lg bg-navy-900/80 backdrop-blur-md border border-slate-700 hover:border-medical-cyan text-slate-300 hover:text-white transition-colors"
          title="Enlarge Comparison"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
