import { Router, Request, Response } from 'express';
import nodemailer from 'nodemailer';
import { getDb } from '../db/connection';
import { getGoogleAuthUrl, exchangeCodeForTokens } from '../services/gmail.service';
import { encryptToken } from '../services/crypto.service';
import { PORT, HOST } from '../config';

export const authRouter = Router();

const REDIRECT_URI = `http://${HOST}:${PORT}/api/auth/google/callback`;

// GET /api/auth/google/status
authRouter.get('/google/status', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    const account = db.prepare('SELECT id, email, display_name, status, connected_at FROM gmail_account WHERE id = 1').get() as any;
    const clientIdRow = db.prepare("SELECT value FROM settings WHERE key = 'google_client_id'").get() as any;
    const clientSecretRow = db.prepare("SELECT value FROM settings WHERE key = 'google_client_secret'").get() as any;
    const smtpUserRow = db.prepare("SELECT value FROM settings WHERE key = 'smtp_user'").get() as any;

    const hasClientId = Boolean(clientIdRow?.value);
    const hasClientSecret = Boolean(clientSecretRow?.value);
    const isSmtpConnected = Boolean(smtpUserRow?.value);

    let senderMode: 'gmail_oauth' | 'gmail_smtp' | 'mock' = 'mock';
    if (account && account.status === 'ok') {
      senderMode = 'gmail_oauth';
    } else if (isSmtpConnected) {
      senderMode = 'gmail_smtp';
    }

    res.json({
      connected: Boolean((account && account.status === 'ok') || isSmtpConnected),
      email: account?.email || smtpUserRow?.value || null,
      status: account ? account.status : isSmtpConnected ? 'ok' : 'not_connected',
      connected_at: account?.connected_at || null,
      has_client_id: hasClientId,
      has_client_secret: hasClientSecret,
      client_id: clientIdRow?.value || '',
      is_smtp: isSmtpConnected,
      smtp_user: smtpUserRow?.value || null,
      sender_mode: senderMode,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/smtp (Connect Gmail via App Password)
authRouter.post('/smtp', async (req: Request, res: Response) => {
  try {
    const { user, pass } = req.body;
    if (!user || !pass) {
      res.status(400).json({ error: 'Email and App Password are required' });
      return;
    }

    const cleanPass = String(pass).replace(/\s+/g, '');
    const cleanUser = String(user).trim().toLowerCase();

    // Verify credentials directly with Gmail SMTP
    const testTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: cleanUser, pass: cleanPass },
    });
    await testTransporter.verify();

    const db = getDb();
    const encPass = encryptToken(cleanPass).toString('hex');

    db.prepare(`
      INSERT INTO settings (key, value) VALUES ('smtp_user', ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `).run(cleanUser);

    db.prepare(`
      INSERT INTO settings (key, value) VALUES ('smtp_pass_enc', ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `).run(encPass);

    res.json({ success: true, user: cleanUser });
  } catch (err: any) {
    res.status(400).json({ error: `Gmail verification failed: ${err.message}` });
  }
});

// POST /api/auth/smtp/disconnect
authRouter.post('/smtp/disconnect', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    db.prepare("DELETE FROM settings WHERE key IN ('smtp_user', 'smtp_pass_enc')").run();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/google/credentials
authRouter.post('/google/credentials', (req: Request, res: Response) => {
  try {
    const { client_id, client_secret } = req.body;
    const db = getDb();

    if (client_id !== undefined) {
      db.prepare(`
        INSERT INTO settings (key, value) VALUES ('google_client_id', ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value
      `).run(String(client_id).trim());
    }

    if (client_secret !== undefined) {
      db.prepare(`
        INSERT INTO settings (key, value) VALUES ('google_client_secret', ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value
      `).run(String(client_secret).trim());
    }

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/google/url
authRouter.get('/google/url', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    const clientIdRow = db.prepare("SELECT value FROM settings WHERE key = 'google_client_id'").get() as any;

    if (!clientIdRow?.value) {
      res.status(400).json({ error: 'Please save your Google Client ID first.' });
      return;
    }

    const url = getGoogleAuthUrl(clientIdRow.value, REDIRECT_URI);
    res.json({ url });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/google/callback (handles redirect from Google OAuth consent)
authRouter.get('/google/callback', async (req: Request, res: Response) => {
  try {
    const code = req.query.code as string;
    const error = req.query.error as string;

    if (error) {
      res.redirect(`/settings?oauth_error=${encodeURIComponent(error)}`);
      return;
    }

    if (!code) {
      res.redirect('/settings?oauth_error=missing_code');
      return;
    }

    const db = getDb();
    const clientIdRow = db.prepare("SELECT value FROM settings WHERE key = 'google_client_id'").get() as any;
    const clientSecretRow = db.prepare("SELECT value FROM settings WHERE key = 'google_client_secret'").get() as any;

    if (!clientIdRow?.value || !clientSecretRow?.value) {
      res.redirect('/settings?oauth_error=missing_credentials');
      return;
    }

    const { refreshToken, email } = await exchangeCodeForTokens(
      code,
      clientIdRow.value,
      clientSecretRow.value,
      REDIRECT_URI
    );

    const encryptedToken = encryptToken(refreshToken);
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO gmail_account (id, email, refresh_token_enc, status, connected_at)
      VALUES (1, ?, ?, 'ok', ?)
      ON CONFLICT(id) DO UPDATE SET
        email = excluded.email,
        refresh_token_enc = excluded.refresh_token_enc,
        status = 'ok',
        connected_at = excluded.connected_at
    `).run(email, encryptedToken, now);

    res.redirect('/settings?connected=true');
  } catch (err: any) {
    console.error('[AUTH ERROR] Google OAuth callback error:', err);
    res.redirect(`/settings?oauth_error=${encodeURIComponent(err.message)}`);
  }
});

// POST /api/auth/google/disconnect
authRouter.post('/google/disconnect', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    db.prepare('DELETE FROM gmail_account WHERE id = 1').run();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
