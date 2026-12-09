import { useState } from 'react';

interface PitchImageProps {
  src: string;
  alt: string;
  pitchName: string;
  formatLabel?: string;
  className?: string;
}

export function PitchImage({ src, alt, pitchName, formatLabel, className = '' }: PitchImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#163022] via-[#1B4332] to-[#111815] flex flex-col items-center justify-center p-6 text-white ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 240 150"
          className="w-40 h-24 text-white/25 mb-2"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="10" y="10" width="220" height="130" rx="2" />
          <line x1="120" y1="10" x2="120" y2="140" />
          <circle cx="120" cy="75" r="24" />
          <rect x="10" y="42" width="32" height="66" />
          <rect x="198" y="42" width="32" height="66" />
        </svg>
        <span className="font-display text-sm font-medium text-white/90 text-center">
          {pitchName}
        </span>
        {formatLabel ? (
          <span className="font-mono text-xs text-white/60 mt-0.5">{formatLabel}</span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
