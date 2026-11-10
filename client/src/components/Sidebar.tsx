import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Send,
  FileText,
  Bookmark,
  FileCheck,
  TableProperties,
  Clock,
  History,
  Settings as SettingsIcon,
  ShieldCheck,
} from 'lucide-react';
import { DakiyaLogo } from './ui/DakiyaLogo';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/campaigns', label: 'Campaigns', icon: Send },
  { path: '/templates', label: 'Templates', icon: FileText },
  { path: '/subjects', label: 'Subjects', icon: Bookmark },
  { path: '/resumes', label: 'Resumes', icon: FileCheck },
  { path: '/lists', label: 'Data Lists', icon: TableProperties },
  { path: '/queue', label: 'Live Queue', icon: Clock },
  { path: '/history', label: 'History & Logs', icon: History },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-surface border-r border-postal flex flex-col h-screen select-none shrink-0 relative z-20">
      {/* Brand Header: Golden 3D Origami Falcon & Devanagari डाकिया */}
      <div className="p-4 border-b border-postal flex items-center gap-3.5 bg-surface/50">
        {/* Professional Postal Swift Stamp Logo */}
        <DakiyaLogo size={42} showTile={true} />

        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ghost leading-none">
              डाकिया
            </h1>
            <span className="text-[9px] font-mono uppercase tracking-widest text-turmeric font-bold">
              DAKIYA
            </span>
          </div>
          <p className="text-[10px] text-faint tracking-wider uppercase font-mono mt-1 truncate">
            Postal Outreach Engine
          </p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
        <div className="px-5 pb-2 text-[10px] font-mono tracking-[0.14em] uppercase text-faint font-semibold">
          SORTING ROOM
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-4 py-2.5 text-xs font-medium transition-all relative group ${
                  isActive
                    ? 'bg-[#242014] text-turmeric font-semibold border-r-4 border-turmeric shadow-[0_0_14px_rgba(255,191,11,0.25)]'
                    : 'border-r-4 border-transparent text-muted hover:text-ghost hover:bg-surface-2/50'
                }`
              }
            >
              {({ isActive }) => (
                <div className="flex items-center gap-3 w-full">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-turmeric' : 'text-faint group-hover:text-muted'
                    }`}
                  />
                  <span className="font-sans">{item.label}</span>
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Engine Status & Privacy: Quiet Postal Footnote */}
      <div className="p-3.5 border-t border-postal bg-surface/20 space-y-2">
        <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-postal-strong bg-surface-2/80 text-xs shadow-sm">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 ring-2 ring-emerald-400/20" />
            </span>
            <span className="text-xs font-mono font-bold text-ghost tracking-tight">Local Node</span>
          </div>
          <span className="text-[11px] font-mono font-semibold text-turmeric/90 tabular-nums">127.0.0.1:4747</span>
        </div>

        <div className="flex items-center justify-between px-1 text-[10px] text-faint font-mono">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>SQLite Offline Vault</span>
          </span>
          <span className="px-1.5 py-0.5 rounded bg-turmeric/10 border border-turmeric/20 text-turmeric text-[9px] font-bold">
            v1.0
          </span>
        </div>
      </div>
    </aside>
  );
};
