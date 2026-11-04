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
  ExternalLink,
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
          <p className="text-sm text-muted">Audited log of sent emails, errors, and manual reply statuses</p>
        </div>

        <button
          onClick={fetchHistory}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-malt border border-turmeric/15 text-muted hover:text-ghost text-xs transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-malt p-3 rounded-xl border border-turmeric/15">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Search by contact name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-1.5 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-xs focus:outline-none focus:border-turmeric"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 self-start sm:self-auto">
          {(['all', 'sent', 'failed', 'replied'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium uppercase tracking-wider transition-all ${
                statusFilter === filter
                  ? 'bg-turmeric text-malt-dark font-semibold'
                  : 'text-muted hover:text-ghost hover:bg-malt-raised'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* History Table */}
      {loading && items.length === 0 ? (
        <div className="text-muted text-sm py-12 text-center">Loading delivery records...</div>
      ) : items.length === 0 ? (
        <div className="bg-malt rounded-xl border border-turmeric/15 p-12 text-center space-y-3">
          <HistoryIcon className="w-10 h-10 text-turmeric/50 mx-auto" />
          <h4 className="font-display text-base font-semibold text-ghost">No delivery history found</h4>
          <p className="text-sm text-muted max-w-sm mx-auto">
            {search || statusFilter !== 'all'
              ? 'Try adjusting your search query or status filter.'
              : 'Emails dispatched from campaigns will appear here automatically.'}
          </p>
        </div>
      ) : (
        <div className="bg-malt rounded-xl border border-turmeric/15 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-malt-raised text-muted uppercase tracking-wider border-b border-turmeric/10 font-mono text-[10px]">
                <tr>
                  <th className="py-3 px-4">Recipient</th>
                  <th className="py-3 px-4">Campaign & Subject</th>
                  <th className="py-3 px-4">Dispatched At</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Reply Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-turmeric/10 text-ghost">
                {items.map((item) => {
                  const isSent = item.status === 'sent';
                  const isFailed = item.status === 'failed';
                  const isUncertain = item.status === 'uncertain';

                  return (
                    <tr key={item.id} className="hover:bg-malt-raised/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-medium text-ghost">{item.name || 'Unnamed Recipient'}</div>
                        <div className="text-muted font-mono text-[11px]">{item.email_norm}</div>
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-medium text-turmeric truncate">{item.campaign_name}</div>
                        <div className="text-muted truncate text-[11px]">{item.subject}</div>
                      </td>

                      <td className="py-3 px-4 text-muted whitespace-nowrap font-mono text-[11px]">
                        {item.sent_at ? new Date(item.sent_at).toLocaleString() : '—'}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        {isSent && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-emerald-950/60 text-emerald-400 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3" />
                            Sent
                          </span>
                        )}
                        {isFailed && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-rose-950/60 text-rose-400 border border-rose-500/30"
                            title={item.last_error || 'Delivery failed'}
                          >
                            <XCircle className="w-3 h-3" />
                            Failed
                          </span>
                        )}
                        {isUncertain && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-amber-950/60 text-amber-400 border border-amber-500/30"
                            title={item.last_error || 'Interrupted sending state'}
                          >
                            <AlertTriangle className="w-3 h-3" />
                            Uncertain
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleReplied(item)}
                          disabled={togglingId === item.id}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            item.replied
                              ? 'bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60'
                              : 'bg-malt-raised border border-turmeric/15 text-muted hover:text-ghost hover:border-turmeric/30'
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

          <div className="p-3 bg-malt-raised border-t border-turmeric/10 flex items-center justify-between text-xs text-muted font-mono">
            <span>Showing {items.length} records</span>
            <span>Total recorded: {totalCount}</span>
          </div>
        </div>
      )}
    </div>
  );
};
