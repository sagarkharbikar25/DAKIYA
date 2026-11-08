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
  Sparkles,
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
    <aside className="w-64 bg-malt border-r border-white/[0.08] flex flex-col h-screen select-none shrink-0 relative z-20">
      {/* Brand Header */}
      <div className="p-5 border-b border-white/[0.08] flex items-center gap-3.5 bg-gradient-to-b from-white/[0.02] to-transparent">
        <div className="w-10 h-10 rounded-xl overflow-hidden border border-turmeric/30 shadow-glow-sm bg-malt-raised flex items-center justify-center shrink-0">
          <img src="/logo.svg" alt="Dakiya Logo" className="w-8 h-8 object-contain" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h1 className="font-display text-xl font-bold tracking-tight text-ghost truncate">डाकिया</h1>
            <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-turmeric bg-turmeric/10 px-1.5 py-0.5 rounded border border-turmeric/20">
              DAKIYA
            </span>
          </div>
          <p className="text-[11px] text-muted truncate mt-0.5 font-medium">Personal Mail Postman</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-mono tracking-wider uppercase text-subtle font-semibold">
          Dispatch Command
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 relative group ${
                  isActive
                    ? 'bg-gradient-to-r from-turmeric/15 to-turmeric/5 text-turmeric font-semibold border border-turmeric/30 shadow-glow-sm'
                    : 'text-muted hover:text-ghost hover:bg-white/[0.04] border border-transparent'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-turmeric' : 'text-subtle group-hover:text-ghost'
                    }`}
                  />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-turmeric shadow-[0_0_8px_#F59E0B]" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Engine Status & Privacy Badge */}
      <div className="p-3.5 border-t border-white/[0.08] bg-malt-dark/60 space-y-2">
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-malt-raised border border-white/[0.06] shadow-sm">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-[11px] font-medium text-ghost">Engine Online</span>
          </div>
          <span className="text-[10px] font-mono text-muted uppercase tracking-wider">127.0.0.1:4747</span>
        </div>

        <div className="flex items-center justify-between px-2 text-[10px] text-subtle font-mono">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            100% Local Privacy
          </span>
          <span>v1.0</span>
        </div>
      </div>
    </aside>
  );
};
