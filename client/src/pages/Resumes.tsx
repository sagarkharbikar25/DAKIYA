import React, { useEffect, useState, useRef } from 'react';
import { Upload, FileCheck, Trash2, Download, Plus, X, AlertCircle } from 'lucide-react';
import { apiRequest } from '../api/client';

interface Resume {
  id: number;
  role_label: string;
  original_name: string;
  send_as_name: string;
  size_bytes: number;
  created_at: string;
}

export const Resumes: React.FC = () => {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [roleLabel, setRoleLabel] = useState('Backend');
  const [sendAsName, setSendAsName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchResumes = async () => {
    try {
      const data = await apiRequest<{ resumes: Resume[] }>('/api/resumes');
      setResumes(data.resumes || []);
    } catch (err) {
      console.error('Failed to load resumes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      if (!sendAsName) {
        setSendAsName(selected.name);
      }
      setError(null);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF resume file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('role_label', roleLabel.trim());
      formData.append('send_as_name', sendAsName.trim());

      await apiRequest('/api/resumes', {
        method: 'POST',
        body: formData,
      });

      setIsModalOpen(false);
      setFile(null);
      setSendAsName('');
      fetchResumes();
    } catch (err: any) {
      setError(err.message || 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this resume?')) return;
    try {
      await apiRequest(`/api/resumes/${id}`, { method: 'DELETE' });
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } catch (err: any) {
      alert('Failed to delete resume: ' + err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Resume Library</h3>
          <p className="text-sm text-muted">Upload and manage role-targeted PDF resumes (Backend, AI, Frontend...)</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Upload Resume</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-muted text-sm gap-2">
          <span className="w-2 h-2 rounded-full bg-turmeric animate-ping" />
          <span>Loading resumes...</span>
        </div>
      ) : resumes.length === 0 ? (
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-12 text-center space-y-3.5 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center mx-auto text-turmeric shadow-glow-sm">
            <FileCheck className="w-6 h-6 stroke-[1.8]" />
          </div>
          <h4 className="font-display text-base font-bold text-ghost">No resumes uploaded yet</h4>
          <p className="text-xs text-muted max-w-sm mx-auto font-medium">
            Upload PDF resumes with custom "send-as" names (e.g. Sagar_Kharbikar_Backend_Resume.pdf) for campaigns.
          </p>
          <div className="pt-2">
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 shadow-glow-sm"
            >
              <Upload className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Upload First Resume</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-5 hover:border-turmeric/40 hover:bg-malt-raised transition-all duration-200 space-y-4 relative group shadow-card"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-malt-raised border border-turmeric/20 flex items-center justify-center text-turmeric group-hover:bg-turmeric group-hover:text-malt-dark transition-colors">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-turmeric/10 text-turmeric border border-turmeric/25">
                      {resume.role_label}
                    </span>
                    <h4 className="font-display font-semibold text-ghost text-sm mt-1 line-clamp-1" title={resume.send_as_name}>
                      {resume.send_as_name}
                    </h4>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(resume.id)}
                  className="p-1.5 rounded-lg text-muted hover:text-imperial hover:bg-imperial/10 transition-colors"
                  title="Delete resume"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="text-xs text-muted space-y-1 pt-1 border-t border-turmeric/10 font-mono">
                <p className="truncate text-[11px]" title={resume.original_name}>
                  Original: {resume.original_name}
                </p>
                <div className="flex items-center justify-between text-[11px]">
                  <span>{(resume.size_bytes / 1024).toFixed(1)} KB</span>
                  <span>{new Date(resume.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={`/api/resumes/${resume.id}/file`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-malt-raised border border-turmeric/15 text-xs text-ghost hover:text-turmeric hover:border-turmeric/40 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Preview / Download PDF</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-malt border border-turmeric/20 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-turmeric/15 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-turmeric/10 border border-turmeric/30 flex items-center justify-center text-turmeric">
                  <FileCheck className="w-4 h-4" />
                </div>
                <h3 className="font-display text-lg font-bold text-ghost">Upload PDF Resume</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ghost hover:bg-malt-raised transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="p-6 space-y-4">
              {error && (
                <div className="p-3.5 rounded-xl bg-imperial/10 border border-imperial/30 text-imperial text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* PDF Picker */}
              <div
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
                  onChange={handleFileSelect}
                  accept=".pdf,application/pdf"
                  className="hidden"
                />
                <FileCheck className="w-8 h-8 text-turmeric mx-auto mb-2" />
                {file ? (
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-ghost">{file.name}</p>
                    <p className="text-xs text-muted font-mono">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-medium text-ghost">Select PDF resume</p>
                    <p className="text-xs text-muted">Up to 10 MB</p>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ghost block font-sans">Role Label</label>
                <input
                  type="text"
                  placeholder="e.g. Backend, Fullstack, AI/ML, DevOps"
                  value={roleLabel}
                  onChange={(e) => setRoleLabel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded bg-white border border-postal text-black text-xs font-mono focus:outline-none focus:ring-1 focus:ring-turmeric focus:border-turmeric placeholder:text-stone-500 shadow-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ghost block font-sans">Send As File Name (Seen by recruiter)</label>
                <input
                  type="text"
                  placeholder="e.g. Sagar_Kharbikar_Backend_Resume.pdf"
                  value={sendAsName}
                  onChange={(e) => setSendAsName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded bg-white border border-postal text-black text-xs font-mono focus:outline-none focus:ring-1 focus:ring-turmeric focus:border-turmeric placeholder:text-stone-500 shadow-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-turmeric/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm text-muted hover:text-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !file}
                  className="px-5 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all shadow-sm disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Save to Library'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
