import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  FileCheck,
  Send,
  Edit3,
  Check,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  X,
  Mail,
} from 'lucide-react';
import { apiRequest } from '../../api/client';

interface RecipientPreview {
  id: number;
  contact_id: number;
  position: number;
  name: string;
  email: string;
  subject: string;
  body: string;
  html: string;
  subject_override?: string;
  body_override?: string;
  has_override: boolean;
  missing_variables: string[];
  attachment?: { send_as_name: string; size_bytes: number } | null;
}

interface StepPreviewProps {
  campaignId: number;
  onBack: () => void;
  onNext: () => void;
}

export const StepPreview: React.FC<StepPreviewProps> = ({ campaignId, onBack, onNext }) => {
  const [recipients, setRecipients] = useState<RecipientPreview[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // Override modal
  const [isOverrideOpen, setIsOverrideOpen] = useState(false);
  const [overrideSubject, setOverrideSubject] = useState('');
  const [overrideBody, setOverrideBody] = useState('');
  const [savingOverride, setSavingOverride] = useState(false);

  // Test mail modal
  const [isTestMailOpen, setIsTestMailOpen] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [sendingTest, setSendingTest] = useState(false);
  const [testSuccessMessage, setTestSuccessMessage] = useState<string | null>(null);

  const fetchPreviews = async () => {
    try {
      const data = await apiRequest<{ recipients: RecipientPreview[] }>(
        `/api/campaigns/${campaignId}/recipients-preview`
      );
      setRecipients(data.recipients || []);
    } catch (err: any) {
      alert('Failed to load recipient previews: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreviews();
  }, [campaignId]);

  const current = recipients[currentIndex];

  const handleOpenOverride = () => {
    if (!current) return;
    setOverrideSubject(current.subject_override || current.subject);
    setOverrideBody(current.body_override || current.body);
    setIsOverrideOpen(true);
  };

  const handleSaveOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    setSavingOverride(true);
    try {
      await apiRequest(`/api/campaigns/${campaignId}/recipients/${current.id}/override`, {
        method: 'PUT',
        body: JSON.stringify({
          subject_override: overrideSubject.trim(),
          body_override: overrideBody.trim(),
        }),
      });
      setIsOverrideOpen(false);
      fetchPreviews();
    } catch (err: any) {
      alert('Failed to save override: ' + err.message);
    } finally {
      setSavingOverride(false);
    }
  };

  const handleClearOverride = async () => {
    if (!current) return;
    try {
      await apiRequest(`/api/campaigns/${campaignId}/recipients/${current.id}/override`, {
        method: 'PUT',
        body: JSON.stringify({ subject_override: null, body_override: null }),
      });
      setIsOverrideOpen(false);
      fetchPreviews();
    } catch (err: any) {
      alert('Failed to clear override: ' + err.message);
    }
  };

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testEmail.trim() || !current) return;

    setSendingTest(true);
    try {
      const data = await apiRequest<{ message: string }>(`/api/campaigns/${campaignId}/test-send`, {
        method: 'POST',
        body: JSON.stringify({ recipient_id: current.id, test_email: testEmail.trim() }),
      });
      setTestSuccessMessage(data.message);
      setTimeout(() => {
        setTestSuccessMessage(null);
        setIsTestMailOpen(false);
      }, 2500);
    } catch (err: any) {
      alert('Failed to send test mail: ' + err.message);
    } finally {
      setSendingTest(false);
    }
  };

  const jumpToNextWarning = () => {
    const nextIdx = recipients.findIndex(
      (r, idx) => idx > currentIndex && r.missing_variables.length > 0
    );
    if (nextIdx !== -1) {
      setCurrentIndex(nextIdx);
    } else {
      const wrapIdx = recipients.findIndex((r) => r.missing_variables.length > 0);
      if (wrapIdx !== -1) setCurrentIndex(wrapIdx);
      else alert('No recipients have missing variable warnings!');
    }
  };

  const hasAnyMissingVars = recipients.some((r) => r.missing_variables.length > 0);

  if (loading) {
    return <div className="text-muted text-sm py-12 text-center">Rendering recipient emails...</div>;
  }

  if (recipients.length === 0) {
    return (
      <div className="bg-malt rounded-xl border border-turmeric/15 p-12 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-turmeric/50 mx-auto" />
        <h4 className="font-display font-bold text-base text-ghost">No Recipients Selected</h4>
        <p className="text-xs text-muted">Please go back to Step 2 and select at least one contact.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-xs"
        >
          Back to Select People
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-6xl mx-auto h-[calc(100vh-10.5rem)] flex flex-col">
      <div className="flex-1 grid grid-cols-12 gap-5 min-h-0">
        {/* Left: People Carousel List */}
        <div className="col-span-4 bg-malt rounded-xl border border-turmeric/15 flex flex-col overflow-hidden">
          <div className="p-3.5 border-b border-turmeric/10 flex items-center justify-between shrink-0">
            <span className="text-xs font-mono text-muted uppercase">
              Recipients ({currentIndex + 1} of {recipients.length})
            </span>
            {hasAnyMissingVars && (
              <button
                onClick={jumpToNextWarning}
                className="text-[10px] text-imperial hover:underline flex items-center gap-1 font-mono font-medium"
              >
                <AlertCircle className="w-3 h-3" /> Jump to Warning
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-turmeric/10 p-2 space-y-1">
            {recipients.map((r, idx) => {
              const isCurrent = idx === currentIndex;
              const hasWarning = r.missing_variables.length > 0;

              return (
                <button
                  key={r.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-full text-left p-3 rounded-lg transition-all flex items-center justify-between gap-2 ${
                    isCurrent
                      ? 'bg-malt-raised border border-turmeric/30 text-ghost shadow-sm'
                      : 'text-muted hover:text-ghost hover:bg-malt-hover/40'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-mono text-muted w-5 shrink-0">
                        {idx + 1}.
                      </span>
                      <h5 className="font-medium text-xs truncate text-ghost">{r.name}</h5>
                    </div>
                    <p className="text-[11px] text-muted truncate pl-6 font-mono">{r.email}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {r.has_override && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-turmeric/15 text-turmeric border border-turmeric/20">
                        Edited
                      </span>
                    )}
                    {hasWarning ? (
                      <span className="w-2.5 h-2.5 rounded-full bg-imperial animate-ping" title="Missing required variables!" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-emerald" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Rendered Mail View */}
        <div className="col-span-8 bg-malt rounded-xl border border-turmeric/15 flex flex-col min-h-0 overflow-hidden">
          {/* Top Mail Bar */}
          <div className="p-4 border-b border-turmeric/10 bg-malt-raised/40 space-y-2.5 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted w-14">To:</span>
                <span className="text-xs font-semibold text-ghost">{current.name}</span>
                <span className="text-xs text-muted font-mono">&lt;{current.email}&gt;</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsTestMailOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-malt-raised border border-turmeric/20 text-xs text-ghost hover:text-turmeric hover:border-turmeric/40 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-turmeric" />
                  <span>Send Test to Me</span>
                </button>

                <button
                  onClick={handleOpenOverride}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-turmeric text-malt-dark font-medium text-xs hover:brightness-105 transition-all shadow-sm"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{current.has_override ? 'Edit Override' : 'Edit This Mail Only'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted w-14">Subject:</span>
              <span className="text-xs font-semibold text-turmeric font-sans flex-1 truncate">
                {current.subject}
              </span>
            </div>

            {current.attachment && (
              <div className="flex items-center gap-2 pt-1 border-t border-turmeric/10">
                <span className="text-xs text-muted w-14">Attach:</span>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-malt-raised border border-turmeric/20 text-[11px] text-ghost font-mono">
                  <FileCheck className="w-3.5 h-3.5 text-turmeric" />
                  <span>{current.attachment.send_as_name}</span>
                  <span className="text-muted">({(current.attachment.size_bytes / 1024).toFixed(0)} KB)</span>
                </div>
              </div>
            )}
          </div>

          {/* Missing Variables Warning Banner */}
          {current.missing_variables.length > 0 && (
            <div className="p-3 bg-imperial/10 border-b border-imperial/20 text-imperial text-xs flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  Missing required variables without fallbacks: <strong>{current.missing_variables.join(', ')}</strong>
                </span>
              </div>
              <button
                onClick={handleOpenOverride}
                className="text-[11px] font-semibold underline hover:brightness-125"
              >
                Provide Fallback via Override
              </button>
            </div>
          )}

          {/* Email Body */}
          <div className="flex-1 p-6 overflow-y-auto bg-malt-dark/30 font-sans text-xs text-ghost leading-relaxed whitespace-pre-wrap selection:bg-turmeric selection:text-malt-dark">
            {current.body}
          </div>

          {/* Bottom Navigator */}
          <div className="p-3 border-t border-turmeric/10 bg-malt-raised/20 flex items-center justify-between text-xs text-muted shrink-0">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="flex items-center gap-1 px-3 py-1 rounded bg-malt-raised text-ghost disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Person</span>
            </button>

            <span>
              Person <strong>{currentIndex + 1}</strong> of <strong>{recipients.length}</strong>
            </span>

            <button
              onClick={() => setCurrentIndex((prev) => Math.min(recipients.length - 1, prev + 1))}
              disabled={currentIndex === recipients.length - 1}
              className="flex items-center gap-1 px-3 py-1 rounded bg-malt-raised text-ghost disabled:opacity-40"
            >
              <span>Next Person</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between shrink-0 pt-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-xs text-ghost hover:text-turmeric transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to People Selection</span>
        </button>

        <button
          onClick={onNext}
          className="inline-flex items-center gap-2 px-6 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-xs hover:brightness-105 transition-all shadow-sm"
        >
          <span>Proceed to Schedule & Limits</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Override Modal */}
      {isOverrideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-malt border border-turmeric/20 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-turmeric/15 flex items-center justify-between">
              <div>
                <h4 className="font-display font-bold text-base text-ghost">
                  Customize Email for {current.name}
                </h4>
                <p className="text-xs text-muted">Overrides template for this specific recipient only.</p>
              </div>
              <button onClick={() => setIsOverrideOpen(false)} className="text-muted hover:text-ghost">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOverride} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-ghost block">Subject Line Override</label>
                <input
                  type="text"
                  value={overrideSubject}
                  onChange={(e) => setOverrideSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-xs focus:outline-none focus:border-turmeric"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-ghost block">Body Override</label>
                <textarea
                  rows={8}
                  value={overrideBody}
                  onChange={(e) => setOverrideBody(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-malt-dark border border-turmeric/15 text-ghost text-xs font-mono resize-none focus:outline-none focus:border-turmeric leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-turmeric/10">
                {current.has_override ? (
                  <button
                    type="button"
                    onClick={handleClearOverride}
                    className="text-xs text-imperial hover:underline"
                  >
                    Reset to Default Template
                  </button>
                ) : <div />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsOverrideOpen(false)}
                    className="px-3.5 py-1.5 rounded-lg text-xs text-muted hover:text-ghost"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingOverride}
                    className="px-4 py-1.5 rounded-lg bg-turmeric text-malt-dark font-medium text-xs hover:brightness-105"
                  >
                    {savingOverride ? 'Saving...' : 'Apply Override'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Test Mail Modal */}
      {isTestMailOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-malt border border-turmeric/20 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-turmeric/15 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-turmeric" />
                <h4 className="font-display font-bold text-base text-ghost">Send Test to Me</h4>
              </div>
              <button onClick={() => setIsTestMailOpen(false)} className="text-muted hover:text-ghost">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendTest} className="p-5 space-y-4">
              <p className="text-xs text-muted">
                Receive the exact previewed email for <strong>{current.name}</strong> directly in your inbox to verify formatting and attachment.
              </p>

              {testSuccessMessage && (
                <div className="p-3 rounded-lg bg-emerald/10 border border-emerald/30 text-emerald text-xs flex items-center gap-2">
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{testSuccessMessage}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-ghost block">Your Email Address</label>
                <input
                  type="email"
                  placeholder="you@gmail.com"
                  required
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-xs focus:outline-none focus:border-turmeric font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTestMailOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg text-xs text-muted hover:text-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingTest || !testEmail.trim()}
                  className="px-4 py-1.5 rounded-lg bg-turmeric text-malt-dark font-medium text-xs hover:brightness-105"
                >
                  {sendingTest ? 'Sending...' : 'Send Test Mail'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

