import React, { useEffect, useState } from 'react';
import { Clock, CheckCircle2, AlertCircle, Plus, Send, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const [authStatus, setAuthStatus] = useState<any>(null);
  const [queueData, setQueueData] = useState<any>(null);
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
    };

    fetchHeaderData();
    const interval = setInterval(fetchHeaderData, 5000);
    return () => clearInterval(interval);
  }, []);

  const isConnected = authStatus?.connected;
  const isSmtp = authStatus?.is_smtp;
  const todaySent = queueData?.today_sent || 0;

  return (
    <header className="h-16 border-b border-white/[0.08] px-8 flex items-center justify-between bg-malt/80 backdrop-blur-md shrink-0 relative z-10">
      <div>
        <h2 className="font-display text-lg font-bold text-ghost tracking-tight flex items-center gap-2">
          {title}
        </h2>
        {subtitle && <p className="text-[11px] text-muted mt-0.5 font-medium">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Sending Window Pill */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-malt-raised border border-white/[0.08] text-xs text-muted shadow-sm">
          <Clock className="w-3.5 h-3.5 text-turmeric" />
          <span>
            Window: <strong className="text-ghost font-mono">19:00 – 23:00 IST</strong>
          </span>
        </div>

        {/* Daily Cap Pill */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-malt-raised border border-white/[0.08] text-xs text-muted shadow-sm">
          <span>Today:</span>
          <strong className="text-turmeric font-mono font-semibold">{todaySent} / 70</strong>
        </div>

        {/* Live Gmail Connection Indicator */}
        <Link
          to="/settings"
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors shadow-sm bg-malt-raised hover:border-white/20"
        >
          {isConnected ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400 font-mono text-[11px]">
                {isSmtp ? 'Gmail Active' : 'OAuth Active'}
              </span>
            </>
          ) : (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-turmeric" />
              <span className="text-muted font-mono text-[11px]">Mock Mode</span>
            </>
          )}
        </Link>

        {/* Quick Start Campaign button */}
        <button
          onClick={() => {
            apiRequest<any>('/api/campaigns', { method: 'POST', body: JSON.stringify({}) })
              .then((data) => navigate(`/campaigns/${data.campaign.id}`))
              .catch(() => navigate('/campaigns'));
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>New Campaign</span>
        </button>
      </div>
    </header>
  );
};
