import React from 'react';
import { Plus, FileText } from 'lucide-react';

export const Templates: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Email Templates</h3>
          <p className="text-sm text-muted">Plain-text mail templates with dynamic variables</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all">
          <Plus className="w-4 h-4" />
          <span>New Template</span>
        </button>
      </div>

      <div className="bg-malt rounded-xl border border-turmeric/15 p-12 text-center space-y-3">
        <FileText className="w-10 h-10 text-turmeric/50 mx-auto" />
        <h4 className="font-display text-base font-semibold text-ghost">No templates yet</h4>
        <p className="text-sm text-muted max-w-sm mx-auto">
          Create cold outreach and follow-up templates using variables like {'{{first_name}}'} and {'{{company}}'}.
        </p>
      </div>
    </div>
  );
};

