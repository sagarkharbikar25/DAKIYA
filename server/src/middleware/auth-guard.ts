import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { PORT } from '../config';

// In-memory session token generated fresh on every server startup
export const SESSION_TOKEN = crypto.randomBytes(32).toString('hex');

const ALLOWED_ORIGINS = [
  `http://localhost:${PORT}`,
  `http://127.0.0.1:${PORT}`,
  'http://localhost:4747',
  'http://127.0.0.1:4747',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

export function authGuard(req: Request, res: Response, next: NextFunction): void {
  // Allow session handshake and OAuth callback without token check
  if (req.path === '/api/session' || req.path === '/api/auth/google/callback') {
    return next();
  }

  // Non-API routes (static frontend assets) don't need token
  if (!req.path.startsWith('/api/')) {
    return next();
  }

  // Check Origin or Referer if present
  const origin = req.headers.origin || req.headers.referer;
  if (origin) {
    const isAllowed = ALLOWED_ORIGINS.some((allowed) => origin.startsWith(allowed));
    if (!isAllowed) {
      res.status(403).json({ error: 'Origin not allowed' });
      return;
    }
  }

  // Validate X-Session-Token
  const token = req.headers['x-session-token'];
  if (!token || token !== SESSION_TOKEN) {
    res.status(403).json({ error: 'Unauthorized: invalid or missing session token' });
    return;
  }

  next();
}

