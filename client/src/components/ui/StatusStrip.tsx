import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

interface StatusStripProps {
  todaySent?: number;
  dailyCap?: number;
  windowStart?: string;
  windowEnd?: string;
  isConnected?: boolean;
  isSmtp?: boolean;
}

export const StatusStrip: React.FC<StatusStripProps> = ({
  todaySent = 0,
  dailyCap = 70,
  windowStart = '19:00',
  windowEnd = '23:00',
  isConnected = false,
  isSmtp = false,
}) => {
  // Determine if right now is within the sending window (Asia/Kolkata IST)
  const isCurrentlyOpen = (() => {
    try {
      const now = new Date();
      // Get current hours & minutes in IST (UTC+5:30)
      const istString = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false });
      const [h, m] = istString.split(':').map(Number);
      const nowMinutes = h * 60 + m;

      const [startH, startM] = windowStart.split(':').map(Number);
      const [endH, endM] = windowEnd.split(':').map(Number);
      const startMin = startH * 60 + (startM || 0);
      const endMin = endH * 60 + (endM || 0);

      return nowMinutes >= startMin && nowMinutes < endMin;
    } catch {
      return false;
    }
  })();

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Postal Counter Status Strip: Enhanced OPEN/CLOSED & Today's Cap */}
      <div className="flex items-center h-9 rounded-xl border border-postal-strong bg-surface-2 px-3.5 shadow-sm">
        {/* Open/Closed indicator */}
        <div className="flex items-center gap-2">
          {isCurrentlyOpen ? (
            <>
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 ring-2 ring-emerald-400/20" />
              </span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 font-mono text-[10px] font-bold tracking-wider leading-none">
                OPEN
              </span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-faint shrink-0" />
              <span className="px-1.5 py-0.5 rounded bg-surface-3 border border-postal text-faint font-mono text-[10px] font-semibold tracking-wider leading-none">
                CLOSED
              </span>
            </>
          )}

          <span className="font-mono text-xs font-semibold text-ghost tracking-tight">
            {windowStart}–{windowEnd} <span className="text-[10px] font-mono text-muted font-normal">IST</span>
          </span>
        </div>

        {/* Vertical divider */}
        <span className="mx-3 h-4 w-px bg-postal-strong" aria-hidden="true" />

        {/* Quota counter */}
        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span className="text-faint text-[10px] uppercase tracking-wider font-medium">SENT TODAY</span>
          <span className="px-1.5 py-0.5 rounded bg-turmeric/10 border border-turmeric/20 text-turmeric font-bold tabular-nums text-xs leading-none">
            {todaySent}/{dailyCap}
          </span>
        </div>
      </div>

      {/* Enhanced Gmail Verified Badge / Mock Mode Hazard Strip */}
      <Link
        to="/settings"
        title={isConnected ? 'Verified Gmail Account Active — Click to manage in Settings' : 'Mock Mode Active — Click to connect Gmail'}
        className="transition-all hover:scale-[1.02] active:scale-[0.98]"
      >
        {isConnected ? (
          <span className="inline-flex items-center h-9 gap-2 px-3.5 rounded-xl border border-emerald-500/40 bg-emerald-950/70 hover:bg-emerald-900/80 shadow-sm transition-colors group">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider font-bold text-emerald-300 group-hover:text-emerald-200">
              {isSmtp ? 'GMAIL (APP PW)' : 'GMAIL (OAUTH)'}
            </span>
            <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5]" />
          </span>
        ) : (
          <span className="hazard-stripes inline-flex items-center h-9 gap-1.5 px-3.5 rounded-xl border border-warning/80 font-mono text-[10px] uppercase tracking-widest font-bold text-accent-ink shadow-sm">
            <span>⚠</span>
            <span>MOCK MODE</span>
          </span>
        )}
      </Link>
    </div>
  );
};
