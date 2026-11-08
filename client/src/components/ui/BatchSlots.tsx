import React from 'react';

interface BatchSlotsProps {
  totalSlots?: number;
  sentCount?: number;
  isSending?: boolean;
  sendingIndex?: number;
  nextBatchCountdown?: string;
  className?: string;
}

export const BatchSlots: React.FC<BatchSlotsProps> = ({
  totalSlots = 10,
  sentCount = 0,
  isSending = false,
  sendingIndex = 0,
  nextBatchCountdown,
  className = '',
}) => {
  return (
    <div className={`space-y-3 bg-surface p-4 rounded-lg border border-postal ${className}`}>
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
          Current Batch Progress (10 mails)
        </span>
        {nextBatchCountdown && (
          <span className="font-mono text-xs text-muted">
            Next batch in <strong className="text-turmeric">{nextBatchCountdown}</strong>
          </span>
        )}
      </div>

      {/* 10 Envelope Slots */}
      <div className="grid grid-cols-10 gap-2">
        {Array.from({ length: totalSlots }).map((_, idx) => {
          const isSlotSent = idx < sentCount;
          const isSlotSending = isSending && idx === sendingIndex;

          return (
            <div
              key={idx}
              title={`Mail #${idx + 1}: ${
                isSlotSent ? 'Sent' : isSlotSending ? 'Dispatching...' : 'Pending'
              }`}
              className={`h-9 rounded flex items-center justify-center transition-all duration-200 select-none ${
                isSlotSent
                  ? 'bg-turmeric text-accent-ink border border-turmeric'
                  : isSlotSending
                  ? 'bg-turmeric/20 text-turmeric border-2 border-turmeric animate-sending'
                  : 'bg-surface-2 border border-postal text-faint'
              }`}
            >
              <svg width="18" height="14" viewBox="0 0 18 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect
                  x="0.75"
                  y="0.75"
                  width="16.5"
                  height="12.5"
                  rx="1.5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  fill={isSlotSent ? 'currentColor' : 'none'}
                />
                <path
                  d="M1.5 2 L9 8 L16.5 2"
                  stroke={isSlotSent ? '#292411' : 'currentColor'}
                  strokeWidth="1.2"
                />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
};

