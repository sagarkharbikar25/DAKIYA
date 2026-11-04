import React from 'react';
import { Send, CheckCircle2, XCircle, MessageSquareQuote, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-malt p-5 rounded-xl border border-turmeric/15 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted uppercase tracking-wider">Sent (All Time)</span>
            <Send className="w-4 h-4 text-turmeric" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost">0</span>
            <span className="text-xs text-muted">mails</span>
          </div>
        </div>

        <div className="bg-malt p-5 rounded-xl border border-turmeric/15 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted uppercase tracking-wider">Today's Cap</span>
            <span className="text-xs font-mono text-turmeric font-semibold">Max 200</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost">0</span>
            <span className="text-xs text-muted">/ 200 sent</span>
          </div>
        </div>

        <div className="bg-malt p-5 rounded-xl border border-turmeric/15 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted uppercase tracking-wider">Success Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost">100%</span>
            <span className="text-xs text-emerald">0 failed</span>
          </div>
        </div>

        <div className="bg-malt p-5 rounded-xl border border-turmeric/15 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted uppercase tracking-wider">Replies Tracked</span>
            <MessageSquareQuote className="w-4 h-4 text-persian-light" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost">0</span>
            <span className="text-xs text-muted">replies</span>
          </div>
        </div>
      </div>

      {/* Active Campaign / Empty State Banner */}
      <div className="bg-malt rounded-xl border border-turmeric/15 p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-turmeric/10 border border-turmeric/30 flex items-center justify-center mx-auto text-turmeric">
          <Send className="w-6 h-6 stroke-[1.8]" />
        </div>
        <div className="max-w-md mx-auto space-y-1">
          <h3 className="font-display text-lg font-bold text-ghost">No Active Sending Campaign</h3>
          <p className="text-sm text-muted">
            Upload your contacts file, pick a template & resume, and start your cold outreach queue safely.
          </p>
        </div>
        <div>
          <Link
            to="/campaigns"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all shadow-sm"
          >
            <span>Create First Campaign</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

