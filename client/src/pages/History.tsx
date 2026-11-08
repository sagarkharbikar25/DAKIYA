import React, { useEffect, useState } from 'react';
import {
  History as HistoryIcon,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  CheckCheck,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { apiRequest } from '../api/client';

interface HistoryItem {
  id: number;
  campaign_id: number;
  campaign_name: string;
  name: string;
  email_norm: string;
  status: 'sent' | 'failed' | 'uncertain' | 'pending';
  last_error: string | null;
  sent_at: string | null;
  replied: number;
  replied_at: string | null;
  gmail_thread_id: string | null;
  gmail_message_id: string | null;
  subject: string;
}

export const History: React.FC = () => {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'sent' | 'failed' | 'replied'>('all');
  const [totalCount, setTotalCount] = useState(0);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (search) query.set('search', search);
      if (statusFilter !== 'all') query.set('status', statusFilter);

      const data = await apiRequest<{ items: HistoryItem[]; total: number }>(
        `/api/history?${query.toString()}`
      );
      setItems(data.items || []);
      setTotalCount(data.total || 0);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHistory();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const handleToggleReplied = async (item: HistoryItem) => {
    setTogglingId(item.id);
    try {
      const res = await apiRequest<{ success: boolean; replied: number; replied_at: string | null }>(
        `/api/history/${item.id}/toggle-replied`,
        { method: 'POST' }
      );
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, replied: res.replied, replied_at: res.replied_at } : i))
      );
    } catch (err: any) {
      alert('Failed to update reply status: ' + err.message);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Delivery History</h3>
          <p className="text-xs text-muted font-medium mt-0.5">
            Audited log of sent emails, errors, and manual reply statuses
          </p>
        </div>

        <button
          onClick={fetchHistory}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-malt-raised border border-white/[0.08] text-muted hover:text-ghost text-xs font-semibold transition-colors self-start sm:self-auto shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-malt/90 backdrop-blur-md p-3.5 rounded-2xl border border-white/[0.08] shadow-card">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
          <input
            type="text"
            placeholder="Search by contact name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded bg-white border border-postal text-black text-xs font-mono focus:outline-none focus:ring-1 focus:ring-turmeric focus:border-turmeric transition-colors placeholder:text-stone-500 shadow-sm"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 self-start sm:self-auto bg-malt-raised p-1 rounded-xl border border-white/[0.06]">
          {(['all', 'sent', 'failed', 'replied'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                statusFilter === filter
                  ? 'bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark shadow-glow-sm'
                  : 'text-muted hover:text-ghost'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* History Table */}
      {loading && items.length === 0 ? (
        <div className="flex items-center justify-center py-24 text-muted text-sm gap-2">
          <span className="w-2 h-2 rounded-full bg-turmeric animate-ping" />
          <span>Loading delivery records...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-12 text-center space-y-3.5 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center mx-auto text-turmeric shadow-glow-sm">
            <HistoryIcon className="w-6 h-6 stroke-[1.8]" />
          </div>
          <h4 className="font-display text-base font-bold text-ghost">No delivery history found</h4>
          <p className="text-xs text-muted max-w-sm mx-auto font-medium">
            {search || statusFilter !== 'all'
              ? 'Try adjusting your search query or status filter.'
              : 'Emails dispatched from campaigns will appear here automatically.'}
          </p>
        </div>
      ) : (
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-malt-raised text-muted uppercase tracking-wider border-b border-white/[0.08] font-mono text-[10px]">
                <tr>
                  <th className="py-3 px-5">Recipient</th>
                  <th className="py-3 px-5">Campaign & Subject</th>
                  <th className="py-3 px-5">Dispatched At</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Reply Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-ghost">
                {items.map((item) => {
                  const isSent = item.status === 'sent';
                  const isFailed = item.status === 'failed';
                  const isUncertain = item.status === 'uncertain';

                  return (
                    <tr key={item.id} className="hover:bg-malt-raised/60 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-ghost">{item.name || 'Unnamed Recipient'}</div>
                        <div className="text-muted font-mono text-[11px]">{item.email_norm}</div>
                      </td>

                      <td className="py-3.5 px-5 max-w-xs">
                        <div className="font-semibold text-turmeric truncate">{item.campaign_name}</div>
                        <div className="text-muted truncate text-[11px]">{item.subject}</div>
                      </td>

                      <td className="py-3.5 px-5 text-muted whitespace-nowrap font-mono text-[11px]">
                        {item.sent_at ? new Date(item.sent_at).toLocaleString() : '—'}
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap">
                        {isSent && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            Sent
                          </span>
                        )}
                        {isFailed && (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-rose-500/10 text-rose-400 border border-rose-500/25 font-semibold"
                            title={item.last_error || 'Delivery failed'}
                          >
                            <XCircle className="w-3 h-3" />
                            Failed
                          </span>
                        )}
                        {isUncertain && (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-amber-500/10 text-amber-400 border border-amber-500/25 font-semibold"
                            title={item.last_error || 'Interrupted sending state'}
                          >
                            <AlertTriangle className="w-3 h-3" />
                            Uncertain
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleReplied(item)}
                          disabled={togglingId === item.id}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                            item.replied
                              ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 shadow-sm'
                              : 'bg-malt-raised border border-white/[0.08] text-muted hover:text-ghost hover:border-white/20'
                          }`}
                        >
                          {item.replied ? (
                            <>
                              <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Replied</span>
                            </>
                          ) : (
                            <>
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Mark Replied</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-3.5 bg-malt-raised border-t border-white/[0.08] flex items-center justify-between text-xs text-muted font-mono font-medium">
            <span>Showing {items.length} records</span>
            <span>Total recorded: {totalCount}</span>
          </div>
        </div>
      )}
    </div>
  );
};
