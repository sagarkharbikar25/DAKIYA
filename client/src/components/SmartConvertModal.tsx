import React, { useState, useRef } from 'react';
import { X, Upload, FileText, Download, Check, Trash2, Plus, AlertCircle, Sparkles } from 'lucide-react';
import { apiRequest } from '../api/client';

interface ExtractedContact {
  id: string;
  name: string;
  email: string;
  company: string;
  role: string;
}

interface SmartConvertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const SmartConvertModal: React.FC<SmartConvertModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [listName, setListName] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Extracted contacts state
  const [contacts, setContacts] = useState<ExtractedContact[]>([]);
  const [stats, setStats] = useState<{ total: number; duplicates: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFile = async (selected: File) => {
    setFile(selected);
    setError(null);
    setExtracting(true);

    const baseName = selected.name.replace(/\.[^/.]+$/, '');
    setListName(baseName);

    try {
      const formData = new FormData();
      formData.append('file', selected);

      const res = await apiRequest<{
        success: boolean;
        fileName: string;
        totalEmailsFound: number;
        duplicatesRemoved: number;
        contacts: ExtractedContact[];
      }>('/api/convert/extract', {
        method: 'POST',
        body: formData,
      });

      if (res.contacts.length === 0) {
        setError('No valid email addresses were found in this document. Please check the file.');
      } else {
        setContacts(res.contacts);
        setStats({
          total: res.totalEmailsFound,
          duplicates: res.duplicatesRemoved,
        });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to extract contacts from file.');
    } finally {
      setExtracting(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const updateContact = (id: string, field: keyof ExtractedContact, value: string) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const removeContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  const addContact = () => {
    setContacts(prev => [
      {
        id: `c_manual_${Date.now()}`,
        name: 'New Contact',
        email: '',
        company: '',
        role: '',
      },
      ...prev,
    ]);
  };

  // 1. Download as Excel (.xlsx)
  const handleDownloadExcel = async () => {
    if (contacts.length === 0) return;
    setDownloading(true);
    try {
      // Need session token header for API
      const sessionData = await apiRequest<{ token: string }>('/api/session');
      const response = await fetch('/api/convert/export-excel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-dakiya-session': sessionData.token,
        },
        body: JSON.stringify({
          contacts,
          filename: `${listName || 'dakiya_contacts'}.xlsx`,
        }),
      });

      if (!response.ok) throw new Error('Failed to generate Excel file');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${listName || 'dakiya_contacts'}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      setError(err.message || 'Failed to download Excel file');
    } finally {
      setDownloading(false);
    }
  };

  // 2. Save as Dakiya Data List
  const handleSaveDataList = async () => {
    if (!listName.trim()) {
      setError('Please provide a name for this list.');
      return;
    }
    if (contacts.length === 0) {
      setError('No contacts to save.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await apiRequest('/api/convert/save-list', {
        method: 'POST',
        body: JSON.stringify({
          name: listName.trim(),
          contacts,
        }),
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save data list.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border border-postal-strong rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-postal flex items-center justify-between bg-surface-2/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-turmeric/15 border border-turmeric/30 flex items-center justify-center text-turmeric shadow-sm">
              <Sparkles className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-ghost">
                Document-to-Excel Converter & Importer
              </h3>
              <p className="text-xs text-muted">
                Extract contacts from PDF, Word (.docx), or Text files into clean Excel & Dakiya Lists
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-ghost hover:bg-surface-3 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Upload / Drop Area */}
          {!file && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-postal hover:border-turmeric/60 rounded-2xl p-10 text-center cursor-pointer transition-all bg-surface-2/30 hover:bg-surface-2/60 group"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.csv,.xlsx"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              <div className="w-14 h-14 rounded-2xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center mx-auto text-turmeric mb-4 group-hover:scale-105 transition-transform">
                <Upload className="w-7 h-7 stroke-[2]" />
              </div>
              <h4 className="font-display text-base font-bold text-ghost">
                Drop your PDF, Word (.docx), or Text file here
              </h4>
              <p className="text-xs text-muted mt-1 max-w-md mx-auto">
                Dakiya will automatically scan the document, parse names, emails, and company domains, and format them into an Excel table.
              </p>
              <div className="flex items-center justify-center gap-2 mt-4 text-[10px] font-mono uppercase tracking-wider text-faint">
                <span className="px-2 py-0.5 rounded bg-surface-3 border border-postal">.PDF</span>
                <span className="px-2 py-0.5 rounded bg-surface-3 border border-postal">.DOCX</span>
                <span className="px-2 py-0.5 rounded bg-surface-3 border border-postal">.TXT</span>
                <span className="px-2 py-0.5 rounded bg-surface-3 border border-postal">.CSV</span>
                <span className="px-2 py-0.5 rounded bg-surface-3 border border-postal">.XLSX</span>
              </div>
            </div>
          )}

          {/* Loading Extraction State */}
          {extracting && (
            <div className="p-12 text-center space-y-3 bg-surface-2/30 rounded-2xl border border-postal">
              <div className="w-8 h-8 rounded-full border-2 border-turmeric border-t-transparent animate-spin mx-auto" />
              <p className="text-sm font-display font-medium text-ghost">
                Extracting contacts from {file?.name}...
              </p>
              <p className="text-xs text-muted">
                Parsing text, detecting names, and filtering email domains
              </p>
            </div>
          )}

          {/* Extracted Contacts Table & Controls */}
          {contacts.length > 0 && !extracting && (
            <div className="space-y-4">
              {/* Stats & List Name bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-2 border border-postal">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-faint uppercase">List Name:</span>
                    <input
                      type="text"
                      value={listName}
                      onChange={(e) => setListName(e.target.value)}
                      className="px-2.5 py-1 rounded bg-white text-black font-medium text-xs border border-postal focus:outline-none focus:ring-1 focus:ring-turmeric w-60"
                      placeholder="e.g. Placement Leads 2026"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold">
                    ✓ {contacts.length} Contacts Ready
                  </span>
                  {stats && stats.duplicates > 0 && (
                    <span className="px-2 py-1 rounded bg-warning/10 border border-warning/20 text-warning">
                      {stats.duplicates} Duplicates Cleaned
                    </span>
                  )}
                  <button
                    onClick={addContact}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-3 hover:bg-surface-2 border border-postal text-ghost text-xs transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Row</span>
                  </button>
                  <button
                    onClick={() => {
                      setFile(null);
                      setContacts([]);
                      setStats(null);
                    }}
                    className="text-xs text-muted hover:text-danger ml-1"
                  >
                    Upload Another
                  </button>
                </div>
              </div>

              {/* Editable Table */}
              <div className="border border-postal rounded-xl overflow-hidden max-h-[360px] overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-surface-3 border-b border-postal font-mono text-[11px] text-muted uppercase tracking-wider select-none">
                    <tr>
                      <th className="py-2.5 px-3 w-10">#</th>
                      <th className="py-2.5 px-3 w-1/4">Name</th>
                      <th className="py-2.5 px-3 w-1/3">Email</th>
                      <th className="py-2.5 px-3 w-1/4">Company</th>
                      <th className="py-2.5 px-3">Role</th>
                      <th className="py-2.5 px-3 w-12 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-postal/40 font-mono">
                    {contacts.map((c, idx) => (
                      <tr key={c.id} className="hover:bg-surface-2/50 transition-colors">
                        <td className="py-2 px-3 text-faint tabular-nums">{idx + 1}</td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={c.name}
                            onChange={(e) => updateContact(c.id, 'name', e.target.value)}
                            className="w-full px-2 py-1 rounded bg-surface-2 hover:bg-white focus:bg-white text-ghost hover:text-black focus:text-black border border-transparent focus:border-turmeric focus:outline-none transition-colors"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="email"
                            value={c.email}
                            onChange={(e) => updateContact(c.id, 'email', e.target.value)}
                            className="w-full px-2 py-1 rounded bg-surface-2 hover:bg-white focus:bg-white text-ghost hover:text-black focus:text-black border border-transparent focus:border-turmeric focus:outline-none transition-colors font-mono"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={c.company}
                            placeholder="Optional"
                            onChange={(e) => updateContact(c.id, 'company', e.target.value)}
                            className="w-full px-2 py-1 rounded bg-surface-2 hover:bg-white focus:bg-white text-ghost hover:text-black focus:text-black border border-transparent focus:border-turmeric focus:outline-none transition-colors"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={c.role}
                            placeholder="Optional"
                            onChange={(e) => updateContact(c.id, 'role', e.target.value)}
                            className="w-full px-2 py-1 rounded bg-surface-2 hover:bg-white focus:bg-white text-ghost hover:text-black focus:text-black border border-transparent focus:border-turmeric focus:outline-none transition-colors"
                          />
                        </td>
                        <td className="py-1.5 px-2 text-center">
                          <button
                            onClick={() => removeContact(c.id)}
                            className="p-1 rounded text-faint hover:text-danger hover:bg-danger/10 transition-colors"
                            title="Remove contact"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-postal bg-surface-2/80 flex items-center justify-between shrink-0">
          <div className="text-xs text-muted">
            {contacts.length > 0 ? (
              <span>Ready to save or export {contacts.length} extracted contacts.</span>
            ) : (
              <span>Upload any document above to begin conversion.</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-postal hover:bg-surface-3 text-muted hover:text-ghost text-xs font-semibold transition-colors"
            >
              Cancel
            </button>

            {contacts.length > 0 && (
              <>
                {/* Download as Excel */}
                <button
                  type="button"
                  onClick={handleDownloadExcel}
                  disabled={downloading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-turmeric/40 bg-turmeric/10 hover:bg-turmeric/20 text-turmeric text-xs font-semibold transition-all"
                >
                  <Download className="w-4 h-4 stroke-[2]" />
                  <span>{downloading ? 'Generating...' : 'Download .xlsx'}</span>
                </button>

                {/* Save to Dakiya List */}
                <button
                  type="button"
                  onClick={handleSaveDataList}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-turmeric hover:brightness-105 active:scale-[0.98] text-accent-ink text-xs font-bold transition-all shadow-sm"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>{saving ? 'Saving...' : 'Save as Data List'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

