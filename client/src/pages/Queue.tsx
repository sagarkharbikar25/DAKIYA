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
  Zap,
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
    return (
      <div className="flex items-center justify-center py-24 text-muted text-sm gap-2">
        <span className="w-2 h-2 rounded-full bg-turmeric animate-ping" />
        <span>Connecting to live queue worker...</span>
      </div>
    );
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
      <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-5 shadow-card flex flex-wrap items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="flex items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              isRunning
                ? 'bg-gradient-to-br from-turmeric to-amber-600 text-malt-dark shadow-glow-sm'
                : isPaused
                ? 'bg-amber-500/10 text-turmeric border border-amber-500/30'
                : 'bg-malt-raised text-muted border border-white/[0.06]'
            }`}
          >
            <Clock className={`w-5 h-5 ${isRunning ? 'animate-spin' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-lg text-ghost">Queue Status:</h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase font-bold tracking-wider ${
                  isRunning
                    ? 'bg-turmeric text-malt-dark animate-pulse shadow-glow-sm'
                    : isPaused
                    ? 'bg-amber-500/15 text-turmeric border border-amber-500/30'
                    : 'bg-malt-raised text-muted border border-white/[0.08]'
                }`}
              >
                {data?.status || 'idle'}
              </span>
            </div>
            <p className="text-xs text-muted mt-0.5 font-medium">
              {data?.paused_reason || (isRunning ? 'Background worker active and ticking' : 'Queue is standing by')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isRunning ? (
            <button
              onClick={handlePause}
              disabled={actionLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-malt-raised border border-white/[0.08] text-xs font-semibold text-ghost hover:text-turmeric hover:border-turmeric/40 transition-colors shadow-sm"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Queue</span>
            </button>
          ) : (
            <button
              onClick={handleResume}
              disabled={actionLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Resume Queue</span>
            </button>
          )}
        </div>
      </div>

      {/* Uncertain Review Banner (Crash / Sleep Interruption Recovery) */}
      {uncertainList.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 space-y-3 relative shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2.5 text-turmeric">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <h4 className="font-display font-bold text-sm text-ghost">
                Interrupted Mails Need Your Review ({uncertainList.length})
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
                className="px-3 py-1 rounded-lg bg-malt-raised border border-emerald-500/30 text-emerald-400 text-xs font-medium hover:bg-emerald-500/10 transition-colors"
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
                className="px-3 py-1 rounded-lg bg-malt-raised border border-turmeric/30 text-turmeric text-xs font-medium hover:bg-turmeric/10 transition-colors"
              >
                Retry All
              </button>
            </div>
          </div>

          <p className="text-xs text-muted font-medium">
            The laptop or app stopped while sending these emails. Check your Gmail <strong>Sent</strong> folder to verify whether Google accepted them before retrying, to guarantee you never send duplicates.
          </p>

          <div className="divide-y divide-white/[0.06] border-t border-white/[0.08] pt-2 space-y-1">
            {uncertainList.map((u: any) => (
              <div key={u.id} className="pt-2 flex items-center justify-between text-xs">
                <div>
                  <strong className="text-ghost">{u.name}</strong>{' '}
                  <span className="font-mono text-muted text-[11px]">&lt;{u.email_norm}&gt;</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleResolveUncertain([u.id], 'mark_sent')}
                    className="text-[11px] text-emerald-400 underline hover:brightness-125"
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
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-6 space-y-5 shadow-card relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-turmeric/20 to-transparent" />
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-turmeric/15 text-turmeric border border-turmeric/25 font-semibold">
                  Active Campaign
                </span>
                <span className="text-xs text-muted font-mono">
                  Window: {activeCamp.window_start || '19:00'} – {activeCamp.window_end || '23:00'} IST
                </span>
              </div>
              <h4 className="font-display font-bold text-xl text-ghost">{activeCamp.name}</h4>
              <p className="text-xs text-muted font-medium">
                List: <strong className="text-ghost">{activeCamp.list_name}</strong> · Resume:{' '}
                <strong className="text-ghost">{activeCamp.resume_send_as || 'None'}</strong>
              </p>
            </div>

            <div className="flex items-center gap-2">
              {stats?.failed > 0 && (
                <button
                  onClick={() => handleRetryFailed(activeCamp.id)}
                  className="px-3 py-1.5 rounded-xl bg-malt-raised border border-rose-500/30 text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry {stats.failed} Failed</span>
                </button>
              )}

              <button
                onClick={() => handleCancel(activeCamp.id)}
                className="px-3 py-1.5 rounded-xl bg-malt-raised border border-rose-500/30 text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-1.5 transition-colors"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Cancel Campaign</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-muted">
                Sending Progress: <strong className="text-turmeric font-mono font-bold">{stats?.sent || 0}</strong> of{' '}
                <strong className="text-ghost font-mono">{stats?.total || 0}</strong> emails sent
              </span>
              <span className="font-mono text-turmeric font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full h-3 bg-malt-raised rounded-full overflow-hidden p-0.5 border border-white/[0.06]">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-turmeric rounded-full transition-all duration-500 ease-out shadow-glow-sm"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Timing & Batch Sub-Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="bg-malt-raised p-4 rounded-xl border border-white/[0.06] space-y-1 shadow-sm">
              <span className="text-muted text-[11px] font-medium block">Current Batch Progress</span>
              <div className="flex items-baseline gap-1.5">
                <strong className="font-mono text-xl text-ghost font-bold">{data?.batch_sent || 0}</strong>
                <span className="text-xs text-muted font-medium">/ 10 in this burst</span>
              </div>
            </div>

            <div className="bg-malt-raised p-4 rounded-xl border border-white/[0.06] space-y-1 shadow-sm">
              <span className="text-muted text-[11px] font-medium block">Next Email Dispatch</span>
              {data?.seconds_to_next_send !== null && data?.seconds_to_next_send > 0 ? (
                <div className="flex items-baseline gap-1.5">
                  <strong className="font-mono text-xl text-turmeric font-bold">{data.seconds_to_next_send}s</strong>
                  <span className="text-xs text-muted font-medium">countdown</span>
                </div>
              ) : (
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                  <Hourglass className="w-3.5 h-3.5" /> Ready for next tick
                </span>
              )}
            </div>

            <div className="bg-malt-raised p-4 rounded-xl border border-white/[0.06] space-y-1 shadow-sm">
              <span className="text-muted text-[11px] font-medium block">Sending Hours Status</span>
              {data?.is_window_open ? (
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Window Open (IST)
                </span>
              ) : (
                <span className="text-xs text-turmeric font-semibold flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> Outside Window (Sleeping)
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-12 text-center space-y-3 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center mx-auto text-turmeric shadow-glow-sm">
            <Clock className="w-6 h-6 stroke-[1.8]" />
          </div>
          <h4 className="font-display font-bold text-base text-ghost">No Active Campaign in Queue</h4>
          <p className="text-xs text-muted max-w-sm mx-auto font-medium">
            When you complete the 5-step wizard and confirm a campaign, it will automatically begin sending here inside your configured hours.
          </p>
        </div>
      )}

      {/* Upcoming Waiting Queue */}
      {data?.waiting_campaigns?.length > 0 && (
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-5 space-y-3 shadow-card">
          <h4 className="font-display font-semibold text-sm text-ghost">Next Campaigns Waiting in Line</h4>
          <div className="divide-y divide-white/[0.06]">
            {data.waiting_campaigns.map((w: any, idx: number) => (
              <div key={w.id} className="py-2.5 flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-muted text-[11px]">{idx + 1}.</span>
                  <strong className="text-ghost">{w.name}</strong>
                </div>
                <span className="font-mono text-turmeric font-semibold">{w.count} recipients</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
