import React, { useEffect, useState } from 'react';
import {
  Send,
  Play,
  FileSpreadsheet,
  FileText,
  Sliders,
  Calendar,
  Bookmark,
  Layers,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { StampCard } from '../components/ui/StampCard';
import { PostmarkBadge } from '../components/ui/PostmarkBadge';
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

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Grid: Level 1 (Hero Stamp Card) + Level 2 (Ledger Row) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEVEL 1: HERO STAMP CARD (The one number that matters) */}
        <div className="lg:col-span-5">
          <StampCard
            className="h-full bg-surface"
            innerClassName="flex flex-col justify-between h-full min-h-[190px]"
          >
            {/* Watermark in corner */}
            <div className="absolute right-2 top-2 pointer-events-none">
              <PostmarkBadge variant="watermark" label="POSTAGE" date="IST 19:00" className="w-20 h-20" />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-faint font-semibold">
                  TODAY'S POSTAL DISPATCH
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface border border-postal text-turmeric font-semibold">
                  CAP: {data.daily_cap}
                </span>
              </div>

              {/* Big Display Number in Fraunces */}
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-5xl font-bold text-ghost tracking-tight tabular-nums">
                  {data.today_sent}
                </span>
                <span className="font-mono text-sm text-muted">
                  / {data.daily_cap} letters sent
                </span>
              </div>

              <p className="text-xs text-muted font-sans mt-2">
                {remainingToday > 0
                  ? `${remainingToday} slots remaining for tonight's window (19:00–23:00 IST).`
                  : 'Daily quota completed. Subsequent mail safely queued for tomorrow.'}
              </p>
            </div>

            {/* Progress bar */}
            <div className="mt-4 pt-3 border-t border-postal/60">
              <div className="flex items-center justify-between text-[10px] font-mono text-faint mb-1.5">
                <span>DAILY PACING</span>
                <span className="text-turmeric">{quotaPct}%</span>
              </div>
              <div className="w-full bg-surface-2 rounded-full h-2 overflow-hidden border border-postal/40">
                <div
                  className="bg-turmeric h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(3, quotaPct)}%` }}
                />
              </div>
            </div>
          </StampCard>
        </div>

        {/* LEVEL 2: COHESIVE DISPATCH LEDGER (Mono numbers, tiny labels, hairline dividers) */}
        <div className="lg:col-span-7 bg-surface rounded-lg border border-postal shadow-postal-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-postal pb-3">
            <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-faint font-semibold">
              DISPATCH LEDGER (ALL-TIME AUDIT)
            </span>
            <span className="text-[10px] font-mono text-faint">
              VERIFIED RECORD
            </span>
          </div>

          <div className="grid grid-cols-3 divide-x divide-postal py-6">
            {/* Ledger Col 1 */}
            <div className="px-5 first:pl-0">
              <span className="text-[10px] font-mono uppercase tracking-wider text-faint block">
                DELIVERED
              </span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-semibold text-ghost tabular-nums">
                  {data.total_sent.toLocaleString()}
                </span>
              </div>
              <span className="text-[11px] font-sans text-muted block mt-1">
                Outbound letters
              </span>
            </div>

            {/* Ledger Col 2 */}
            <div className="px-5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-faint block">
                DELIVERABILITY
              </span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-semibold text-success tabular-nums">
                  {data.success_rate}%
                </span>
              </div>
              <span className="text-[11px] font-mono text-faint block mt-1">
                {data.total_failed === 0 ? (
                  <span className="text-success">0 failed</span>
                ) : (
                  <span className="text-danger font-semibold">{data.total_failed} bounced</span>
                )}
              </span>
            </div>

            {/* Ledger Col 3 */}
            <div className="px-5 last:pr-0">
              <span className="text-[10px] font-mono uppercase tracking-wider text-faint block">
                REPLIES LOGGED
              </span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-semibold text-ghost tabular-nums">
                  {data.total_replied}
                </span>
              </div>
              <span className="text-[11px] font-sans text-muted block mt-1">
                Interviews & answers
              </span>
            </div>
          </div>

          <div className="border-t border-postal pt-3 flex items-center justify-between text-xs text-faint font-mono">
            <span>Direct SMTP / OAuth 2.0 Engine</span>
            <Link to="/history" className="text-turmeric hover:underline font-sans text-xs">
              View Audit History →
            </Link>
          </div>
        </div>
      </div>

      {/* Middle Section: Active Queue or Clean Envelope Empty State */}
      {data.active_campaign ? (
        <div className="bg-surface rounded-lg border border-postal-strong p-6 shadow-postal-card relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-turmeric animate-sending" />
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
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-turmeric text-accent-ink font-semibold text-xs tracking-wide shadow-btn-pressed hover:-translate-y-0.5 active:translate-y-0 transition-all self-start sm:self-auto"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Open Queue Controls</span>
            </Link>
          </div>
        </div>
      ) : (
        <EnvelopeEmpty
          headline="Queue is Ready & Idle"
          subline="No outreach campaign is currently running. Start a targeted job application campaign or inspect your uploaded contacts."
          actionLabel="Launch Campaign Wizard"
          onAction={() => {
            apiRequest<any>('/api/campaigns', { method: 'POST', body: JSON.stringify({}) })
              .then((res) => navigate(`/campaigns/${res.campaign.id}`))
              .catch(() => navigate('/campaigns'));
          }}
        />
      )}

      {/* 14-Day Delivery History Chart (Level 2: Normal card with Turmeric bars & dotted grid) */}
      <div className="bg-surface rounded-lg border border-postal p-6 shadow-postal-card relative">
        {/* Subtle Postmark Watermark in Header */}
        <div className="absolute right-6 top-4 pointer-events-none">
          <PostmarkBadge variant="watermark" label="RMS OUTBOUND" date="PAID 14D" className="w-24 h-24" />
        </div>

        <div className="flex items-center justify-between border-b border-postal pb-3 relative z-10">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-turmeric" />
            <div>
              <h4 className="font-display font-semibold text-ghost text-base">14-Day Outbound Record</h4>
              <p className="text-[11px] text-muted">Daily dispatched email volume over the last fortnight</p>
            </div>
          </div>
          <span className="text-xs font-mono text-muted bg-surface-2 px-2.5 py-1 rounded border border-postal">
            {hoveredBar ? (
              <>
                <strong className="text-turmeric">{hoveredBar.count} sent</strong> on {hoveredBar.label}
              </>
            ) : (
              'Hover bars for count'
            )}
          </span>
        </div>

        {/* Bar chart container with thin axes and faint dotted grid */}
        <div className="pt-6 pb-2 relative z-10">
          <div
            className="h-44 flex items-end justify-between gap-2 px-3 border-b border-postal relative"
            style={{
              backgroundImage: 'radial-gradient(rgba(255, 191, 11, 0.1) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          >
            {data.history_14d.map((item, idx) => {
              const heightPct = Math.max(6, Math.round((item.count / maxHistoryCount) * 100));
              const isToday = idx === data.history_14d.length - 1;

              return (
                <div
                  key={item.date}
                  className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end cursor-pointer"
                  onMouseEnter={() => setHoveredBar({ label: item.label, count: item.count, date: item.date })}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  {/* Floating tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-surface-3 border border-postal-strong text-ghost text-[10px] px-2 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-20 font-mono">
                    <strong>{item.count}</strong> sent
                  </div>

                  {/* Solid Turmeric Bar (No gradients) */}
                  <div
                    className={`w-full max-w-[22px] rounded-t transition-all ${
                      item.count > 0
                        ? isToday
                          ? 'bg-turmeric'
                          : 'bg-turmeric/80 hover:bg-turmeric'
                        : 'bg-surface-2/70 hover:bg-surface-2'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />

                  {/* Date label */}
                  <span
                    className={`text-[10px] font-mono whitespace-nowrap truncate w-full text-center ${
                      isToday ? 'text-turmeric font-bold' : 'text-faint'
                    }`}
                  >
                    {item.label.split(' ')[1] || item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* LEVEL 3: QUIET BLOCKS (No border, only background --surface-2) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/campaigns"
          className="bg-surface-2 p-4 rounded-lg hover:bg-surface-3 transition-colors flex items-center gap-3.5 group select-none"
        >
          <div className="w-9 h-9 rounded bg-surface flex items-center justify-center text-turmeric shrink-0">
            <Send className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h5 className="text-xs font-semibold text-ghost group-hover:text-turmeric transition-colors truncate">
              Outreach Campaigns
            </h5>
            <p className="text-[11px] text-muted truncate">Draft, schedule & send</p>
          </div>
        </Link>

        <Link
          to="/lists"
          className="bg-surface-2 p-4 rounded-lg hover:bg-surface-3 transition-colors flex items-center gap-3.5 group select-none"
        >
          <div className="w-9 h-9 rounded bg-surface flex items-center justify-center text-turmeric shrink-0">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h5 className="text-xs font-semibold text-ghost group-hover:text-turmeric transition-colors truncate">
              Contact Lists
            </h5>
            <p className="text-[11px] text-muted truncate">Clean Excel & CSV data</p>
          </div>
        </Link>

        <Link
          to="/resumes"
          className="bg-surface-2 p-4 rounded-lg hover:bg-surface-3 transition-colors flex items-center gap-3.5 group select-none"
        >
          <div className="w-9 h-9 rounded bg-surface flex items-center justify-center text-turmeric shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h5 className="text-xs font-semibold text-ghost group-hover:text-turmeric transition-colors truncate">
              PDF Resumes
            </h5>
            <p className="text-[11px] text-muted truncate">Role-tagged attachments</p>
          </div>
        </Link>

        <Link
          to="/settings"
          className="bg-surface-2 p-4 rounded-lg hover:bg-surface-3 transition-colors flex items-center gap-3.5 group select-none"
        >
          <div className="w-9 h-9 rounded bg-surface flex items-center justify-center text-turmeric shrink-0">
            <Sliders className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h5 className="text-xs font-semibold text-ghost group-hover:text-turmeric transition-colors truncate">
              Quota & Limits
            </h5>
            <p className="text-[11px] text-muted truncate">Daily cap & IST hours</p>
          </div>
        </Link>
      </div>
    </div>
  );
};
