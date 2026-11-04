import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Campaigns } from './pages/Campaigns';
import { CampaignWizard } from './pages/campaign/CampaignWizard';
import { Templates } from './pages/Templates';
import { Subjects } from './pages/Subjects';
import { Resumes } from './pages/Resumes';
import { DataLists } from './pages/DataLists';
import { Queue } from './pages/Queue';
import { History } from './pages/History';
import { Settings } from './pages/Settings';

const queryClient = new QueryClient();

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="campaigns" element={<Campaigns />} />
            <Route path="campaigns/:id" element={<CampaignWizard />} />
            <Route path="templates" element={<Templates />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="resumes" element={<Resumes />} />
            <Route path="lists" element={<DataLists />} />
            <Route path="queue" element={<Queue />} />
            <Route path="history" element={<History />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;

