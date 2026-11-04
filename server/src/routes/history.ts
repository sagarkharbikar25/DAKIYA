import { Router, Request, Response } from 'express';
import { getDb } from '../db/connection';

export const historyRouter = Router();

// GET /api/history
historyRouter.get('/', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const search = req.query.search ? String(req.query.search).trim().toLowerCase() : '';
    const status = req.query.status ? String(req.query.status).trim() : 'all';
    const campaignId = req.query.campaign_id ? Number(req.query.campaign_id) : null;
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
    const offset = Math.max(0, Number(req.query.offset) || 0);

    const conditions: string[] = ["(r.status IN ('sent', 'failed', 'uncertain') OR r.sent_at IS NOT NULL)"];
    const params: any[] = [];

    if (search) {
      conditions.push('(LOWER(r.name) LIKE ? OR LOWER(r.email_norm) LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    if (status === 'sent') {
      conditions.push("r.status = 'sent'");
    } else if (status === 'failed') {
      conditions.push("r.status = 'failed'");
    } else if (status === 'uncertain') {
      conditions.push("r.status = 'uncertain'");
    } else if (status === 'replied') {
      conditions.push('r.replied = 1');
    }

    if (campaignId) {
      conditions.push('r.campaign_id = ?');
      params.push(campaignId);
    }

    const whereClause = conditions.join(' AND ');

    const countRow = db
      .prepare(`
        SELECT COUNT(*) as total
        FROM recipients r
        JOIN campaigns c ON r.campaign_id = c.id
        WHERE ${whereClause}
      `)
      .get(...params) as any;

    const items = db
      .prepare(`
        SELECT
          r.id,
          r.campaign_id,
          c.name as campaign_name,
          r.name,
          r.email_norm,
          r.status,
          r.last_error,
          r.sent_at,
          r.replied,
          r.replied_at,
          r.gmail_thread_id,
          r.gmail_message_id,
          COALESCE(r.subject_override, c.subject_snapshot, 'Cold Outreach') as subject
        FROM recipients r
        JOIN campaigns c ON r.campaign_id = c.id
        WHERE ${whereClause}
        ORDER BY r.sent_at DESC, r.id DESC
        LIMIT ? OFFSET ?
      `)
      .all(...params, limit, offset);

    res.json({
      items,
      total: countRow?.total || 0,
      limit,
      offset,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/history/:recipientId/toggle-replied
historyRouter.post('/:recipientId/toggle-replied', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const recipientId = Number(req.params.recipientId);

    const recipient = db.prepare('SELECT id, replied FROM recipients WHERE id = ?').get(recipientId) as any;
    if (!recipient) {
      res.status(404).json({ error: 'Recipient not found' });
      return;
    }

    const newReplied = recipient.replied ? 0 : 1;
    const repliedAt = newReplied ? new Date().toISOString() : null;

    db.prepare(`
      UPDATE recipients
      SET replied = ?, replied_at = ?
      WHERE id = ?
    `).run(newReplied, repliedAt, recipientId);

    res.json({ success: true, replied: newReplied, replied_at: repliedAt });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

