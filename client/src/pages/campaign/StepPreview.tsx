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
  User,
  Paperclip,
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

  const handleResetOverride = async () => {
    if (!current) return;
    if (!confirm('Revert all manual edits for this recipient back to original template?')) return;
    setSavingOverride(true);
    try {
      await apiRequest(`/api/campaigns/${campaignId}/recipients/${current.id}/override`, {
        method: 'PUT',
        body: JSON.stringify({
          subject_override: null,
          body_override: null,
        }),
      });
      setIsOverrideOpen(false);
      fetchPreviews();
    } catch (err: any) {
      alert('Failed to reset override: ' + err.message);
    } finally {
      setSavingOverride(false);
    }
  };

  const handleSendTestMail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current || !testEmail) return;
    setSendingTest(true);
    setTestSuccessMessage(null);
    try {
      const data = await apiRequest<{ success: boolean; message: string }>(
        `/api/campaigns/${campaignId}/test-send`,
        {
          method: 'POST',
          body: JSON.stringify({
            recipient_id: current.id,
            test_email: testEmail.trim(),
          }),
        }
      );
      setTestSuccessMessage(data.message || 'Test mail dispatched successfully.');
      setTimeout(() => {
        setIsTestMailOpen(false);
        setTestSuccessMessage(null);
      }, 3000);
    } catch (err: any) {
      alert('Failed to dispatch test mail: ' + err.message);
    } finally {
      setSendingTest(false);
    }
  };

  const jumpToNextWarning = () => {
    const nextWarnIndex = recipients.findIndex(
      (r, idx) => idx > currentIndex && r.missing_variables.length > 0
    );
    if (nextWarnIndex !== -1) {
      setCurrentIndex(nextWarnIndex);
    } else {
      const wrapIndex = recipients.findIndex((r) => r.missing_variables.length > 0);
      if (wrapIndex !== -1) setCurrentIndex(wrapIndex);
    }
  };

  const hasAnyMissingVars = recipients.some((r) => r.missing_variables.length > 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-muted text-sm gap-2">
        <span className="w-2 h-2 rounded-full bg-turmeric animate-ping" />
        <span>Rendering recipient emails...</span>
      </div>
    );
  }

  if (recipients.length === 0) {
    return (
      <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-12 text-center space-y-4 shadow-card">
        <AlertCircle className="w-10 h-10 text-turmeric/50 mx-auto" />
        <h4 className="font-display font-bold text-base text-ghost">No Recipients Selected</h4>
        <p className="text-xs text-muted font-medium">Please go back to Step 2 and select at least one contact.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs shadow-glow-sm"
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
        <div className="col-span-4 bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] flex flex-col overflow-hidden shadow-card">
          <div className="p-3.5 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-malt-raised/40">
            <span className="text-xs font-mono text-muted uppercase font-semibold">
              Recipients ({currentIndex + 1} of {recipients.length})
            </span>
            {hasAnyMissingVars && (
              <button
                onClick={jumpToNextWarning}
                className="text-[10px] text-rose-400 hover:underline flex items-center gap-1 font-mono font-bold"
              >
                <AlertCircle className="w-3 h-3" /> Jump to Warning
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-white/[0.04] p-2 space-y-1">
            {recipients.map((r, idx) => {
              const isCurrent = idx === currentIndex;
              const hasWarning = r.missing_variables.length > 0;

              return (
                <button
                  key={r.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between gap-2 ${
                    isCurrent
                      ? 'bg-malt-raised border border-turmeric/35 text-ghost shadow-glow-sm'
                      : 'text-muted hover:text-ghost hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-mono text-subtle w-5 shrink-0">
                        {idx + 1}.
                      </span>
                      <h5 className="font-semibold text-xs truncate text-ghost">{r.name}</h5>
                    </div>
                    <p className="text-[11px] text-muted truncate pl-6 font-mono font-medium">{r.email}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {r.has_override && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-turmeric/15 text-turmeric border border-turmeric/25 font-bold">
                        Edited
                      </span>
                    )}
                    {hasWarning ? (
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" title="Missing required variables!" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Rendered Mail View */}
        <div className="col-span-8 bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] flex flex-col min-h-0 overflow-hidden shadow-card">
          {/* Top Mail Bar */}
          <div className="p-4 border-b border-white/[0.08] bg-malt-raised/40 space-y-2.5 shrink-0">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs text-subtle font-mono w-12">To:</span>
                <span className="text-xs font-bold text-ghost truncate">{current.name}</span>
                <span className="text-xs text-muted font-mono truncate">&lt;{current.email}&gt;</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setIsTestMailOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-malt-raised border border-white/[0.08] text-xs font-semibold text-ghost hover:text-turmeric hover:border-turmeric/40 transition-colors shadow-sm"
                >
                  <Mail className="w-3.5 h-3.5 text-turmeric" />
                  <span>Send Test Mail</span>
                </button>

                <button
                  onClick={handleOpenOverride}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{current.has_override ? 'Edit Override' : 'Edit This Mail Only'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-subtle font-mono w-12">Subject:</span>
              <span className="text-xs font-bold text-turmeric font-sans flex-1 truncate">
                {current.subject}
              </span>
            </div>

            {current.attachment && (
              <div className="flex items-center gap-2 pt-1 border-t border-white/[0.06]">
                <span className="text-xs text-subtle font-mono w-12">Attach:</span>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-malt-raised border border-white/[0.08] text-[11px] text-ghost font-mono">
                  <FileCheck className="w-3.5 h-3.5 text-turmeric" />
                  <span className="font-semibold">{current.attachment.send_as_name}</span>
                  <span className="text-subtle">({(current.attachment.size_bytes / 1024).toFixed(0)} KB)</span>
                </div>
              </div>
            )}
          </div>

          {/* Missing Variables Warning Banner */}
          {current.missing_variables.length > 0 && (
            <div className="p-3 bg-rose-500/10 border-b border-rose-500/20 text-rose-300 text-xs flex items-center justify-between shrink-0 font-medium">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>
                  Missing required variables without fallbacks: <strong>{current.missing_variables.join(', ')}</strong>
                </span>
              </div>
              <button
                onClick={handleOpenOverride}
                className="text-[11px] font-bold underline hover:brightness-125"
              >
                Provide Fallback via Override
              </button>
            </div>
          )}

          {/* Email Body */}
          <div className="flex-1 p-6 overflow-y-auto bg-malt-dark/40 font-sans text-xs text-ghost leading-relaxed whitespace-pre-wrap selection:bg-turmeric selection:text-malt-dark">
            {current.body}
          </div>

          {/* Bottom Navigator */}
          <div className="p-3.5 border-t border-white/[0.08] bg-malt-raised/40 flex items-center justify-between text-xs text-muted shrink-0">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-malt-raised border border-white/[0.08] text-ghost disabled:opacity-40 font-medium hover:border-white/20 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <span className="font-mono text-[11px]">
              Recipient <strong>{currentIndex + 1}</strong> of <strong>{recipients.length}</strong>
            </span>

            <button
              onClick={() => setCurrentIndex((prev) => Math.min(recipients.length - 1, prev + 1))}
              disabled={currentIndex === recipients.length - 1}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-malt-raised border border-white/[0.08] text-ghost disabled:opacity-40 font-medium hover:border-white/20 transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Wizard Footer Controls */}
      <div className="flex items-center justify-between pt-2 shrink-0">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/[0.08] bg-malt-raised text-muted hover:text-ghost text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Select People</span>
        </button>

        <button
          onClick={onNext}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm"
        >
          <span>Continue to Schedule</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Override Modal */}
      {isOverrideOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveOverride}
            className="bg-malt border border-white/[0.12] rounded-3xl w-full max-w-2xl p-6 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
              <div className="flex items-center gap-2 text-turmeric">
                <Edit3 className="w-5 h-5" />
                <h3 className="font-display font-bold text-ghost text-lg">
                  Edit Mail for {current.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOverrideOpen(false)}
                className="text-muted hover:text-ghost transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-ghost block">Subject Override</label>
                <input
                  type="text"
                  value={overrideSubject}
                  onChange={(e) => setOverrideSubject(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-malt-raised border border-white/[0.08] text-ghost text-xs font-semibold focus:outline-none focus:border-turmeric transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-ghost block">Body Override</label>
                <textarea
                  rows={10}
                  value={overrideBody}
                  onChange={(e) => setOverrideBody(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-malt-raised border border-white/[0.08] text-ghost text-xs font-mono resize-none focus:outline-none focus:border-turmeric leading-relaxed transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
              {current.has_override ? (
                <button
                  type="button"
                  onClick={handleResetOverride}
                  className="px-3.5 py-1.5 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs font-semibold transition-colors"
                >
                  Revert to Template
                </button>
              ) : <div />}

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsOverrideOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/[0.08] text-muted hover:text-ghost text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingOverride}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm disabled:opacity-50"
                >
                  {savingOverride ? 'Saving...' : 'Save Override'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Test Mail Modal */}
      {isTestMailOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSendTestMail}
            className="bg-malt border border-white/[0.12] rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
              <div className="flex items-center gap-2 text-turmeric">
                <Mail className="w-5 h-5" />
                <h3 className="font-display font-bold text-ghost text-base">Send Test Preview Mail</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTestMailOpen(false)}
                className="text-muted hover:text-ghost transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-muted font-medium">
                Deliver this exact rendered email directly to your inbox to review formatting, typography, and PDF attachment.
              </p>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-ghost block">Your Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="kharbikarsagar17@gmail.com"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-malt-raised border border-white/[0.08] text-ghost text-xs font-mono focus:outline-none focus:border-turmeric transition-colors"
                />
              </div>

              {testSuccessMessage && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 font-medium">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{testSuccessMessage}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setIsTestMailOpen(false)}
                className="px-4 py-2 rounded-xl border border-white/[0.08] text-muted hover:text-ghost text-xs font-semibold transition-colors"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={sendingTest || !testEmail}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm disabled:opacity-50 flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sendingTest ? 'Sending...' : 'Send Test Now'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
