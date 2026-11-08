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
    <div className="flex h-screen w-screen overflow-hidden bg-malt-dark text-ghost font-sans antialiased relative">
      {/* Ambient background subtle lighting */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-turmeric/[0.03] rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-persian/[0.04] rounded-full blur-3xl pointer-events-none" />

      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
        <Header title={currentMeta.title} subtitle={currentMeta.subtitle} />
        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
