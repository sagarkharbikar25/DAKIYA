import React, { useEffect, useState } from 'react';
import { Search, CheckCircle2, AlertTriangle, XCircle, Clock, ArrowLeft, ArrowRight, Filter } from 'lucide-react';
import { apiRequest } from '../../api/client';

interface Candidate {
  id: number;
  row_no: number;
  name: string;
  email: string;
  validity: 'valid' | 'invalid' | 'suspect';
  validity_reason?: string;
  already_mailed: boolean;
  already_mailed_at?: string;
  is_selected: boolean;
  data_json: string;
}

interface StepSelectProps {
  campaignId: number;
  onBack: () => void;
  onNext: () => void;
}

export const StepSelect: React.FC<StepSelectProps> = ({ campaignId, onBack, onNext }) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'valid' | 'warnings'>('all');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<{ candidates: Candidate[] }>(`/api/campaigns/${campaignId}/candidates`)
      .then((data) => {
        const list = data.candidates || [];
        setCandidates(list);
        const preSelected = new Set<number>();
        list.forEach((c) => {
          if (c.is_selected) preSelected.add(c.id);
        });
        setSelectedIds(preSelected);
      })
      .catch((err) => alert('Failed to load contacts: ' + err.message))
      .finally(() => setLoading(false));
  }, [campaignId]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filtered = candidates.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;

    if (filter === 'valid') {
      return c.validity === 'valid' && !c.already_mailed;
    }
    if (filter === 'warnings') {
      return c.validity !== 'valid' || c.already_mailed;
    }
    return true;
  });

  const handleSelectAllFiltered = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      filtered.forEach((c) => next.add(c.id));
      return next;
    });
  };

  const handleDeselectAll = () => {
    setSelectedIds(new Set());
  };

  const handleNext = async () => {
    if (selectedIds.size === 0) {
      alert('Please select at least one contact to continue to preview.');
      return;
    }

    setSaving(true);
    try {
      await apiRequest(`/api/campaigns/${campaignId}/recipients`, {
        method: 'POST',
        body: JSON.stringify({ contact_ids: Array.from(selectedIds) }),
      });
      await apiRequest(`/api/campaigns/${campaignId}`, {
        method: 'PUT',
        body: JSON.stringify({ wizard_step: 3 }),
      });
      onNext();
    } catch (err: any) {
      alert('Failed to save selection: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-muted text-sm py-12 text-center">Loading contact candidates...</div>;
  }

  return (
    <div className="space-y-4 max-w-5xl mx-auto h-[calc(100vh-10rem)] flex flex-col">
      {/* Top Toolbar */}
      <div className="bg-malt rounded-xl border border-turmeric/15 p-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-1.5 rounded-lg bg-malt-raised border border-turmeric/15 text-xs text-ghost focus:outline-none focus:border-turmeric"
            />
          </div>

          <div className="flex items-center gap-1 bg-malt-raised p-1 rounded-lg border border-turmeric/15">
            {(['all', 'valid', 'warnings'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded text-xs font-medium capitalize transition-all ${
                  filter === tab ? 'bg-turmeric text-malt-dark font-semibold' : 'text-muted hover:text-ghost'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">
            Selected: <strong className="text-turmeric font-mono text-sm">{selectedIds.size}</strong> / {candidates.length}
          </span>
          <button
            onClick={handleSelectAllFiltered}
            className="px-2.5 py-1.5 rounded bg-malt-raised border border-turmeric/15 text-[11px] text-ghost hover:text-turmeric"
          >
            Select Filtered ({filtered.length})
          </button>
          <button
            onClick={handleDeselectAll}
            className="px-2.5 py-1.5 rounded bg-malt-raised border border-turmeric/15 text-[11px] text-muted hover:text-ghost"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="flex-1 bg-malt rounded-xl border border-turmeric/15 overflow-hidden flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-malt-raised/90 sticky top-0 border-b border-turmeric/15 text-[11px] text-muted uppercase font-mono tracking-wider z-10">
              <tr>
                <th className="py-2.5 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && filtered.every((c) => selectedIds.has(c.id))}
                    onChange={(e) => {
                      if (e.target.checked) handleSelectAllFiltered();
                      else {
                        setSelectedIds((prev) => {
                          const next = new Set(prev);
                          filtered.forEach((c) => next.delete(c.id));
                          return next;
                        });
                      }
                    }}
                    className="accent-turmeric cursor-pointer rounded"
                  />
                </th>
                <th className="py-2.5 px-3 w-10 text-center">#</th>
                <th className="py-2.5 px-4">Name (A–Z)</th>
                <th className="py-2.5 px-4">Email</th>
                <th className="py-2.5 px-4">Company</th>
                <th className="py-2.5 px-4">Role</th>
                <th className="py-2.5 px-4 w-44">Eligibility / Badges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-turmeric/10 text-xs text-ghost">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted">
                    No contacts matching search/filter.
                  </td>
                </tr>
              ) : (
                filtered.map((c, idx) => {
                  let extra: Record<string, string> = {};
                  try {
                    extra = JSON.parse(c.data_json);
                  } catch (_) {}

                  const isChecked = selectedIds.has(c.id);

                  return (
                    <tr
                      key={c.id}
                      onClick={() => toggleSelect(c.id)}
                      className={`cursor-pointer transition-colors ${
                        isChecked ? 'bg-turmeric/5 hover:bg-turmeric/10' : 'hover:bg-malt-hover/40'
                      }`}
                    >
                      <td className="py-2 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelect(c.id)}
                          className="accent-turmeric cursor-pointer rounded"
                        />
                      </td>
                      <td className="py-2 px-3 text-center font-mono text-muted text-[11px]">{idx + 1}</td>
                      <td className="py-2 px-4 font-medium">{c.name || <span className="text-muted italic">(No Name)</span>}</td>
                      <td className="py-2 px-4 font-mono text-[11px] text-muted">{c.email}</td>
                      <td className="py-2 px-4 text-muted">{extra.company || '—'}</td>
                      <td className="py-2 px-4 text-muted">{extra.role || '—'}</td>
                      <td className="py-2 px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {c.already_mailed && (
                            <span
                              className="px-2 py-0.5 rounded text-[10px] font-mono bg-warning/15 text-warning border border-warning/30 flex items-center gap-1"
                              title={`Previously emailed on ${c.already_mailed_at ? new Date(c.already_mailed_at).toLocaleDateString() : ''}`}
                            >
                              <Clock className="w-3 h-3" />
                              <span>Already Mailed</span>
                            </span>
                          )}

                          {c.validity === 'valid' && !c.already_mailed && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Valid</span>
                            </span>
                          )}

                          {c.validity === 'suspect' && (
                            <span
                              className="px-2 py-0.5 rounded text-[10px] font-mono bg-warning/15 text-warning border border-warning/30 flex items-center gap-1"
                              title={c.validity_reason}
                            >
                              <AlertTriangle className="w-3 h-3" />
                              <span>Suspect</span>
                            </span>
                          )}

                          {c.validity === 'invalid' && (
                            <span
                              className="px-2 py-0.5 rounded text-[10px] font-mono bg-imperial/15 text-imperial border border-imperial/30 flex items-center gap-1"
                              title={c.validity_reason}
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Invalid</span>
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between shrink-0 pt-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-xs text-ghost hover:text-turmeric transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Assets</span>
        </button>

        <button
          onClick={handleNext}
          disabled={saving || selectedIds.size === 0}
          className="inline-flex items-center gap-2 px-6 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-xs hover:brightness-105 transition-all shadow-sm disabled:opacity-50"
        >
          <span>{saving ? 'Saving...' : `Proceed to Preview (${selectedIds.size} Selected)`}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

