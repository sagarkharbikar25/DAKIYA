import React from 'react';
import { History as HistoryIcon, Search } from 'lucide-react';

export const History: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Delivery History</h3>
          <p className="text-sm text-muted">Audited log of sent emails, errors, and manual reply statuses</p>
        </div>
      </div>

      <div className="bg-malt rounded-xl border border-turmeric/15 p-12 text-center space-y-3">
        <HistoryIcon className="w-10 h-10 text-turmeric/50 mx-auto" />
        <h4 className="font-display text-base font-semibold text-ghost">No delivery history yet</h4>
        <p className="text-sm text-muted max-w-sm mx-auto">
          Mails dispatched from campaigns will be permanently recorded here with thread IDs and timestamps.
        </p>
      </div>
    </div>
  );
};

