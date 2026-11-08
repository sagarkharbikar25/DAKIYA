import React from 'react';
import { Link } from 'react-router-dom';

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
    <div className="flex items-center gap-3">
      {/* Postal Counter Status Strip: OPEN/CLOSED 19:00-23:00 IST | SENT TODAY 0/70 */}
      <div className="flex items-center rounded border border-postal bg-surface px-3 py-1.5 font-mono text-[11px] text-muted shadow-sm select-none">
        <span className="flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isCurrentlyOpen ? 'bg-success' : 'bg-faint'
            }`}
          />
          <strong className={isCurrentlyOpen ? 'text-success font-semibold' : 'text-faint'}>
            {isCurrentlyOpen ? 'OPEN' : 'CLOSED'}
          </strong>
          <span className="text-text tracking-tight font-medium">
            {windowStart}–{windowEnd} IST
          </span>
        </span>

        <span className="mx-2.5 h-3 w-px bg-postal" aria-hidden="true" />

        <span className="flex items-center gap-1.5">
          <span className="text-faint uppercase text-[10px] tracking-wider">SENT TODAY</span>
          <strong className="text-turmeric tabular-nums font-semibold">
            {todaySent}/{dailyCap}
          </strong>
        </span>
      </div>

      {/* Mock Mode Hazard Strip or Gmail Verified Tag */}
      <Link
        to="/settings"
        title={isConnected ? 'Real Gmail Connected' : 'Mock Mode Active - Click to connect Gmail'}
        className="transition-transform hover:scale-102"
      >
        {isConnected ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-success/40 bg-success/10 font-mono text-[10px] uppercase tracking-wider font-semibold text-success">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            <span>{isSmtp ? 'GMAIL (APP PW)' : 'GMAIL (OAUTH)'}</span>
          </span>
        ) : (
          <span className="hazard-stripes inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-warning/80 font-mono text-[10px] uppercase tracking-widest font-bold text-accent-ink shadow-sm">
            <span>⚠</span>
            <span>MOCK MODE</span>
          </span>
        )}
      </Link>
    </div>
  );
};

