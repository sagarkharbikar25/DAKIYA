import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

const TITLES: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'Overview of mail queue, daily quotas, and delivery stats' },
  '/campaigns': { title: 'Campaigns', subtitle: 'Create, schedule, and review cold email campaigns' },
  '/templates': { title: 'Templates', subtitle: 'Manage email templates with variable interpolation' },
  '/subjects': { title: 'Subjects', subtitle: 'Curate role-tailored email subject lines' },
  '/resumes': { title: 'Resumes', subtitle: 'Upload and organize role-targeted PDF resumes' },
  '/lists': { title: 'Data Lists', subtitle: 'Ingest Excel and CSV files with auto-cleaning and A–Z sort' },
  '/queue': { title: 'Live Queue', subtitle: 'Real-time sending batches, delays, and pause controls' },
  '/history': { title: 'History & Logs', subtitle: 'Audited log of sent emails, errors, and replies' },
  '/settings': { title: 'Settings', subtitle: 'Customize daily limits, sending hours, and sender profile' },
};

export const Layout: React.FC = () => {
  const location = useLocation();
  const currentMeta = TITLES[location.pathname] || { title: 'Dakiya', subtitle: '' };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg text-ghost font-sans antialiased relative">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
        <Header title={currentMeta.title} subtitle={currentMeta.subtitle} />
        <main className="flex-1 p-8 overflow-y-auto animate-fade-up">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
