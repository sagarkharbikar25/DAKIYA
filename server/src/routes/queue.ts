import { Router, Request, Response } from 'express';
import { getDb } from '../db/connection';
import { getTodaySentCount, isInsideWindow } from '../queue/window';

export const queueRouter = Router();

// GET /api/queue (polling endpoint)
queueRouter.get('/', (_req: Request, res: Response) => {
  try {
    const db = getDb();

    const queueState = db.prepare('SELECT * FROM queue_state WHERE id = 1').get() as any;
    const todaySent = getTodaySentCount(db);

    // Active running or scheduled campaign
    const activeCampaign = db
      .prepare(`
        SELECT c.*,
          l.name as list_name,
          r.send_as_name as resume_send_as
        FROM campaigns c
        LEFT JOIN data_lists l ON c.list_id = l.id
        LEFT JOIN resumes r ON c.resume_id = r.id
        WHERE c.status IN ('running', 'scheduled')
        ORDER BY c.status = 'running' DESC, c.id ASC
        LIMIT 1
      `)
      .get() as any;

    let activeStats = null;
    if (activeCampaign) {
      const counts = db
        .prepare(`
          SELECT
            COUNT(*) as total,
            SUM(CASE WHEN status = 'sent' THEN 1 ELSE 0 END) as sent,
            SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = 'uncertain' THEN 1 ELSE 0 END) as uncertain
          FROM recipients
          WHERE campaign_id = ?
        `)
        .get(activeCampaign.id) as any;

      activeStats = {
        total: counts.total || 0,
        sent: counts.sent || 0,
        failed: counts.failed || 0,
        pending: counts.pending || 0,
        uncertain: counts.uncertain || 0,
      };
    }

    // Uncertain recipients across all campaigns
    const uncertainMails = db
      .prepare(`
        SELECT r.id, r.campaign_id, r.name, r.email_norm, r.last_error, c.name as campaign_name
        FROM recipients r
        JOIN campaigns c ON r.campaign_id = c.id
        WHERE r.status = 'uncertain'
      `)
      .all();

    // Other campaigns waiting in queue
    const waitingCampaigns = db
      .prepare(`
        SELECT c.id, c.name, c.created_at,
          (SELECT COUNT(*) FROM recipients WHERE campaign_id = c.id) as count
        FROM campaigns c
        WHERE c.status = 'scheduled' AND c.id != ?
        ORDER BY c.id ASC
      `)
      .all(activeCampaign ? activeCampaign.id : 0);

    const now = new Date();
    let secondsToNextSend: number | null = null;
    if (queueState?.next_send_at) {
      const diffMs = new Date(queueState.next_send_at).getTime() - now.getTime();
      secondsToNextSend = Math.max(0, Math.round(diffMs / 1000));
    }

    const isWindowOpen = activeCampaign
      ? isInsideWindow(activeCampaign.window_start || '19:00', activeCampaign.window_end || '23:00', now)
      : true;

    res.json({
      status: queueState?.status || 'idle',
      batch_sent: queueState?.batch_sent || 0,
      next_send_at: queueState?.next_send_at || null,
      seconds_to_next_send: secondsToNextSend,
      paused_reason: queueState?.paused_reason || null,
      today_sent: todaySent,
      is_window_open: isWindowOpen,
      active_campaign: activeCampaign || null,
      active_stats: activeStats,
      uncertain_mails: uncertainMails,
      waiting_campaigns: waitingCampaigns,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/queue/pause
queueRouter.post('/pause', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const reason = req.body.reason || 'Paused by user';
    db.prepare("UPDATE queue_state SET status = 'paused', paused_reason = ? WHERE id = 1").run(reason);
    res.json({ success: true, status: 'paused' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/queue/resume
queueRouter.post('/resume', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    db.prepare("UPDATE queue_state SET status = 'running', paused_reason = NULL, next_send_at = NULL WHERE id = 1").run();
    res.json({ success: true, status: 'running' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/queue/cancel/:campaignId
queueRouter.post('/cancel/:campaignId', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const campaignId = Number(req.params.campaignId);

    db.prepare("UPDATE campaigns SET status = 'cancelled' WHERE id = ?").run(campaignId);
    db.prepare("UPDATE recipients SET status = 'skipped' WHERE campaign_id = ? AND status = 'pending'").run(
      campaignId
    );
    db.prepare('UPDATE queue_state SET batch_sent = 0, next_send_at = NULL WHERE id = 1').run();

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/queue/retry-failed/:campaignId
queueRouter.post('/retry-failed/:campaignId', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const campaignId = Number(req.params.campaignId);

    const result = db
      .prepare(`
        UPDATE recipients
        SET status = 'pending', attempts = 0, last_error = NULL
        WHERE campaign_id = ? AND status = 'failed'
      `)
      .run(campaignId);

    // If campaign was completed, put it back to scheduled
    db.prepare("UPDATE campaigns SET status = 'scheduled' WHERE id = ? AND status = 'completed'").run(
      campaignId
    );

    res.json({ success: true, count: result.changes });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/queue/resolve-uncertain
queueRouter.post('/resolve-uncertain', (req: Request, res: Response) => {
  try {
    const { recipient_ids, action } = req.body;
    if (!Array.isArray(recipient_ids) || recipient_ids.length === 0) {
      res.status(400).json({ error: 'recipient_ids required' });
      return;
    }

    const db = getDb();
    const placeholders = recipient_ids.map(() => '?').join(',');

    if (action === 'mark_sent') {
      const now = new Date().toISOString();
      db.prepare(`
        UPDATE recipients
        SET status = 'sent', sent_at = ?, last_error = NULL
        WHERE id IN (${placeholders})
      `).run(now, ...recipient_ids);
    } else {
      // Retry send
      db.prepare(`
        UPDATE recipients
        SET status = 'pending', last_error = NULL
        WHERE id IN (${placeholders})
      `).run(...recipient_ids);
    }

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

