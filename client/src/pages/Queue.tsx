import React, { useEffect, useState } from 'react';
import {
  Clock,
  Play,
  Pause,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Ban,
  Hourglass,
  Calendar,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { apiRequest } from '../api/client';

export const Queue: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchQueue = async () => {
    try {
      const res = await apiRequest('/api/queue');
      setData(res);
    } catch (err) {
      console.error('Failed to poll queue status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 3000);
    return () => clearInterval(interval);
  }, []);

  const handlePause = async () => {
    setActionLoading(true);
    try {
      await apiRequest('/api/queue/pause', { method: 'POST', body: JSON.stringify({}) });
      fetchQueue();
    } finally {
      setActionLoading(false);
    }
  };

  const handleResume = async () => {
    setActionLoading(true);
    try {
      await apiRequest('/api/queue/resume', { method: 'POST' });
      fetchQueue();
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async (campaignId: number) => {
    if (!confirm('Are you sure you want to cancel this campaign? Pending mails will be skipped.')) return;
    setActionLoading(true);
    try {
      await apiRequest(`/api/queue/cancel/${campaignId}`, { method: 'POST' });
      fetchQueue();
    } finally {
      setActionLoading(false);
    }
  };

  const handleRetryFailed = async (campaignId: number) => {
    setActionLoading(true);
    try {
      await apiRequest(`/api/queue/retry-failed/${campaignId}`, { method: 'POST' });
      fetchQueue();
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolveUncertain = async (recipientIds: number[], action: 'mark_sent' | 'retry') => {
    setActionLoading(true);
    try {
      await apiRequest('/api/queue/resolve-uncertain', {
        method: 'POST',
        body: JSON.stringify({ recipient_ids: recipientIds, action }),
      });
      fetchQueue();
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !data) {
    return <div className="text-muted text-sm py-12 text-center">Connecting to live queue worker...</div>;
  }

  const isRunning = data?.status === 'running';
  const isPaused = data?.status === 'paused';
  const activeCamp = data?.active_campaign;
  const stats = data?.active_stats;
  const uncertainList = data?.uncertain_mails || [];

  const progressPercent = stats?.total > 0 ? Math.round((stats.sent / stats.total) * 100) : 0;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Status & Controls */}
      <div className="bg-malt rounded-xl border border-turmeric/15 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              isRunning
                ? 'bg-turmeric text-malt-dark shadow-sm'
                : isPaused
                ? 'bg-warning/20 text-warning border border-warning/30'
                : 'bg-malt-raised text-muted'
            }`}
          >
            <Clock className={`w-5 h-5 ${isRunning ? 'animate-spin' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-lg text-ghost">Queue Status:</h3>
              <span
                className={`px-2.5 py-0.5 rounded text-xs font-mono uppercase font-bold tracking-wider ${
                  isRunning
                    ? 'bg-turmeric text-malt-dark animate-pulse'
                    : isPaused
                    ? 'bg-warning/20 text-warning border border-warning/30'
                    : 'bg-malt-raised text-muted'
                }`}
              >
                {data?.status || 'idle'}
              </span>
            </div>
            <p className="text-xs text-muted mt-0.5">
              {data?.paused_reason || (isRunning ? 'Background worker active and ticking' : 'Queue is standing by')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isRunning ? (
            <button
              onClick={handlePause}
              disabled={actionLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-malt-raised border border-turmeric/20 text-xs text-ghost hover:text-turmeric hover:border-turmeric/40 transition-colors"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Queue</span>
            </button>
          ) : (
            <button
              onClick={handleResume}
              disabled={actionLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-turmeric text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Resume Queue</span>
            </button>
          )}
        </div>
      </div>

      {/* Uncertain Review Banner (Crash / Sleep Interruption Recovery) */}
      {uncertainList.length > 0 && (
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-5 space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5 text-warning">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <h4 className="font-display font-bold text-sm text-ghost">
                Interrupted Mails Need Your Decision ({uncertainList.length})
              </h4>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  handleResolveUncertain(
                    uncertainList.map((u: any) => u.id),
                    'mark_sent'
                  )
                }
                className="px-3 py-1 rounded bg-malt-raised border border-emerald/30 text-emerald text-xs font-medium hover:bg-emerald/10"
              >
                Mark All as Sent
              </button>
              <button
                onClick={() =>
                  handleResolveUncertain(
                    uncertainList.map((u: any) => u.id),
                    'retry'
                  )
                }
                className="px-3 py-1 rounded bg-malt-raised border border-turmeric/30 text-turmeric text-xs font-medium hover:bg-turmeric/10"
              >
                Retry All
              </button>
            </div>
          </div>
          <p className="text-xs text-muted">
            The laptop or app stopped while sending these emails. Check your Gmail <strong>Sent</strong> folder to verify whether Google accepted them before retrying, to guarantee you never send duplicates.
          </p>

          <div className="divide-y divide-warning/15 border-t border-warning/15 pt-2 space-y-1">
            {uncertainList.map((u: any) => (
              <div key={u.id} className="pt-2 flex items-center justify-between text-xs">
                <div>
                  <strong className="text-ghost">{u.name}</strong>{' '}
                  <span className="font-mono text-muted text-[11px]">&lt;{u.email_norm}&gt;</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleResolveUncertain([u.id], 'mark_sent')}
                    className="text-[11px] text-emerald underline hover:brightness-125"
                  >
                    I see it in Sent (Mark Sent)
                  </button>
                  <button
                    onClick={() => handleResolveUncertain([u.id], 'retry')}
                    className="text-[11px] text-turmeric underline hover:brightness-125"
                  >
                    Not in Sent (Retry)
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Running Campaign Card */}
      {activeCamp ? (
        <div className="bg-malt rounded-xl border border-turmeric/15 p-6 space-y-5">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-turmeric/10 text-turmeric border border-turmeric/20">
                  Active Campaign
                </span>
                <span className="text-xs text-muted font-mono">
                  Window: {activeCamp.window_start || '19:00'} – {activeCamp.window_end || '23:00'} IST
                </span>
              </div>
              <h4 className="font-display font-bold text-xl text-ghost">{activeCamp.name}</h4>
              <p className="text-xs text-muted">
                List: <strong className="text-ghost">{activeCamp.list_name}</strong> · Resume:{' '}
                <strong className="text-ghost">{activeCamp.resume_send_as || 'None'}</strong>
              </p>
            </div>

            <div className="flex items-center gap-2">
              {stats?.failed > 0 && (
                <button
                  onClick={() => handleRetryFailed(activeCamp.id)}
                  className="px-3 py-1.5 rounded-lg bg-malt-raised border border-imperial/30 text-xs text-imperial hover:bg-imperial/10 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry {stats.failed} Failed</span>
                </button>
              )}

              <button
                onClick={() => handleCancel(activeCamp.id)}
                className="px-3 py-1.5 rounded-lg bg-malt-raised border border-imperial/30 text-xs text-imperial hover:bg-imperial/10 flex items-center gap-1.5"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Cancel Campaign</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted">
                Sending Progress: <strong className="text-turmeric font-mono">{stats?.sent || 0}</strong> of{' '}
                <strong className="text-ghost font-mono">{stats?.total || 0}</strong> emails sent
              </span>
              <span className="font-mono text-turmeric font-semibold">{progressPercent}%</span>
            </div>
            <div className="w-full h-3 bg-malt-dark rounded-full overflow-hidden p-0.5 border border-turmeric/15">
              <div
                className="h-full bg-turmeric rounded-full transition-all duration-500 ease-out shadow-sm"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Timing & Batch Sub-Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="bg-malt-raised p-4 rounded-xl border border-turmeric/10 space-y-1">
              <span className="text-muted text-[11px] block">Current Batch Progress</span>
              <div className="flex items-baseline gap-1.5">
                <strong className="font-mono text-xl text-ghost">{data?.batch_sent || 0}</strong>
                <span className="text-xs text-muted">/ 10 in this burst</span>
              </div>
            </div>

            <div className="bg-malt-raised p-4 rounded-xl border border-turmeric/10 space-y-1">
              <span className="text-muted text-[11px] block">Next Email Dispatch</span>
              {data?.seconds_to_next_send !== null && data?.seconds_to_next_send > 0 ? (
                <div className="flex items-baseline gap-1.5">
                  <strong className="font-mono text-xl text-turmeric">{data.seconds_to_next_send}s</strong>
                  <span className="text-xs text-muted">countdown</span>
                </div>
              ) : (
                <span className="text-xs text-emerald font-semibold flex items-center gap-1">
                  <Hourglass className="w-3.5 h-3.5" /> Ready for next tick
                </span>
              )}
            </div>

            <div className="bg-malt-raised p-4 rounded-xl border border-turmeric/10 space-y-1">
              <span className="text-muted text-[11px] block">Sending Hours Status</span>
              {data?.is_window_open ? (
                <span className="text-xs text-emerald font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Window Open (IST)
                </span>
              ) : (
                <span className="text-xs text-warning font-semibold flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> Outside Window (Sleeping)
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-malt rounded-xl border border-turmeric/15 p-12 text-center space-y-3">
          <Clock className="w-10 h-10 text-turmeric/50 mx-auto" />
          <h4 className="font-display font-bold text-base text-ghost">No Active Campaign in Queue</h4>
          <p className="text-xs text-muted max-w-sm mx-auto">
            When you complete the 5-step wizard and confirm a campaign, it will automatically begin sending here inside your configured hours.
          </p>
        </div>
      )}

      {/* Upcoming Waiting Queue */}
      {data?.waiting_campaigns?.length > 0 && (
        <div className="bg-malt rounded-xl border border-turmeric/15 p-5 space-y-3">
          <h4 className="font-display font-semibold text-sm text-ghost">Next Campaigns Waiting in Line</h4>
          <div className="divide-y divide-turmeric/10">
            {data.waiting_campaigns.map((w: any, idx: number) => (
              <div key={w.id} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-muted">{idx + 1}.</span>
                  <strong className="text-ghost">{w.name}</strong>
                </div>
                <span className="font-mono text-turmeric">{w.count} recipients</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
