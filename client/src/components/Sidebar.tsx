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
    <aside className="w-64 bg-[#16140A] border-r border-postal flex flex-col h-screen select-none shrink-0 relative z-20">
      {/* Brand Header: Devanagari डाकिया as hero */}
      <div className="p-5 border-b border-postal flex items-center gap-3.5 bg-surface/30">
        {/* Scalloped stamp edge icon tile */}
        <div className="w-10 h-10 rounded bg-surface-2 border border-postal-strong flex items-center justify-center shrink-0 relative overflow-hidden shadow-sm">
          {/* Perforations top & bottom */}
          <div className="absolute inset-x-0 top-0 h-1 flex justify-around pointer-events-none opacity-50">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16140A] -translate-y-1" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#16140A] -translate-y-1" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#16140A] -translate-y-1" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-1 flex justify-around pointer-events-none opacity-50">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16140A] translate-y-1" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#16140A] translate-y-1" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#16140A] translate-y-1" />
          </div>

          <span className="font-display font-black text-turmeric text-lg tracking-tight select-none">
            डा
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ghost leading-none">
              डाकिया
            </h1>
            <span className="text-[9px] font-mono uppercase tracking-widest text-turmeric font-semibold">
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
                `flex items-center gap-3 px-4 py-2.5 text-xs font-medium transition-colors relative group border-l-[3px] ${
                  isActive
                    ? 'border-turmeric bg-turmeric/[0.08] text-turmeric font-semibold'
                    : 'border-transparent text-muted hover:text-ghost hover:bg-surface/50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-turmeric' : 'text-faint group-hover:text-muted'
                    }`}
                  />
                  <span className="font-sans">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Engine Status & Privacy: Quiet Postal Footnote */}
      <div className="p-3.5 border-t border-postal bg-surface/20 space-y-2">
        <div className="flex items-center justify-between px-3 py-1.5 rounded border border-postal/70 bg-surface/50 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-success ring-2 ring-success/20" />
            <span className="text-[11px] font-mono font-medium text-ghost">Local Node</span>
          </div>
          <span className="text-[10px] font-mono text-faint">127.0.0.1:4747</span>
        </div>

        <div className="flex items-center justify-between px-1 text-[10px] text-faint font-mono">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-faint" />
            <span>SQLite Offline Vault</span>
          </span>
          <span className="text-turmeric/70">v1.0</span>
        </div>
      </div>
    </aside>
  );
};
