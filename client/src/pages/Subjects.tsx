import React, { useEffect, useState } from 'react';
import { Plus, Bookmark, Trash2, Save, X, AlertCircle } from 'lucide-react';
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
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Subject Lines</h3>
          <p className="text-sm text-muted">Curate role-tailored email subject lines with variable fallbacks</p>
        </div>
        <button
          onClick={handleOpenModal}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Subject</span>
        </button>
      </div>

      {loading ? (
        <div className="text-muted text-sm py-12 text-center">Loading subject lines...</div>
      ) : subjects.length === 0 ? (
        <div className="bg-malt rounded-xl border border-turmeric/15 p-12 text-center space-y-3">
          <Bookmark className="w-10 h-10 text-turmeric/50 mx-auto" />
          <h4 className="font-display text-base font-semibold text-ghost">No subject lines saved yet</h4>
          <p className="text-sm text-muted max-w-sm mx-auto">
            Add subjects such as "Application for {'{{role|Software Engineer}}'} - Sagar Kharbikar" for your outreach campaigns.
          </p>
          <div className="pt-2">
            <button
              onClick={handleOpenModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-xs hover:brightness-105"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Subject</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-malt rounded-xl border border-turmeric/15 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-malt-raised border-b border-turmeric/15 text-[11px] text-muted uppercase font-mono tracking-wider">
              <tr>
                <th className="py-3 px-5">Name / Identifier</th>
                <th className="py-3 px-5">Template String</th>
                <th className="py-3 px-5">Kind</th>
                <th className="py-3 px-5 text-right w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-turmeric/10 text-xs text-ghost">
              {subjects.map((sub) => (
                <tr key={sub.id} className="hover:bg-malt-hover/40 transition-colors">
                  <td className="py-3 px-5 font-semibold text-ghost">{sub.name}</td>
                  <td className="py-3 px-5 font-mono text-[11px] text-turmeric">{sub.text}</td>
                  <td className="py-3 px-5">
                    <span
                      className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded ${
                        sub.kind === 'follow_up'
                          ? 'bg-persian/20 text-persian-light border border-persian/30'
                          : 'bg-turmeric/10 text-turmeric border border-turmeric/20'
                      }`}
                    >
                      {sub.kind === 'follow_up' ? 'Follow-Up' : 'Application'}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-right">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-malt border border-turmeric/20 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-turmeric/15 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-turmeric/10 border border-turmeric/30 flex items-center justify-center text-turmeric">
                  <Bookmark className="w-4 h-4" />
                </div>
                <h3 className="font-display text-lg font-bold text-ghost">New Subject Line</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ghost hover:bg-malt-raised transition-colors"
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
                  className="w-full px-3.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-sm focus:outline-none focus:border-turmeric"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ghost block">Kind</label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-xs focus:outline-none"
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
                  className="w-full px-3.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-xs font-mono focus:outline-none focus:border-turmeric"
                />
              </div>

              <div className="border-t border-turmeric/10 pt-2">
                <VariableChips onInsert={handleInsertVariable} />
              </div>

              {/* Live Preview Box */}
              <div className="p-3 bg-malt-dark/40 rounded-lg border border-turmeric/10 space-y-1">
                <span className="text-[10px] font-mono text-muted uppercase">Sample Rendered Preview:</span>
                <p className="text-xs font-medium text-turmeric">{preview || '—'}</p>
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
                  disabled={saving || !name.trim() || !text.trim()}
                  className="px-5 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all shadow-sm disabled:opacity-50"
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
