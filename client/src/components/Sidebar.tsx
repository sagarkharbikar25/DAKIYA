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
  Mail,
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/campaigns', label: 'Campaigns', icon: Send },
  { path: '/templates', label: 'Templates', icon: FileText },
  { path: '/subjects', label: 'Subjects', icon: Bookmark },
  { path: '/resumes', label: 'Resumes', icon: FileCheck },
  { path: '/lists', label: 'Data Lists', icon: TableProperties },
  { path: '/queue', label: 'Queue', icon: Clock },
  { path: '/history', label: 'History', icon: History },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-malt border-r border-turmeric/20 flex flex-col h-screen select-none shrink-0">
      {/* Brand Header */}
      <div className="p-6 border-b border-turmeric/15 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-turmeric flex items-center justify-center text-malt-dark shadow-sm">
          <Mail className="w-6 h-6 stroke-[2.2]" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ghost flex items-baseline gap-1.5">
            डाकिया <span className="text-turmeric text-xs font-mono tracking-wider uppercase font-semibold">Dakiya</span>
          </h1>
          <p className="text-[11px] text-muted tracking-wide">Personal Mail Postman</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors relative group ${
                  isActive
                    ? 'bg-malt-raised text-turmeric shadow-sm'
                    : 'text-muted hover:text-ghost hover:bg-malt-hover'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-turmeric rounded-r" />
                  )}
                  <Icon className={`w-4 h-4 ${isActive ? 'text-turmeric' : 'text-muted group-hover:text-ghost'}`} />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Queue Status Footer */}
      <div className="p-4 border-t border-turmeric/15 bg-malt-dark/40">
        <div className="flex items-center justify-between px-3 py-2 rounded-md bg-malt-raised border border-turmeric/10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
            <span className="text-xs font-medium text-ghost">Queue Status</span>
          </div>
          <span className="text-[11px] font-mono text-muted uppercase">Idle</span>
        </div>
      </div>
    </aside>
  );
};

