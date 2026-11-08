import React from 'react';

interface PostmarkBadgeProps {
  variant?: 'watermark' | 'sent' | 'failed' | 'replied' | 'uncertain';
  label?: string;
  sublabel?: string;
  className?: string;
  date?: string;
}

export const PostmarkBadge: React.FC<PostmarkBadgeProps> = ({
  variant = 'watermark',
  label,
  sublabel,
  className = '',
  date,
}) => {
  if (variant === 'watermark') {
    return (
      <div
        className={`pointer-events-none select-none -rotate-[8deg] opacity-[0.14] text-turmeric ${className}`}
        aria-hidden="true"
      >
        <svg
          width="130"
          height="130"
          viewBox="0 0 130 130"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer circle */}
          <circle cx="65" cy="65" r="62" stroke="currentColor" strokeWidth="2" strokeDasharray="6 3" />
          {/* Inner concentric ring */}
          <circle cx="65" cy="65" r="48" stroke="currentColor" strokeWidth="1.2" />
          {/* Inner center ring */}
          <circle cx="65" cy="65" r="34" stroke="currentColor" strokeWidth="0.8" />
          {/* Center text / date */}
          <text
            x="65"
            y="58"
            textAnchor="middle"
            fill="currentColor"
            fontSize="8.5"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="bold"
            letterSpacing="1.2"
          >
            {label || 'DAKIYA RMS'}
          </text>
          <text
            x="65"
            y="70"
            textAnchor="middle"
            fill="currentColor"
            fontSize="7"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.8"
          >
            {date || 'DELIVERY DIV'}
          </text>
          <text
            x="65"
            y="81"
            textAnchor="middle"
            fill="currentColor"
            fontSize="6.5"
            fontFamily="JetBrains Mono, monospace"
          >
            ★ POSTAGE PAID ★
          </text>
        </svg>
      </div>
    );
  }

  // Sent badge: circular green postmark stamp ring
  if (variant === 'sent') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-success/40 bg-success/10 text-success text-[11px] font-mono tracking-tight font-medium -rotate-1 ${className}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-success ring-2 ring-success/20 animate-stamp-down" />
        <span>{label || 'SENT'}</span>
      </span>
    );
  }

  // Failed badge: red outlined box
  if (variant === 'failed') {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border border-danger text-danger bg-danger/10 text-[10px] font-mono tracking-wider font-semibold uppercase ${className}`}
      >
        <span>✕</span>
        <span>{label || 'FAILED'}</span>
      </span>
    );
  }

  // Replied badge: Persian chip
  if (variant === 'replied') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#27187E] text-[#C9C2FF] border border-[#C9C2FF]/30 text-[11px] font-mono font-medium ${className}`}
      >
        <span>↩</span>
        <span>{label || 'REPLIED'}</span>
      </span>
    );
  }

  // Uncertain badge: orange dashed border
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-dashed border-warning text-warning bg-warning/10 text-[10px] font-mono tracking-wider font-medium uppercase ${className}`}
    >
      <span>⚠</span>
      <span>{label || 'UNCERTAIN'}</span>
    </span>
  );
};

