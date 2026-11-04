import React from 'react';
import { Upload, FileCheck } from 'lucide-react';

export const Resumes: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Resume Library</h3>
          <p className="text-sm text-muted">Upload PDF resumes labeled by role (Backend, AI, Frontend)</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all">
          <Upload className="w-4 h-4" />
          <span>Upload PDF Resume</span>
        </button>
      </div>

      <div className="bg-malt rounded-xl border border-turmeric/15 p-12 text-center space-y-3">
        <FileCheck className="w-10 h-10 text-turmeric/50 mx-auto" />
        <h4 className="font-display text-base font-semibold text-ghost">No resumes uploaded yet</h4>
        <p className="text-sm text-muted max-w-sm mx-auto">
          Upload PDF resumes with specific send-as names like "Sagar_Kharbikar_Backend_Resume.pdf".
        </p>
      </div>
    </div>
  );
};

