import React, { useEffect, useState } from 'react';
import { Plus, Bookmark, Trash2, X, Sparkles } from 'lucide-react';
import { apiRequest } from '../api/client';
import { VariableChips } from '../components/VariableChips';

interface Subject {
  id: number;
  name: string;
  text: string;
  kind: 'application' | 'follow_up';
  created_at: string;
}

const DEFAULT_SAMPLE_VARS = {
  name: 'Aditi Sharma',
  first_name: 'Aditi',
  company: 'Google',
  role: 'Software Engineer',
  my_name: 'Sagar Kharbikar',
};

export const Subjects: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [kind, setKind] = useState<'application' | 'follow_up'>('application');
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState('');

  const fetchSubjects = async () => {
    try {
      const data = await apiRequest<{ subjects: Subject[] }>('/api/subjects');
      setSubjects(data.subjects || []);
    } catch (err) {
      console.error('Failed to load subjects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // Update preview on text change
  useEffect(() => {
    if (!text) {
      setPreview('');
      return;
    }
    const timer = setTimeout(() => {
      apiRequest<{ renderedText: string }>('/api/subjects/preview', {
        method: 'POST',
        body: JSON.stringify({ text, variables: DEFAULT_SAMPLE_VARS }),
      })
        .then((data) => setPreview(data.renderedText))
        .catch(() => {});
    }, 150);
    return () => clearTimeout(timer);
  }, [text]);

  const handleOpenModal = () => {
    setName('');
    setText('Application for {{role|Software Engineer}} — {{my_name}}');
    setKind('application');
    setIsModalOpen(true);
  };

  const handleInsertVariable = (variableText: string) => {
    setText((prev) => prev + ' ' + variableText);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;

    setSaving(true);
    try {
      const data = await apiRequest<{ subject: Subject }>('/api/subjects', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), text: text.trim(), kind }),
      });
      setSubjects((prev) => [data.subject, ...prev]);
      setIsModalOpen(false);
    } catch (err: any) {
      alert('Failed to save subject: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this subject line?')) return;
    try {
      await apiRequest(`/api/subjects/${id}`, { method: 'DELETE' });
      setSubjects((prev) => prev.filter((s) => s.id !== id));
    } catch (err: any) {
      alert('Failed to delete subject: ' + err.message);
    }
  };

  return (
    <div className="space-y-7 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-turmeric font-semibold px-2 py-0.5 rounded-full bg-turmeric/10 border border-turmeric/20">
              Personalized Copy
            </span>
          </div>
          <h3 className="font-display text-2xl font-bold tracking-tight text-ghost">Subject Lines</h3>
          <p className="text-sm text-muted mt-0.5">Role-tailored email subject lines with dynamic fallback chips</p>
        </div>
        <button
          onClick={handleOpenModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-obsidian font-semibold text-sm hover:brightness-110 shadow-glow transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Subject</span>
        </button>
      </div>

      {loading ? (
        <div className="text-muted text-sm py-16 text-center animate-pulse">Loading subject lines...</div>
      ) : subjects.length === 0 ? (
        <div className="bg-surface/80 rounded-2xl border border-white/[0.08] p-12 text-center space-y-4 shadow-card backdrop-blur-md">
          <div className="w-12 h-12 rounded-2xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric mx-auto shadow-glow">
            <Bookmark className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-display text-base font-semibold text-ghost">No subject lines saved yet</h4>
            <p className="text-xs text-muted max-w-md mx-auto mt-1">
              Add subjects such as <span className="font-mono text-turmeric">Application for {"{{role|Software Engineer}}"} — Sagar</span> to maximize recruiter open rates.
            </p>
          </div>
          <div className="pt-2">
            <button
              onClick={handleOpenModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-turmeric text-obsidian font-semibold text-xs hover:brightness-110 shadow-glow transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Subject</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-surface/80 rounded-2xl border border-white/[0.08] shadow-card overflow-hidden backdrop-blur-md">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-raised/80 border-b border-white/[0.06] text-[10px] text-muted uppercase font-mono tracking-wider">
              <tr>
                <th className="py-3.5 px-6">Name / Identifier</th>
                <th className="py-3.5 px-6">Template String</th>
                <th className="py-3.5 px-6">Kind</th>
                <th className="py-3.5 px-6 text-right w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-xs text-ghost">
              {subjects.map((sub) => (
                <tr key={sub.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-4 px-6 font-semibold text-ghost">{sub.name}</td>
                  <td className="py-4 px-6 font-mono text-[11px] text-turmeric/90">{sub.text}</td>
                  <td className="py-4 px-6">
                    <span
                      className={`text-[9px] font-mono uppercase px-2.5 py-1 rounded-full font-semibold border ${
                        sub.kind === 'follow_up'
                          ? 'bg-persian/15 text-persian-light border-persian/30'
                          : 'bg-turmeric/10 text-turmeric border-turmeric/20'
                      }`}
                    >
                      {sub.kind === 'follow_up' ? 'Follow-Up' : 'Application'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => handleDelete(sub.id)}
                      className="p-1.5 rounded-lg text-muted hover:text-imperial hover:bg-imperial/10 transition-colors"
                      title="Delete subject"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-surface border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-fade-in">
            <div className="p-6 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-turmeric/10 border border-turmeric/25 flex items-center justify-center text-turmeric shadow-glow">
                  <Bookmark className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-ghost">New Subject Line</h3>
                  <p className="text-xs text-muted">Define placeholders with default fallback values</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ghost hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ghost block">Identifier Name</label>
                <input
                  type="text"
                  placeholder="e.g. SDE Role Application"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded bg-white border border-postal text-black text-xs font-mono focus:outline-none focus:ring-1 focus:ring-turmeric focus:border-turmeric placeholder:text-stone-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ghost block">Kind</label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded bg-white border border-postal text-black text-xs font-mono focus:outline-none focus:ring-1 focus:ring-turmeric focus:border-turmeric"
                >
                  <option value="application">Application</option>
                  <option value="follow_up">Follow-Up</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ghost block">Subject Line Template</label>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded bg-white border border-postal text-black text-xs font-mono focus:outline-none focus:ring-1 focus:ring-turmeric focus:border-turmeric"
                />
              </div>

              <div className="border-t border-white/[0.06] pt-3">
                <VariableChips onInsert={handleInsertVariable} />
              </div>

              {/* Live Preview Box */}
              <div className="p-3.5 bg-obsidian/70 rounded-xl border border-white/[0.08] space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted uppercase">
                  <Sparkles className="w-3 h-3 text-turmeric" />
                  <span>Sample Rendered Preview:</span>
                </div>
                <p className="text-xs font-medium text-turmeric break-words">{preview || '—'}</p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-muted hover:text-ghost transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !name.trim() || !text.trim()}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-obsidian font-semibold text-xs hover:brightness-110 transition-all shadow-glow disabled:opacity-40"
                >
                  {saving ? 'Saving...' : 'Save Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
