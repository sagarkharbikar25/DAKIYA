import { getDb } from '../db/connection';
import { decryptToken, encryptToken } from './crypto.service';

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GMAIL_API_BASE = 'https://gmail.googleapis.com/gmail/v1/users/me';

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/userinfo.email',
].join(' ');

// In-memory access token cache
let cachedAccessToken: string | null = null;
let tokenExpiresAt = 0;

export function getGoogleAuthUrl(clientId: string, redirectUri: string): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: SCOPES,
    access_type: 'offline',
    prompt: 'consent',
  });
  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

export async function exchangeCodeForTokens(
  code: string,
  clientId: string,
  clientSecret: string,
  redirectUri: string
): Promise<{ accessToken: string; refreshToken: string; email: string }> {
  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  });

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to exchange authorization code: ${res.status} ${errText}`);
  }

  const data: any = await res.json();
  const accessToken = data.access_token;
  const refreshToken = data.refresh_token;

  if (!refreshToken) {
    throw new Error('Google did not return a refresh token. Did you force consent prompt?');
  }

  // Get connected user email
  const profileRes = await fetch(`${GMAIL_API_BASE}/profile`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!profileRes.ok) {
    throw new Error('Failed to fetch Gmail profile for connected user');
  }

  const profileData: any = await profileRes.json();
  const email = profileData.emailAddress;

  return { accessToken, refreshToken, email };
}

export async function refreshAccessToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<string> {
  const body = new URLSearchParams({
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'refresh_token',
  });

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!res.ok) {
    const errText = await res.text();
    // If token revoked
    if (res.status === 400 || res.status === 401) {
      const db = getDb();
      db.prepare("UPDATE gmail_account SET status = 'needs_reconnect' WHERE id = 1").run();
    }
    throw new Error(`Failed to refresh Google access token: ${res.status} ${errText}`);
  }

  const data: any = await res.json();
  cachedAccessToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;
  return data.access_token;
}

export async function getValidAccessToken(): Promise<{ accessToken: string; fromEmail: string }> {
  const db = getDb();
  const account = db.prepare('SELECT * FROM gmail_account WHERE id = 1').get() as any;

  if (!account) {
    throw new Error('No Gmail account connected');
  }

  if (account.status === 'needs_reconnect') {
    throw new Error('Gmail account authorization expired or revoked. Please reconnect in Settings.');
  }

  // Check cache
  if (cachedAccessToken && Date.now() < tokenExpiresAt) {
    return { accessToken: cachedAccessToken, fromEmail: account.email };
  }

  const clientIdRow = db.prepare("SELECT value FROM settings WHERE key = 'google_client_id'").get() as any;
  const clientSecretRow = db.prepare("SELECT value FROM settings WHERE key = 'google_client_secret'").get() as any;

  if (!clientIdRow?.value || !clientSecretRow?.value) {
    throw new Error('Google OAuth Client ID or Client Secret not configured in Settings');
  }

  const plainRefreshToken = decryptToken(Buffer.from(account.refresh_token_enc));
  const newAccessToken = await refreshAccessToken(plainRefreshToken, clientIdRow.value, clientSecretRow.value);

  return { accessToken: newAccessToken, fromEmail: account.email };
}

export async function sendGmailMessage(
  accessToken: string,
  rawBase64Url: string,
  threadId?: string
): Promise<{ id: string; threadId: string }> {
  const payload: any = { raw: rawBase64Url };
  if (threadId) {
    payload.threadId = threadId;
  }

  const res = await fetch(`${GMAIL_API_BASE}/messages/send`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gmail API send failed [${res.status}]: ${err}`);
  }

  const data: any = await res.json();
  return { id: data.id, threadId: data.threadId };
}

