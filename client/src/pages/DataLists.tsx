import React from 'react';
import { Upload, TableProperties } from 'lucide-react';

export const DataLists: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Data Lists</h3>
          <p className="text-sm text-muted">Upload and manage Excel (.xlsx) and CSV contact lists</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all">
          <Upload className="w-4 h-4" />
          <span>Upload Excel / CSV</span>
        </button>
      </div>

      <div className="bg-malt rounded-xl border border-turmeric/15 p-12 text-center space-y-3">
        <TableProperties className="w-10 h-10 text-turmeric/50 mx-auto" />
        <h4 className="font-display text-base font-semibold text-ghost">No data lists uploaded yet</h4>
        <p className="text-sm text-muted max-w-sm mx-auto">
          Upload spreadsheets containing contacts. Dakiya auto-cleans typos, removes duplicates, and sorts A–Z by name.
        </p>
      </div>
    </div>
  );
};
