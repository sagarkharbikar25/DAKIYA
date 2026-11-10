import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { PORT, HOST, ensureDataDirsExist } from './config';
import { getDb } from './db/connection';
import { authGuard, SESSION_TOKEN } from './middleware/auth-guard';
import { settingsRouter } from './routes/settings';
import { listsRouter } from './routes/lists';
import { resumesRouter } from './routes/resumes';
import { templatesRouter } from './routes/templates';
import { subjectsRouter } from './routes/subjects';
import { campaignsRouter } from './routes/campaigns';
import { previewRouter } from './routes/preview';
import { queueRouter } from './routes/queue';
import { authRouter } from './routes/auth';
import { dashboardRouter } from './routes/dashboard';
import { historyRouter } from './routes/history';
import { followupsRouter } from './routes/followups';
import { convertRouter } from './routes/convert';
import { startQueueWorker } from './queue/worker';
import { recoverInFlightEmails } from './queue/recovery';

const app = express();

// Ensure storage directories exist and SQLite migrations run
ensureDataDirsExist();
getDb();

// Basic middlewares
app.use(cors());
app.use(express.json());

// Session handshake endpoint for local client
app.get('/api/session', (_req, res) => {
  res.json({ token: SESSION_TOKEN });
});

// Enforce session token on all other /api endpoints
app.use(authGuard);

// API routes
app.use('/api/settings', settingsRouter);
app.use('/api/lists', listsRouter);
app.use('/api/resumes', resumesRouter);
app.use('/api/templates', templatesRouter);
app.use('/api/subjects', subjectsRouter);
app.use('/api/campaigns', campaignsRouter);
app.use('/api/campaigns', previewRouter);
app.use('/api/queue', queueRouter);
app.use('/api/auth', authRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/history', historyRouter);
app.use('/api/followups', followupsRouter);
app.use('/api/convert', convertRouter);

// Serve built client assets in production if available
const clientDistPath = process.env.CLIENT_DIST_PATH || path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Start server
app.listen(PORT, HOST, () => {
  console.log(`Dakiya server running on http://${HOST}:${PORT}`);
  recoverInFlightEmails();
  startQueueWorker();
});

export default app;

