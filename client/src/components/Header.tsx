import React from 'react';
import { Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  return (
    <header className="h-16 border-b border-turmeric/15 px-8 flex items-center justify-between bg-malt/50 backdrop-blur-sm shrink-0">
      <div>
        <h2 className="font-display text-xl font-bold text-ghost tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        {/* Sending Window Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-malt-raised border border-turmeric/15 text-xs text-muted">
          <Clock className="w-3.5 h-3.5 text-turmeric" />
          <span>Window: <strong className="text-ghost font-mono">19:00 – 23:00 IST</strong></span>
        </div>

        {/* Daily Cap Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-malt-raised border border-turmeric/15 text-xs text-muted">
          <span>Today:</span>
          <strong className="text-turmeric font-mono">0 / 200</strong>
        </div>

        {/* Gmail Status */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-malt-raised border border-turmeric/15 text-xs text-muted">
          <AlertCircle className="w-3.5 h-3.5 text-warning" />
          <span>Gmail: <span className="text-warning font-medium">Dev Mode</span></span>
        </div>
      </div>
    </header>
  );
};

