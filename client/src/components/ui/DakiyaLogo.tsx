import React from 'react';

interface DakiyaLogoProps {
  size?: number;
  className?: string;
  showTile?: boolean;
}

export const DakiyaLogo: React.FC<DakiyaLogoProps> = ({
  size = 42,
  className = '',
  showTile = true,
}) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {showTile ? (
        <div className="relative w-full h-full rounded-xl overflow-hidden border border-turmeric/40 bg-[#16140A] shadow-md flex items-center justify-center p-0.5 group">
          <img
            src="/dakiya-bird-logo.jpg"
            alt="Dakiya"
            className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
          />
          {/* Subtle warm golden corner accent */}
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-turmeric/80 shadow-sm pointer-events-none" />
        </div>
      ) : (
        <img
          src="/dakiya-bird-logo.jpg"
          alt="Dakiya"
          className="w-full h-full object-contain rounded-lg"
        />
      )}
    </div>
  );
};
