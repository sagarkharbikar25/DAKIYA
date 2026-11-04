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
  const [hoveredBar, setHoveredBar] = useState<{ label: string; count: number } | null>(null);
  const navigate = useNavigate();

  const fetchDashboard = () => {
    apiRequest<DashboardData>('/api/dashboard')
      .then((res) => setData(res))
      .catch((err) => console.error('Failed to load dashboard:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  if (loading || !data) {
    return <div className="text-muted text-sm py-12 text-center">Loading outreach analytics...</div>;
  }

  const maxHistoryCount = Math.max(10, ...data.history_14d.map((d) => d.count));
  const todayProgressPct = Math.min(100, Math.round((data.today_sent / (data.daily_cap || 200)) * 100));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* All-time sent */}
        <div className="bg-malt p-5 rounded-xl border border-turmeric/15 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted uppercase tracking-wider">Sent (All Time)</span>
            <Send className="w-4 h-4 text-turmeric" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost">{data.total_sent}</span>
            <span className="text-xs text-muted">mails</span>
          </div>
        </div>

        {/* Today's Cap */}
        <div className="bg-malt p-5 rounded-xl border border-turmeric/15 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted uppercase tracking-wider">Today's Quota</span>
            <span className="text-xs font-mono text-turmeric font-semibold">Cap: {data.daily_cap}</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost">{data.today_sent}</span>
            <span className="text-xs text-muted">/ {data.daily_cap} sent</span>
          </div>
          {/* Progress bar */}
          <div className="mt-3 w-full bg-malt-dark rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-turmeric h-full rounded-full transition-all duration-500"
              style={{ width: `${todayProgressPct}%` }}
            />
          </div>
        </div>

        {/* Success Rate */}
        <div className="bg-malt p-5 rounded-xl border border-turmeric/15 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted uppercase tracking-wider">Success Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost">{data.success_rate}%</span>
            <span className="text-xs text-emerald">{data.total_failed} failed</span>
          </div>
        </div>

        {/* Replies Tracked */}
        <div className="bg-malt p-5 rounded-xl border border-turmeric/15 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted uppercase tracking-wider">Replies Tracked</span>
            <MessageSquareQuote className="w-4 h-4 text-persian-light" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ghost">{data.total_replied}</span>
            <span className="text-xs text-muted">replies recorded</span>
          </div>
        </div>
      </div>

      {/* Active Campaign Status or Empty State */}
      {data.active_campaign ? (
        <div className="bg-malt rounded-xl border border-turmeric/30 p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2 flex-1 w-full">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-turmeric animate-ping" />
              <span className="text-xs font-mono uppercase tracking-wider text-turmeric font-semibold">
                Active Sending Queue
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-ghost">{data.active_campaign.name}</h3>
            <p className="text-xs text-muted">
              Progress:{' '}
              <strong className="text-turmeric font-mono">{data.active_campaign.sent}</strong> of{' '}
              <strong className="text-ghost font-mono">{data.active_campaign.total}</strong> emails dispatched
            </p>
            <div className="w-full bg-malt-dark rounded-full h-2 overflow-hidden max-w-lg">
              <div
                className="bg-turmeric h-full rounded-full transition-all duration-500"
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all shadow-sm whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Open Queue Dashboard</span>
          </Link>
        </div>
      ) : (
        <div className="bg-malt rounded-xl border border-turmeric/15 p-6 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-turmeric/10 border border-turmeric/30 flex items-center justify-center mx-auto text-turmeric">
            <Send className="w-5 h-5 stroke-[1.8]" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h4 className="font-display text-base font-bold text-ghost">Queue is Idle</h4>
            <p className="text-xs text-muted">
              No campaign is running right now. Ready to dispatch your cold job applications.
            </p>
          </div>
          <div>
            <Link
              to="/campaigns"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-xs hover:brightness-105 transition-all shadow-sm"
            >
              <span>Launch Campaign Wizard</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* 14-Day Delivery History Chart */}
      <div className="bg-malt rounded-xl border border-turmeric/15 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-turmeric/10 pb-3">
          <div className="flex items-center gap-2 text-turmeric">
            <Calendar className="w-4 h-4" />
            <h4 className="font-display font-semibold text-ghost text-sm">14-Day Outbound History</h4>
          </div>
          <span className="text-xs font-mono text-muted">
            {hoveredBar ? `${hoveredBar.label}: ${hoveredBar.count} mails sent` : 'Hover bar for details'}
          </span>
        </div>

        {/* Bar chart container */}
        <div className="pt-4 pb-2">
          <div className="h-44 flex items-end justify-between gap-1 sm:gap-2 px-2">
            {data.history_14d.map((item, idx) => {
              const heightPct = Math.max(6, Math.round((item.count / maxHistoryCount) * 100));
              const isToday = idx === data.history_14d.length - 1;

              return (
                <div
                  key={item.date}
                  className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end cursor-pointer"
                  onMouseEnter={() => setHoveredBar({ label: item.label, count: item.count })}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-malt-dark border border-turmeric/30 text-ghost text-[10px] px-2 py-1 rounded shadow-lg pointer-events-none whitespace-nowrap z-10 font-mono">
                    {item.count} sent
                  </div>

                  {/* Bar */}
                  <div
                    className={`w-full max-w-[28px] rounded-t-sm transition-all duration-300 ${
                      item.count > 0
                        ? isToday
                          ? 'bg-turmeric shadow-[0_0_10px_rgba(255,191,11,0.3)]'
                          : 'bg-turmeric/80 hover:bg-turmeric'
                        : 'bg-malt-raised/60 hover:bg-malt-raised'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />

                  {/* Date label */}
                  <span
                    className={`text-[9px] font-mono whitespace-nowrap truncate w-full text-center ${
                      isToday ? 'text-turmeric font-semibold' : 'text-muted'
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

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/campaigns"
          className="bg-malt p-4 rounded-xl border border-turmeric/15 hover:border-turmeric/40 hover:bg-malt/90 transition-all flex items-center gap-3.5 group"
        >
          <div className="w-9 h-9 rounded-lg bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric group-hover:scale-105 transition-transform">
            <Plus className="w-4 h-4" />
          </div>
          <div>
            <h5 className="text-sm font-semibold text-ghost group-hover:text-turmeric transition-colors">
              New Campaign
            </h5>
            <p className="text-[11px] text-muted">Draft & queue emails</p>
          </div>
        </Link>

        <Link
          to="/lists"
          className="bg-malt p-4 rounded-xl border border-turmeric/15 hover:border-turmeric/40 hover:bg-malt/90 transition-all flex items-center gap-3.5 group"
        >
          <div className="w-9 h-9 rounded-lg bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric group-hover:scale-105 transition-transform">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <div>
            <h5 className="text-sm font-semibold text-ghost group-hover:text-turmeric transition-colors">
              Import Contacts
            </h5>
            <p className="text-[11px] text-muted">Upload Excel / CSV</p>
          </div>
        </Link>

        <Link
          to="/resumes"
          className="bg-malt p-4 rounded-xl border border-turmeric/15 hover:border-turmeric/40 hover:bg-malt/90 transition-all flex items-center gap-3.5 group"
        >
          <div className="w-9 h-9 rounded-lg bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric group-hover:scale-105 transition-transform">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h5 className="text-sm font-semibold text-ghost group-hover:text-turmeric transition-colors">
              PDF Resumes
            </h5>
            <p className="text-[11px] text-muted">Role-tagged & renamed</p>
          </div>
        </Link>

        <Link
          to="/settings"
          className="bg-malt p-4 rounded-xl border border-turmeric/15 hover:border-turmeric/40 hover:bg-malt/90 transition-all flex items-center gap-3.5 group"
        >
          <div className="w-9 h-9 rounded-lg bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric group-hover:scale-105 transition-transform">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h5 className="text-sm font-semibold text-ghost group-hover:text-turmeric transition-colors">
              Adjust Quota
            </h5>
            <p className="text-[11px] text-muted">Daily cap & IST hours</p>
          </div>
        </Link>
      </div>
    </div>
  );
};
