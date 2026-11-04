import React, { useState, useRef } from 'react';
import { X, Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { apiRequest } from '../api/client';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      if (!name) {
        setName(selected.name.replace(/\.[^/.]+$/, ''));
      }
      setError(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dropped = e.dataTransfer.files[0];
      const ext = dropped.name.split('.').pop()?.toLowerCase();
      if (ext === 'xlsx' || ext === 'csv') {
        setFile(dropped);
        if (!name) {
          setName(dropped.name.replace(/\.[^/.]+$/, ''));
        }
        setError(null);
      } else {
        setError('Only .xlsx and .csv files are supported');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (name.trim()) {
        formData.append('name', name.trim());
      }

      await apiRequest('/api/lists/upload', {
        method: 'POST',
        body: formData,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-malt border border-turmeric/20 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-turmeric/15 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-turmeric/10 border border-turmeric/30 flex items-center justify-center text-turmeric">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-ghost">Upload Contacts List</h3>
              <p className="text-xs text-muted">Supports Excel (.xlsx) and CSV files up to 5 MB</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-ghost hover:bg-malt-raised transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-imperial/10 border border-imperial/30 text-imperial text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
              file
                ? 'border-turmeric bg-turmeric/5'
                : 'border-turmeric/20 hover:border-turmeric/40 bg-malt-dark/40'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".xlsx,.csv"
              className="hidden"
            />
            <div className="w-10 h-10 rounded-full bg-malt-raised border border-turmeric/20 flex items-center justify-center mx-auto text-turmeric mb-3">
              <Upload className="w-5 h-5" />
            </div>
            {file ? (
              <div className="space-y-1">
                <p className="text-sm font-medium text-ghost">{file.name}</p>
                <p className="text-xs text-muted font-mono">{(file.size / 1024).toFixed(1)} KB</p>
                <p className="text-[11px] text-turmeric pt-1">Click or drag another to replace</p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-sm font-medium text-ghost">Drag & drop your Excel or CSV here</p>
                <p className="text-xs text-muted">or click to browse from your computer</p>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-ghost block">List Name (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Bangalore AI Recruiters"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-sm focus:outline-none focus:border-turmeric"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-muted hover:text-ghost hover:bg-malt-raised transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading || !file}
              className="px-5 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all shadow-sm disabled:opacity-50"
            >
              {uploading ? 'Cleaning & Sorting...' : 'Upload & Clean Data'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

