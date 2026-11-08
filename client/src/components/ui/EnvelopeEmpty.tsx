import React from 'react';

interface EnvelopeEmptyProps {
  headline: string;
  subline: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EnvelopeEmpty: React.FC<EnvelopeEmptyProps> = ({
  headline,
  subline,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`bg-surface rounded-lg border border-postal p-10 text-center flex flex-col items-center justify-center space-y-4 max-w-xl mx-auto my-6 shadow-postal-card ${className}`}
    >
      {/* Custom Postal SVG Illustration: Open envelope with miniature stamp & cancellation mark */}
      <div className="relative w-28 h-24 mb-2 select-none">
        <svg
          viewBox="0 0 112 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-md"
        >
          {/* Envelope Body */}
          <rect
            x="8"
            y="28"
            width="96"
            height="60"
            rx="4"
            fill="#342E16"
            stroke="rgba(255, 191, 11, 0.25)"
            strokeWidth="1.5"
          />

          {/* Open Flap (pointing upwards) */}
          <path
            d="M8 28 L56 2 L104 28"
            fill="#403819"
            stroke="rgba(255, 191, 11, 0.3)"
            strokeWidth="1.5"
          />

          {/* Inner Letter Paper Peeking Out */}
          <rect
            x="18"
            y="16"
            width="76"
            height="44"
            rx="2"
            fill="#F7F7FF"
            stroke="rgba(255, 191, 11, 0.2)"
            strokeWidth="1"
          />
          {/* Subtle text lines on the paper */}
          <line x1="28" y1="28" x2="65" y2="28" stroke="#B8B29A" strokeWidth="2" strokeLinecap="round" />
          <line x1="28" y1="36" x2="78" y2="36" stroke="#B8B29A" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
          <line x1="28" y1="44" x2="52" y2="44" stroke="#B8B29A" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />

          {/* Miniature Postage Stamp on bottom right of envelope body */}
          <rect
            x="76"
            y="48"
            width="18"
            height="22"
            rx="1"
            fill="#FFBF0B"
            stroke="#292411"
            strokeWidth="1"
            strokeDasharray="2 1"
          />
          <text
            x="85"
            y="62"
            textAnchor="middle"
            fill="#292411"
            fontSize="8"
            fontFamily="Fraunces, serif"
            fontWeight="bold"
          >
            डा
          </text>

          {/* Wavy Franking Lines crossing over the stamp */}
          <path
            d="M58 56 Q66 53 74 56 T90 56"
            stroke="#292411"
            strokeWidth="0.9"
            opacity="0.8"
          />
          <path
            d="M58 60 Q66 57 74 60 T90 60"
            stroke="#292411"
            strokeWidth="0.9"
            opacity="0.8"
          />

          {/* Lower Envelope Fold V-lines */}
          <path
            d="M8 88 L46 54 M104 88 L66 54"
            stroke="rgba(255, 191, 11, 0.18)"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Typography */}
      <div className="space-y-1.5 max-w-sm">
        <h4 className="font-display text-xl font-bold text-ghost tracking-tight">{headline}</h4>
        <p className="text-xs text-muted leading-relaxed font-sans">{subline}</p>
      </div>

      {/* Action Button */}
      {actionLabel && onAction && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onAction}
            className="px-5 py-2.5 rounded-lg bg-turmeric text-accent-ink font-semibold text-xs tracking-wide shadow-btn-pressed hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all cursor-pointer"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
};

