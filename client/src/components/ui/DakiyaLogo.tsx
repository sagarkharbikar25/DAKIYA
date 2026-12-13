import React from 'react';

interface DakiyaLogoProps {
  size?: number;
  className?: string;
  showTile?: boolean;
}

export const DakiyaLogo: React.FC<DakiyaLogoProps> = ({
  size = 44,
  className = '',
  showTile = false,
}) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {showTile ? (
        <div className="relative w-full h-full rounded-xl overflow-hidden border border-turmeric/30 bg-[#16140A] shadow-md flex items-center justify-center p-0.5 group">
          <div className="w-full h-full overflow-hidden rounded-lg flex items-center justify-center relative">
            <img
              src="/dakiya-bird-logo.jpg"
              alt="Dakiya Postal Falcon"
              className="w-[145%] h-[145%] max-w-none object-cover object-[center_16%] filter drop-shadow-[0_0_8px_rgba(255,191,11,0.35)] group-hover:scale-110 transition-transform duration-300"
            />
          </div>
          {/* Subtle warm golden corner accent */}
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-turmeric/80 shadow-sm pointer-events-none" />
        </div>
      ) : (
        <div className="w-full h-full overflow-hidden flex items-center justify-center relative">
          <img
            src="/dakiya-bird-logo.jpg"
            alt="Dakiya Postal Falcon"
            className="w-[145%] h-[145%] max-w-none object-cover object-[center_16%] filter drop-shadow-[0_0_10px_rgba(255,191,11,0.4)] hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
    </div>
  );
};
