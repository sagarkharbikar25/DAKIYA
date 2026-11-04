import React from 'react';
import { Clock, Pause, Play, Ban } from 'lucide-react';

export const Queue: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Sending Queue</h3>
          <p className="text-sm text-muted">Monitor in-flight batch sending, waiting delays, and controls</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            disabled
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-malt-raised border border-turmeric/15 text-muted text-xs font-medium cursor-not-allowed"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>Pause Queue</span>
          </button>
        </div>
      </div>

      <div className="bg-malt rounded-xl border border-turmeric/15 p-12 text-center space-y-3">
        <Clock className="w-10 h-10 text-turmeric/50 mx-auto" />
        <h4 className="font-display text-base font-semibold text-ghost">Queue is currently idle</h4>
        <p className="text-sm text-muted max-w-sm mx-auto">
          When a campaign is confirmed, active batches and countdowns will appear here in real-time.
        </p>
      </div>
    </div>
  );
};

