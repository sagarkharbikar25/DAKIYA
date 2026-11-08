import React, { useState } from 'react';
import { X, Search, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

interface Contact {
  id: number;
  row_no: number;
  name: string;
  email: string;
  validity: 'valid' | 'invalid' | 'suspect';
  validity_reason?: string;
  data_json: string;
}

interface ContactTableProps {
  listName: string;
  contacts: Contact[];
  isOpen: boolean;
  onClose: () => void;
}

export const ContactTable: React.FC<ContactTableProps> = ({
  listName,
  contacts,
  isOpen,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'valid' | 'suspect' | 'invalid'>('all');

  if (!isOpen) return null;

  const filtered = contacts.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'all') return true;
    return c.validity === filter;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-surface border border-white/10 rounded-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="p-6 border-b border-white/[0.08] flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="font-display text-xl font-bold text-ghost">{listName}</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-turmeric/10 text-turmeric border border-turmeric/20 font-semibold">
                Sorted A–Z
              </span>
            </div>
            <p className="text-xs text-muted mt-0.5">
              Showing {filtered.length} of {contacts.length} total contacts
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-muted hover:text-ghost hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-white/[0.06] bg-surface-raised/40 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded bg-white border border-postal text-xs text-black font-mono focus:outline-none focus:ring-1 focus:ring-turmeric focus:border-turmeric placeholder:text-stone-500 shadow-sm"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-surface-raised p-1 rounded-xl border border-white/10">
            {(['all', 'valid', 'suspect', 'invalid'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  filter === tab
                    ? 'bg-turmeric text-obsidian shadow-glow'
                    : 'text-muted hover:text-ghost'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Table View */}
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-raised/90 sticky top-0 border-b border-white/[0.06] text-[10px] text-muted uppercase font-mono tracking-wider z-10 backdrop-blur-sm">
              <tr>
                <th className="py-3 px-4 w-12 text-center">#</th>
                <th className="py-3 px-4">Name (A–Z)</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4 w-32">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-xs text-ghost">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted">
                    No contacts match the filter.
                  </td>
                </tr>
              ) : (
                filtered.map((c, idx) => {
                  let extra: Record<string, string> = {};
                  try {
                    extra = JSON.parse(c.data_json);
                  } catch (_) {}

                  return (
                    <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4 text-center font-mono text-muted">{idx + 1}</td>
                      <td className="py-3 px-4 font-semibold text-ghost">{c.name || <span className="text-muted italic">(No Name)</span>}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-muted">{c.email}</td>
                      <td className="py-3 px-4 text-muted">{extra.company || '—'}</td>
                      <td className="py-3 px-4 text-muted">{extra.role || '—'}</td>
                      <td className="py-3 px-4">
                        {c.validity === 'valid' && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Valid</span>
                          </span>
                        )}
                        {c.validity === 'suspect' && (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] text-warning font-semibold cursor-help"
                            title={c.validity_reason || 'Suspect email'}
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Suspect</span>
                          </span>
                        )}
                        {c.validity === 'invalid' && (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] text-imperial font-semibold cursor-help"
                            title={c.validity_reason || 'Invalid email'}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Invalid</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
