import React, { useEffect, useState, useRef } from 'react';
import { Plus, Copy, Trash2, Save, FileText, Check, AlertCircle } from 'lucide-react';
import { apiRequest } from '../api/client';
import { VariableChips } from '../components/VariableChips';

interface Template {
  id: number;
  name: string;
  body: string;
  kind: 'application' | 'follow_up';
  created_at: string;
  updated_at: string;
}

const DEFAULT_SAMPLE_VARS = {
  name: 'Aditi Sharma',
  first_name: 'Aditi',
  company: 'Google',
  role: 'Software Engineer',
  my_name: 'Sagar Kharbikar',
  my_phone: '+91 9876543210',
  my_github: 'https://github.com/sagark',
  my_linkedin: 'https://linkedin.com/in/sagark',
  my_portfolio: 'https://sagark.dev',
};

export const Templates: React.FC = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Active editor form state
  const [name, setName] = useState('');
  const [body, setBody] = useState('');
  const [kind, setKind] = useState<'application' | 'follow_up'>('application');
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Live preview state
  const [renderedPreview, setRenderedPreview] = useState<string>('');
  const [missingVars, setMissingVars] = useState<string[]>([]);

  const fetchTemplates = async () => {
    try {
      const data = await apiRequest<{ templates: Template[] }>('/api/templates');
      setTemplates(data.templates || []);
      if (data.templates && data.templates.length > 0 && selectedId === null) {
        selectTemplate(data.templates[0]);
      }
    } catch (err) {
      console.error('Failed to load templates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const selectTemplate = (t: Template) => {
    setSelectedId(t.id);
    setName(t.name);
    setBody(t.body);
    setKind(t.kind);
  };

  const handleNew = () => {
    setSelectedId(null);
    setName('New Job Application Template');
    setKind('application');
    setBody(
      `Hello {{first_name|Sir/Madam}},\n\nI am writing to express my strong interest in the {{role}} opening at {{company|your company}}.\n\nI specialize in TypeScript, Node.js, and SQL. You can view my open-source work at {{my_github}} and my portfolio at {{my_portfolio}}.\n\nMy resume is attached for your review. Thank you for your time and consideration.\n\nBest regards,\n{{my_name}}\n{{my_phone}}`
    );
  };

  // Live preview effect
  useEffect(() => {
    if (!body) {
      setRenderedPreview('');
      setMissingVars([]);
      return;
    }

    const timer = setTimeout(() => {
      apiRequest<{ renderedText: string; missingVariables: string[] }>('/api/templates/preview', {
        method: 'POST',
        body: JSON.stringify({ body, variables: DEFAULT_SAMPLE_VARS }),
      })
        .then((data) => {
          setRenderedPreview(data.renderedText);
          setMissingVars(data.missingVariables || []);
        })
        .catch(() => {});
    }, 200);

    return () => clearTimeout(timer);
  }, [body]);

  const handleInsertVariable = (variableText: string) => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const newBody = body.substring(0, start) + variableText + body.substring(end);
    setBody(newBody);
    setTimeout(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(start + variableText.length, start + variableText.length);
    }, 50);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !body.trim()) return;

    setSaving(true);
    setSavedSuccess(false);

    try {
      if (selectedId) {
        await apiRequest(`/api/templates/${selectedId}`, {
          method: 'PUT',
          body: JSON.stringify({ name, body, kind }),
        });
        setTemplates((prev) =>
          prev.map((t) => (t.id === selectedId ? { ...t, name, body, kind } : t))
        );
      } else {
        const data = await apiRequest<{ template: Template }>('/api/templates', {
          method: 'POST',
          body: JSON.stringify({ name, body, kind }),
        });
        setTemplates((prev) => [data.template, ...prev]);
        setSelectedId(data.template.id);
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err: any) {
      alert('Failed to save template: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async () => {
    if (!selectedId) return;
    try {
      const data = await apiRequest<{ template: Template }>(`/api/templates/${selectedId}/duplicate`, {
        method: 'POST',
      });
      setTemplates((prev) => [data.template, ...prev]);
      selectTemplate(data.template);
    } catch (err: any) {
      alert('Failed to duplicate: ' + err.message);
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    if (!confirm('Are you sure you want to delete this template?')) return;
    try {
      await apiRequest(`/api/templates/${selectedId}`, { method: 'DELETE' });
      const remaining = templates.filter((t) => t.id !== selectedId);
      setTemplates(remaining);
      if (remaining.length > 0) {
        selectTemplate(remaining[0]);
      } else {
        handleNew();
      }
    } catch (err: any) {
      alert('Failed to delete: ' + err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-[calc(100vh-8.5rem)] flex flex-col">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Email Templates</h3>
          <p className="text-sm text-muted">Plain-text mail templates with live fallback variable previews</p>
        </div>
        <button
          onClick={handleNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Template</span>
        </button>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-6 min-h-0">
        {/* Templates List Sidebar */}
        <div className="col-span-3 bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] flex flex-col overflow-hidden shadow-card">
          <div className="p-3.5 border-b border-white/[0.08] text-xs font-mono text-muted uppercase font-semibold bg-malt-raised/40">
            Saved Templates ({templates.length})
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-white/[0.04] p-2 space-y-1">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => selectTemplate(t)}
                className={`w-full text-left p-3 rounded-xl transition-all ${
                  selectedId === t.id
                    ? 'bg-malt-raised border border-turmeric/35 text-ghost shadow-glow-sm'
                    : 'text-muted hover:text-ghost hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h5 className="font-semibold text-xs truncate text-ghost">{t.name}</h5>
                  <span
                    className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full font-bold ${
                      t.kind === 'follow_up'
                        ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                        : 'bg-turmeric/15 text-turmeric border border-turmeric/25'
                    }`}
                  >
                    {t.kind === 'follow_up' ? 'Follow-up' : 'Application'}
                  </span>
                </div>
                <p className="text-[11px] text-muted line-clamp-2 mt-1 font-medium">{t.body}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Editor Form & Live Preview (2 Panes) */}
        <div className="col-span-9 grid grid-cols-2 gap-5 min-h-0">
          {/* Left: Editor */}
          <form onSubmit={handleSave} className="bg-surface rounded-lg border border-postal p-5 flex flex-col min-h-0 space-y-4 shadow-postal-card">
            <div className="flex items-center justify-between gap-3 shrink-0">
              <input
                type="text"
                placeholder="Template Name (e.g. SDE Outreach)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="font-display font-bold text-base text-black bg-white px-3.5 py-2 rounded border border-postal focus:outline-none focus:ring-1 focus:ring-turmeric focus:border-turmeric flex-1 shadow-sm placeholder:text-stone-400"
              />
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as any)}
                className="bg-white border border-postal text-xs font-mono text-black px-3 py-2 rounded focus:outline-none shadow-sm"
              >
                <option value="application">Application</option>
                <option value="follow_up">Follow-Up</option>
              </select>
            </div>

            <div className="shrink-0 border-y border-postal py-1">
              <VariableChips onInsert={handleInsertVariable} />
            </div>

            <div className="flex-1 min-h-0 flex flex-col">
              <textarea
                ref={textareaRef}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your email body here..."
                className="flex-1 w-full bg-white border border-postal rounded p-3.5 text-xs text-black font-mono resize-none focus:outline-none focus:ring-1 focus:ring-turmeric focus:border-turmeric leading-relaxed shadow-sm placeholder:text-stone-400"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-turmeric/10 shrink-0">
              <div className="flex items-center gap-2">
                {selectedId && (
                  <>
                    <button
                      type="button"
                      onClick={handleDuplicate}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-malt-raised border border-turmeric/15 text-xs text-muted hover:text-ghost"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Duplicate</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-malt-raised border border-turmeric/15 text-xs text-imperial hover:bg-imperial/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </>
                )}
              </div>

              <button
                type="submit"
                disabled={saving || !name.trim() || !body.trim()}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-xs hover:brightness-105 transition-all shadow-sm disabled:opacity-50"
              >
                {savedSuccess ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save Template'}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Right: Live Preview */}
          <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-5 flex flex-col min-h-0 space-y-3 shadow-card">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-turmeric" />
                <h4 className="font-display font-semibold text-ghost text-sm">Live Recipient Preview</h4>
              </div>
              <span className="text-[10px] font-mono text-muted bg-malt-raised px-2.5 py-0.5 rounded-full border border-white/[0.08]">
                Using Sample Variables
              </span>
            </div>

            {missingVars.length > 0 && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] flex items-center gap-2 shrink-0 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>
                  Missing required variables without fallbacks: <strong>{missingVars.join(', ')}</strong>
                </span>
              </div>
            )}

            <div className="flex-1 min-h-0 bg-malt-dark/40 border border-white/[0.06] rounded-xl p-4 overflow-y-auto font-sans text-xs text-ghost leading-relaxed whitespace-pre-wrap selection:bg-turmeric selection:text-malt-dark">
              {renderedPreview || <span className="text-muted italic">Type on the left to see live preview...</span>}
            </div>

            <div className="p-2.5 bg-malt-raised rounded-xl border border-white/[0.06] text-[11px] text-muted flex items-center justify-between shrink-0 font-medium">
              <span>Sample: <strong className="text-ghost">Aditi Sharma</strong> at <strong className="text-ghost">Google</strong></span>
              <span className="text-turmeric font-mono font-bold">Attachment: Resume.pdf</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
