import React from 'react';

interface StampCardProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  showPerforations?: boolean;
}

export const StampCard: React.FC<StampCardProps> = ({
  children,
  className = '',
  innerClassName = '',
  showPerforations = true,
}) => {
  return (
    <div
      className={`relative bg-surface rounded-lg border border-postal-strong shadow-postal-card overflow-hidden group ${className}`}
      style={{
        /* Scalloped postage stamp edge effect using CSS mask */
        maskImage: showPerforations
          ? `radial-gradient(circle 4px at 0 50%, transparent 4px, black 4.5px),
             radial-gradient(circle 4px at 100% 50%, transparent 4px, black 4.5px),
             radial-gradient(circle 4px at 50% 0, transparent 4px, black 4.5px),
             radial-gradient(circle 4px at 50% 100%, transparent 4px, black 4.5px)`
          : undefined,
        maskSize: '100% 24px, 100% 24px, 24px 100%, 24px 100%',
        maskRepeat: 'repeat-y, repeat-y, repeat-x, repeat-x',
        maskComposite: 'intersect',
        WebkitMaskComposite: 'destination-in',
      }}
    >
      {/* Fallback perforated teeth border for all browser engines */}
      <div className="absolute inset-x-0 top-0 h-1.5 flex justify-between overflow-hidden pointer-events-none opacity-40">
        {Array.from({ length: 30 }).map((_, i) => (
          <span key={i} className="w-2 h-2 rounded-full bg-bg -translate-y-1 shrink-0" />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1.5 flex justify-between overflow-hidden pointer-events-none opacity-40">
        {Array.from({ length: 30 }).map((_, i) => (
          <span key={i} className="w-2 h-2 rounded-full bg-bg translate-y-1 shrink-0" />
        ))}
      </div>

      {/* Inner dashed stamp line */}
      <div
        className={`relative m-2.5 p-5 rounded border border-dashed border-turmeric/25 bg-surface-2/30 ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
};

