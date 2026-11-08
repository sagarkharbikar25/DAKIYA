import React from 'react';

interface DakiyaLogoProps {
  size?: number;
  className?: string;
  showTile?: boolean;
}

export const DakiyaLogo: React.FC<DakiyaLogoProps> = ({
  size = 40,
  className = '',
  showTile = true,
}) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center shrink-0 select-none ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="dakiyaGoldGrad" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF2A3" />
            <stop offset="40%" stopColor="#FFBF0B" />
            <stop offset="100%" stopColor="#D98E00" />
          </linearGradient>

          <linearGradient id="dakiyaTileBg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#342E16" />
            <stop offset="100%" stopColor="#1C190C" />
          </linearGradient>
        </defs>

        {showTile && (
          <g>
            {/* Scalloped Postage Stamp Frame Base */}
            <rect
              x="2"
              y="2"
              width="44"
              height="44"
              rx="6"
              fill="url(#dakiyaTileBg)"
              stroke="rgba(255, 191, 11, 0.35)"
              strokeWidth="1.2"
            />

            {/* Stamp Perforations: Cutout dots on edges */}
            <circle cx="12" cy="2" r="1.5" fill="#16140A" />
            <circle cx="24" cy="2" r="1.5" fill="#16140A" />
            <circle cx="36" cy="2" r="1.5" fill="#16140A" />

            <circle cx="12" cy="46" r="1.5" fill="#16140A" />
            <circle cx="24" cy="46" r="1.5" fill="#16140A" />
            <circle cx="36" cy="46" r="1.5" fill="#16140A" />

            <circle cx="2" cy="14" r="1.5" fill="#16140A" />
            <circle cx="2" cy="24" r="1.5" fill="#16140A" />
            <circle cx="2" cy="34" r="1.5" fill="#16140A" />

            <circle cx="46" cy="14" r="1.5" fill="#16140A" />
            <circle cx="46" cy="24" r="1.5" fill="#16140A" />
            <circle cx="46" cy="34" r="1.5" fill="#16140A" />

            {/* Inner dashed stamp frame */}
            <rect
              x="6"
              y="6"
              width="36"
              height="36"
              rx="3"
              fill="none"
              stroke="rgba(255, 191, 11, 0.2)"
              strokeWidth="0.8"
              strokeDasharray="2 1.5"
            />
          </g>
        )}

        {/* The Origami Courier Swift (Geometric Paper Falcon & Letter Dart in Flight) */}
        <g id="origami-swift">
          {/* Main Left Wing / Envelope Facet */}
          <path
            d="M12 28L24 10L24 23L12 28Z"
            fill="url(#dakiyaGoldGrad)"
          />
          {/* Main Right Wing / Shaded Facet */}
          <path
            d="M36 28L24 10L24 23L36 28Z"
            fill="#D98E00"
          />
          {/* Center Keel / Glider Fold */}
          <path
            d="M24 10L24 37L20 31L24 23Z"
            fill="#FFF2A3"
            opacity="0.9"
          />
          <path
            d="M24 10L24 37L28 31L24 23Z"
            fill="#9E6700"
            opacity="0.9"
          />
          {/* Aerodynamic Forward Apex Beacon */}
          <circle cx="24" cy="14" r="1.2" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
};
