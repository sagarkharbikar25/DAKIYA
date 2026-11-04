import React from 'react';
import { Plus, Bookmark } from 'lucide-react';

export const Subjects: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Subject Lines</h3>
          <p className="text-sm text-muted">Reusable subject lines with dynamic variable placeholders</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all">
          <Plus className="w-4 h-4" />
          <span>New Subject</span>
        </button>
      </div>

      <div className="bg-malt rounded-xl border border-turmeric/15 p-12 text-center space-y-3">
        <Bookmark className="w-10 h-10 text-turmeric/50 mx-auto" />
        <h4 className="font-display text-base font-semibold text-ghost">No subject lines yet</h4>
        <p className="text-sm text-muted max-w-sm mx-auto">
          Add role-targeted subjects such as "Application for {'{{role|Software Engineer}}'} - Sagar Kharbikar".
        </p>
      </div>
    </div>
  );
};

