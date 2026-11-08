import React, { useEffect, useState } from 'react';
import {
  Send,
  CheckCircle2,
  XCircle,
  MessageSquareQuote,
  ArrowUpRight,
  Plus,
  Play,
  FileSpreadsheet,
  FileText,
  Sliders,
  Calendar,
  Sparkles,
  TrendingUp,
  Clock,
  Shield,
  Layers,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';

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
      <div className="flex items-center justify-center py-24 text-muted text-sm gap-2">
        <span className="w-2 h-2 rounded-full bg-turmeric animate-ping" />
        <span>Loading dispatch analytics...</span>
      </div>
    );
  }

  const maxHistoryCount = Math.max(10, ...data.history_14d.map((d) => d.count));
  const todayProgressPct = Math.min(100, Math.round((data.today_sent / (data.daily_cap || 70)) * 100));

  return (
    <div className="space-y-7 max-w-7xl mx-auto">
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: All-Time Sent */}
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-5 shadow-card hover:border-turmeric/30 transition-all duration-200 relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono tracking-wider text-muted uppercase font-medium">
              Sent (All Time)
            </span>
            <div className="w-8 h-8 rounded-lg bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric group-hover:scale-110 transition-transform">
              <Send className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost tracking-tight">
              {data.total_sent.toLocaleString()}
            </span>
            <span className="text-xs text-muted font-medium">emails</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Clean Deliverability</span>
          </div>
        </div>

        {/* Card 2: Today's Quota */}
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-5 shadow-card hover:border-turmeric/30 transition-all duration-200 relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-turmeric/20 to-transparent" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono tracking-wider text-muted uppercase font-medium">
              Today's Quota
            </span>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-turmeric/10 text-turmeric border border-turmeric/20">
              Cap: {data.daily_cap}
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost tracking-tight">{data.today_sent}</span>
            <span className="text-xs text-muted font-medium">/ {data.daily_cap} sent</span>
          </div>
          <div className="mt-3 w-full bg-malt-raised rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-amber-500 to-turmeric h-full rounded-full transition-all duration-500 shadow-glow-sm"
              style={{ width: `${Math.max(4, todayProgressPct)}%` }}
            />
          </div>
        </div>

        {/* Card 3: Success Rate */}
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-5 shadow-card hover:border-emerald-500/30 transition-all duration-200 relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono tracking-wider text-muted uppercase font-medium">
              Success Rate
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost tracking-tight">{data.success_rate}%</span>
            <span className="text-xs text-emerald-400 font-medium">
              {data.total_failed === 0 ? '0 failed' : `${data.total_failed} failed`}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted font-mono">
            <span>High-reputation Gmail API</span>
          </div>
        </div>

        {/* Card 4: Replies Tracked */}
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-5 shadow-card hover:border-indigo-500/30 transition-all duration-200 relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono tracking-wider text-muted uppercase font-medium">
              Replies Tracked
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <MessageSquareQuote className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost tracking-tight">{data.total_replied}</span>
            <span className="text-xs text-muted font-medium">interviews / replies</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-indigo-300 font-medium">
            <span>Threaded Follow-ups ready</span>
          </div>
        </div>
      </div>

      {/* Active Campaign Status or Command Center Banner */}
      {data.active_campaign ? (
        <div className="bg-gradient-to-r from-malt/95 via-malt/90 to-malt-raised rounded-2xl border border-turmeric/35 p-6 shadow-glow flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-turmeric to-amber-600" />
          <div className="space-y-2 flex-1 w-full pl-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-turmeric animate-ping" />
              <span className="text-xs font-mono uppercase tracking-wider text-turmeric font-semibold">
                Active Sending Queue
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-ghost">{data.active_campaign.name}</h3>
            <p className="text-xs text-muted font-medium">
              Dispatched <strong className="text-turmeric font-mono font-bold">{data.active_campaign.sent}</strong> of{' '}
              <strong className="text-ghost font-mono">{data.active_campaign.total}</strong> recipients
              {data.active_campaign.pending > 0 && ` (${data.active_campaign.pending} remaining)`}
            </p>
            <div className="w-full bg-malt-raised rounded-full h-2 overflow-hidden max-w-lg border border-white/[0.06]">
              <div
                className="bg-gradient-to-r from-amber-500 to-turmeric h-full rounded-full transition-all duration-500"
                style={{
                  width: `${
                    data.active_campaign.total > 0
                      ? Math.round((data.active_campaign.sent / data.active_campaign.total) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
          <Link
            to="/queue"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Open Live Queue Control</span>
          </Link>
        </div>
      ) : (
        <div className="bg-gradient-to-b from-malt/90 to-malt/60 backdrop-blur-md rounded-2xl border border-white/[0.08] p-7 shadow-card flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric shrink-0 shadow-glow-sm">
              <Send className="w-6 h-6 stroke-[1.8]" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <h4 className="font-display text-base font-bold text-ghost">Queue is Ready & Idle</h4>
              </div>
              <p className="text-xs text-muted max-w-md font-medium">
                No active campaign in flight. Your safe pacing window is set to{' '}
                <strong className="text-ghost font-mono">19:00–23:00 IST</strong> with batches of 10.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/lists"
              className="px-4 py-2 rounded-xl bg-malt-raised border border-white/[0.08] text-xs font-medium text-muted hover:text-ghost hover:border-white/20 transition-colors"
            >
              Upload Contacts
            </Link>
            <button
              onClick={() => {
                apiRequest<any>('/api/campaigns', { method: 'POST', body: JSON.stringify({}) })
                  .then((res) => navigate(`/campaigns/${res.campaign.id}`))
                  .catch(() => navigate('/campaigns'));
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Launch Campaign Wizard</span>
            </button>
          </div>
        </div>
      )}

      {/* 14-Day Delivery History Chart */}
      <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-6 shadow-card space-y-4 relative">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-ghost text-sm">14-Day Delivery Activity</h4>
              <p className="text-[11px] text-muted font-medium">Daily dispatched email volume and deliverability</p>
            </div>
          </div>
          <span className="text-xs font-mono text-muted bg-malt-raised px-2.5 py-1 rounded-lg border border-white/[0.06]">
            {hoveredBar ? (
              <>
                <strong className="text-turmeric">{hoveredBar.count} sent</strong> on {hoveredBar.label}
              </>
            ) : (
              'Hover bars to inspect'
            )}
          </span>
        </div>

        {/* Bar chart container */}
        <div className="pt-4 pb-2">
          <div className="h-44 flex items-end justify-between gap-1.5 sm:gap-2.5 px-2">
            {data.history_14d.map((item, idx) => {
              const heightPct = Math.max(8, Math.round((item.count / maxHistoryCount) * 100));
              const isToday = idx === data.history_14d.length - 1;

              return (
                <div
                  key={item.date}
                  className="flex-1 flex flex-col items-center gap-2.5 group relative h-full justify-end cursor-pointer"
                  onMouseEnter={() => setHoveredBar({ label: item.label, count: item.count, date: item.date })}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  {/* Floating tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 transition-all duration-150 absolute -top-9 bg-malt-raised border border-white/20 text-ghost text-[10px] px-2 py-1 rounded-md shadow-xl pointer-events-none whitespace-nowrap z-20 font-mono">
                    <strong>{item.count}</strong> mails sent
                  </div>

                  {/* Bar */}
                  <div
                    className={`w-full max-w-[28px] rounded-t-md transition-all duration-300 relative ${
                      item.count > 0
                        ? isToday
                          ? 'bg-gradient-to-t from-amber-600 to-turmeric shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                          : 'bg-gradient-to-t from-amber-600/40 to-turmeric/80 hover:to-turmeric'
                        : 'bg-malt-raised/60 hover:bg-malt-raised border-t border-white/[0.05]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />

                  {/* Date label */}
                  <span
                    className={`text-[10px] font-mono whitespace-nowrap truncate w-full text-center transition-colors ${
                      isToday ? 'text-turmeric font-bold' : 'text-subtle group-hover:text-muted'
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

      {/* Quick Action Dock */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/campaigns"
          className="bg-malt/90 backdrop-blur-md p-4 rounded-2xl border border-white/[0.08] hover:border-turmeric/40 hover:bg-malt-raised transition-all duration-200 flex items-center gap-3.5 group shadow-card"
        >
          <div className="w-10 h-10 rounded-xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric group-hover:scale-105 transition-transform">
            <Plus className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <h5 className="text-xs font-bold text-ghost group-hover:text-turmeric transition-colors truncate">
              New Campaign
            </h5>
            <p className="text-[11px] text-muted truncate">Draft & schedule outreach</p>
          </div>
          <ArrowUpRight className="w-4 h-4 ml-auto text-subtle group-hover:text-turmeric transition-colors" />
        </Link>

        <Link
          to="/lists"
          className="bg-malt/90 backdrop-blur-md p-4 rounded-2xl border border-white/[0.08] hover:border-turmeric/40 hover:bg-malt-raised transition-all duration-200 flex items-center gap-3.5 group shadow-card"
        >
          <div className="w-10 h-10 rounded-xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric group-hover:scale-105 transition-transform">
            <FileSpreadsheet className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <h5 className="text-xs font-bold text-ghost group-hover:text-turmeric transition-colors truncate">
              Import Contacts
            </h5>
            <p className="text-[11px] text-muted truncate">Clean Excel & CSV data</p>
          </div>
          <ArrowUpRight className="w-4 h-4 ml-auto text-subtle group-hover:text-turmeric transition-colors" />
        </Link>

        <Link
          to="/resumes"
          className="bg-malt/90 backdrop-blur-md p-4 rounded-2xl border border-white/[0.08] hover:border-turmeric/40 hover:bg-malt-raised transition-all duration-200 flex items-center gap-3.5 group shadow-card"
        >
          <div className="w-10 h-10 rounded-xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric group-hover:scale-105 transition-transform">
            <FileText className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <h5 className="text-xs font-bold text-ghost group-hover:text-turmeric transition-colors truncate">
              PDF Resumes
            </h5>
            <p className="text-[11px] text-muted truncate">Role-tagged & custom named</p>
          </div>
          <ArrowUpRight className="w-4 h-4 ml-auto text-subtle group-hover:text-turmeric transition-colors" />
        </Link>

        <Link
          to="/settings"
          className="bg-malt/90 backdrop-blur-md p-4 rounded-2xl border border-white/[0.08] hover:border-turmeric/40 hover:bg-malt-raised transition-all duration-200 flex items-center gap-3.5 group shadow-card"
        >
          <div className="w-10 h-10 rounded-xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric group-hover:scale-105 transition-transform">
            <Sliders className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <h5 className="text-xs font-bold text-ghost group-hover:text-turmeric transition-colors truncate">
              Quota & Limits
            </h5>
            <p className="text-[11px] text-muted truncate">70/day cap & IST hours</p>
          </div>
          <ArrowUpRight className="w-4 h-4 ml-auto text-subtle group-hover:text-turmeric transition-colors" />
        </Link>
      </div>
    </div>
  );
};
