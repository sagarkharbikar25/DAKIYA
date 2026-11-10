import React, { useEffect, useState } from 'react';
import {
  Send,
  Play,
  Calendar,
  Layers,
  CheckCircle2,
  Clock,
  MessageSquare,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { StampCard } from '../components/ui/StampCard';
import { EnvelopeEmpty } from '../components/ui/EnvelopeEmpty';

interface DashboardData {
  total_sent: number;
  total_failed: number;
  total_replied: number;
  success_rate: number;
  today_sent: number;
  daily_cap: number;
  active_campaign: {
    id: number;
    name: string;
    status: string;
    total: number;
    sent: number;
    pending: number;
  } | null;
  history_14d: Array<{
    date: string;
    label: string;
    count: number;
  }>;
}

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredBar, setHoveredBar] = useState<{ label: string; count: number; date: string } | null>(null);
  const navigate = useNavigate();

  const fetchDashboard = () => {
    apiRequest<DashboardData>('/api/dashboard')
      .then((res) => setData(res))
      .catch((err) => console.error('Failed to load dashboard:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 6000);
    return () => clearInterval(interval);
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-24 text-muted text-xs font-mono gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-turmeric animate-ping" />
        <span>READING POSTAL DISPATCH LEDGER...</span>
      </div>
    );
  }

  const maxHistoryCount = Math.max(10, ...data.history_14d.map((d) => d.count));
  const remainingToday = Math.max(0, data.daily_cap - data.today_sent);
  const quotaPct = Math.min(100, Math.round((data.today_sent / (data.daily_cap || 70)) * 100));
  const deliveredCount = Math.max(0, data.total_sent - data.total_failed);

  return (
    <div className="space-y-5 max-w-7xl mx-auto select-none">
      {/* Top Grid: Hero Postage Stamp Card + Dispatch Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* LEVEL 1: HERO POSTAGE STAMP CARD */}
        <div className="lg:col-span-5">
          <StampCard
            className="h-full bg-surface"
            innerClassName="flex flex-col justify-between h-full min-h-[220px] relative overflow-hidden"
          >
            {/* Concentric Postmark Arcs Watermark */}
            <div className="absolute right-3 top-3 pointer-events-none opacity-20">
              <svg width="110" height="110" viewBox="0 0 120 120" fill="none" className="-rotate-12">
                <circle cx="60" cy="60" r="54" stroke="#FFBF0B" strokeWidth="2.5" strokeDasharray="6 4" />
                <circle cx="60" cy="60" r="42" stroke="#FFBF0B" strokeWidth="1.5" />
                <circle cx="60" cy="60" r="30" stroke="#FFBF0B" strokeWidth="2" strokeDasharray="3 3" />
                <path d="M60 20 C70 40 70 80 60 100" stroke="#FFBF0B" strokeWidth="2" />
                <path d="M20 60 C40 70 80 70 100 60" stroke="#FFBF0B" strokeWidth="2" />
              </svg>
            </div>

            <div className="space-y-3 relative z-10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-muted tracking-wide">
                  Sent Today:
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface border border-postal text-turmeric font-semibold">
                  CAP: {data.daily_cap}
                </span>
              </div>

              {/* Big Display Number matching reference */}
              <div className="flex items-baseline gap-2">
                <span className="font-display text-5xl sm:text-6xl font-bold text-ghost tracking-tight tabular-nums">
                  {data.today_sent}
                </span>
                <span className="text-3xl sm:text-4xl font-mono text-muted/60 font-light">
                  / {data.daily_cap}
                </span>
              </div>

              <p className="text-xs text-muted font-sans pt-1">
                {remainingToday > 0
                  ? `${remainingToday} dispatches remaining for tonight's window (19:00–23:00 IST).`
                  : 'Daily quota completed. Subsequent mail safely queued for tomorrow.'}
              </p>
            </div>

            {/* Pacing progress rail */}
            <div className="pt-3 border-t border-postal/50 relative z-10">
              <div className="flex items-center justify-between text-[10px] font-mono text-faint mb-1.5">
                <span>DAILY PACING BUFFER</span>
                <span className="text-turmeric font-bold">{quotaPct}%</span>
              </div>
              <div className="w-full bg-surface-2 rounded-full h-1.5 overflow-hidden border border-postal/30">
                <div
                  className="bg-turmeric h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(4, quotaPct)}%` }}
                />
              </div>
            </div>
          </StampCard>
        </div>

        {/* TOP RIGHT: DISPATCH ACTIVITY CHART */}
        <div className="lg:col-span-7 bg-surface rounded-xl border border-postal p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-postal pb-3 relative z-10">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-turmeric" />
              <h4 className="font-display font-semibold text-ghost text-base">Dispatch Activity Chart</h4>
            </div>
            <span className="text-xs font-mono text-muted bg-surface-2 px-2.5 py-0.5 rounded border border-postal">
              {hoveredBar ? (
                <>
                  <strong className="text-turmeric">{hoveredBar.count} sent</strong> ({hoveredBar.label})
                </>
              ) : (
                'Last 14 Days'
              )}
            </span>
          </div>

          {/* Golden Bar Chart with dotted grid */}
          <div className="pt-5 pb-1 relative z-10">
            <div
              className="h-36 flex items-end justify-between gap-2 px-2 border-b border-postal relative"
              style={{
                backgroundImage: 'radial-gradient(rgba(255, 191, 11, 0.12) 1px, transparent 1px)',
                backgroundSize: '14px 14px',
              }}
            >
              {data.history_14d.map((item, idx) => {
                const heightPct = Math.max(6, Math.round((item.count / maxHistoryCount) * 100));
                const isToday = idx === data.history_14d.length - 1;

                return (
                  <div
                    key={item.date}
                    className="flex-1 flex flex-col items-center gap-1.5 group relative h-full justify-end cursor-pointer"
                    onMouseEnter={() => setHoveredBar({ label: item.label, count: item.count, date: item.date })}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    {/* Tooltip */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-surface-3 border border-postal-strong text-ghost text-[10px] px-2 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-20 font-mono">
                      <strong>{item.count}</strong> sent
                    </div>

                    {/* Warm Gold Bar matching reference */}
                    <div
                      className={`w-full max-w-[20px] rounded-t transition-all ${
                        item.count > 0
                          ? isToday
                            ? 'bg-turmeric shadow-[0_0_8px_rgba(255,191,11,0.5)]'
                            : 'bg-turmeric/85 hover:bg-turmeric'
                          : 'bg-surface-2/80 hover:bg-surface-2'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span
                      className={`text-[9px] font-mono leading-none ${
                        isToday ? 'text-turmeric font-bold' : 'text-faint'
                      }`}
                    >
                      {item.label.slice(0, 3)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE ROW: 4-CARD METRIC LEDGER (Sent, Delivered, Success Rate, Replies) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Card 1: Sent */}
        <div className="bg-surface rounded-xl border border-postal p-5 shadow-sm space-y-1.5 hover:border-postal-strong transition-colors">
          <span className="text-xs font-mono text-muted block">Sent:</span>
          <div className="font-display text-3xl font-bold text-ghost tabular-nums">
            {data.total_sent.toLocaleString()}
          </div>
          <span className="text-[11px] font-mono text-faint block">Total queued letters</span>
        </div>

        {/* Card 2: Delivered */}
        <div className="bg-surface rounded-xl border border-postal p-5 shadow-sm space-y-1.5 hover:border-postal-strong transition-colors">
          <span className="text-xs font-mono text-muted block">Delivered:</span>
          <div className="font-display text-3xl font-bold text-ghost tabular-nums">
            {deliveredCount.toLocaleString()}
          </div>
          <span className="text-[11px] font-mono text-emerald-400 block">Accepted by Gmail</span>
        </div>

        {/* Card 3: Success Rate */}
        <div className="bg-surface rounded-xl border border-postal p-5 shadow-sm space-y-1.5 hover:border-postal-strong transition-colors">
          <span className="text-xs font-mono text-muted block">Success Rate:</span>
          <div className="font-display text-3xl font-bold text-ghost tabular-nums">
            {data.success_rate}%
          </div>
          <span className="text-[11px] font-mono text-faint block">
            {data.total_failed === 0 ? '0 delivery failures' : `${data.total_failed} bounces filtered`}
          </span>
        </div>

        {/* Card 4: Replies */}
        <div className="bg-surface rounded-xl border border-postal p-5 shadow-sm space-y-1.5 hover:border-postal-strong transition-colors">
          <span className="text-xs font-mono text-muted block">Replies:</span>
          <div className="font-display text-3xl font-bold text-ghost tabular-nums">
            {data.total_replied}
          </div>
          <span className="text-[11px] font-mono text-turmeric block">Recruiter responses</span>
        </div>
      </div>

      {/* BOTTOM ROW: METRIC LEDGER PROGRESS STRIP */}
      <div className="bg-surface rounded-xl border border-postal p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-muted font-medium">4card Metric Ledger</span>
          <span className="text-faint text-[11px]">Syncing to SQLite vault</span>
        </div>
        <div className="w-full bg-surface-2 rounded-full h-2 overflow-hidden border border-postal/40 relative">
          <div
            className="bg-gradient-to-r from-turmeric to-amber-400 h-full rounded-full shadow-[0_0_10px_rgba(255,191,11,0.6)]"
            style={{ width: `${Math.max(12, quotaPct)}%` }}
          />
        </div>
      </div>

      {/* ACTIVE CAMPAIGN OR IDLE STATE */}
      {data.active_campaign ? (
        <div className="bg-surface rounded-xl border border-postal-strong p-6 shadow-sm relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-turmeric animate-ping" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-turmeric font-semibold">
                  DISPATCH IN FLIGHT
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-ghost">{data.active_campaign.name}</h3>
              <p className="text-xs text-muted font-mono">
                Dispatched <strong className="text-turmeric">{data.active_campaign.sent}</strong> / {data.active_campaign.total} recipients
                {data.active_campaign.pending > 0 && ` (${data.active_campaign.pending} remaining)`}
              </p>
            </div>

            <Link
              to="/queue"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-turmeric text-accent-ink font-semibold text-xs tracking-wide shadow-sm hover:brightness-105 active:scale-[0.98] transition-all self-start sm:self-auto"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Open Queue Controls</span>
            </Link>
          </div>
        </div>
      ) : (
        <EnvelopeEmpty
          headline="Postal Queue Ready"
          subline="No outreach campaign is currently running. Select a target candidate list and template to launch your next batch."
          actionLabel="Launch Campaign Wizard"
          onAction={() => {
            apiRequest<any>('/api/campaigns', { method: 'POST', body: JSON.stringify({}) })
              .then((res) => navigate(`/campaigns/${res.campaign.id}`))
              .catch(() => navigate('/campaigns'));
          }}
        />
      )}
    </div>
  );
};
