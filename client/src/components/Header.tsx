import React, { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { FrankingLines } from './ui/FrankingLines';
import { StatusStrip } from './ui/StatusStrip';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const [authStatus, setAuthStatus] = useState<any>(null);
  const [queueData, setQueueData] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Poll header stats
    const fetchHeaderData = () => {
      apiRequest<any>('/api/auth/google/status')
        .then((res) => setAuthStatus(res))
        .catch(() => {});

      apiRequest<any>('/api/queue')
        .then((res) => setQueueData(res))
        .catch(() => {});

      apiRequest<any>('/api/settings')
        .then((res) => setSettings(res.settings))
        .catch(() => {});
    };

    fetchHeaderData();
    const interval = setInterval(fetchHeaderData, 6000);
    return () => clearInterval(interval);
  }, []);

  const isConnected = authStatus?.connected;
  const isSmtp = authStatus?.is_smtp;
  const todaySent = queueData?.today_sent || 0;
  const dailyCap = settings?.daily_cap ? Number(settings.daily_cap) : 70;
  const windowStart = settings?.window_start || '19:00';
  const windowEnd = settings?.window_end || '23:00';

  const handleNewCampaign = () => {
    apiRequest<any>('/api/campaigns', { method: 'POST', body: JSON.stringify({}) })
      .then((data) => navigate(`/campaigns/${data.campaign.id}`))
      .catch(() => navigate('/campaigns'));
  };

  return (
    <header className="h-18 border-b border-postal px-8 flex items-center justify-between bg-surface shrink-0 relative z-10 select-none">
      {/* Title + Franking Lines Motif */}
      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-2xl font-bold text-ghost tracking-tight">
            {title}
          </h2>
          <FrankingLines width={52} height={16} />
        </div>
        {subtitle && (
          <p className="text-xs text-muted font-sans mt-0.5 tracking-tight font-normal">
            {subtitle}
          </p>
        )}
      </div>

      {/* Right Controls: Compact Postal Counter Status Strip + Primary Action */}
      <div className="flex items-center gap-4">
        <StatusStrip
          todaySent={todaySent}
          dailyCap={dailyCap}
          windowStart={windowStart}
          windowEnd={windowEnd}
          isConnected={isConnected}
          isSmtp={isSmtp}
        />

        {/* Search Input Box matching the reference design */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-postal bg-surface-2 text-xs font-mono text-muted w-40 focus-within:w-52 focus-within:border-turmeric/60 transition-all">
          <Search className="w-3.5 h-3.5 text-faint shrink-0" />
          <input
            type="text"
            placeholder="Search"
            className="!bg-transparent !text-ghost !font-sans placeholder:!text-faint text-xs focus:!outline-none w-full border-none p-0"
          />
        </div>

        {/* Primary Action Button: Solid Turmeric, 8px radius, dark text, subtle 2px bottom pressed edge */}
        <button
          type="button"
          onClick={handleNewCampaign}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-turmeric text-accent-ink font-semibold text-xs tracking-wide shadow-btn-pressed hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all cursor-pointer select-none"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>New Campaign</span>
        </button>
      </div>
    </header>
  );
};
