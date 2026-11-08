import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection';

export const campaignsRouter = Router();

// GET /api/campaigns
campaignsRouter.get('/', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    const campaigns = db
      .prepare(`
        SELECT c.*,
          l.name as list_name,
          r.role_label as resume_label,
          r.send_as_name as resume_send_as,
          (SELECT COUNT(*) FROM recipients WHERE campaign_id = c.id) as recipient_count,
          (SELECT COUNT(*) FROM recipients WHERE campaign_id = c.id AND status = 'sent') as sent_count,
          (SELECT COUNT(*) FROM recipients WHERE campaign_id = c.id AND status = 'failed') as failed_count
        FROM campaigns c
        LEFT JOIN data_lists l ON c.list_id = l.id
        LEFT JOIN resumes r ON c.resume_id = r.id
        ORDER BY c.id DESC
      `)
      .all();
    res.json({ campaigns });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/campaigns (create draft)
campaignsRouter.post('/', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const name = req.body.name || `Campaign on ${new Date().toLocaleDateString('en-IN')}`;
    const kind = req.body.kind || 'application';
    const parentId = req.body.parent_campaign_id ? Number(req.body.parent_campaign_id) : null;
    const now = new Date().toISOString();

    const result = db
      .prepare(`
        INSERT INTO campaigns (name, kind, parent_campaign_id, status, wizard_step, created_at)
        VALUES (?, ?, ?, 'draft', 1, ?)
      `)
      .run(name, kind, parentId, now);

    const id = Number(result.lastInsertRowid);
    const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id);

    res.json({ success: true, campaign });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/campaigns/:id
campaignsRouter.get('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id);
    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    const recipients = db
      .prepare('SELECT * FROM recipients WHERE campaign_id = ? ORDER BY position ASC')
      .all(id);

    res.json({ campaign, recipients });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/campaigns/:id (autosave wizard step & choices)
campaignsRouter.put('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id) as any;
    if (!existing) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    const {
      name = existing.name,
      wizard_step = existing.wizard_step,
      list_id = existing.list_id,
      resume_id = existing.resume_id,
      template_snapshot = existing.template_snapshot,
      subject_snapshot = existing.subject_snapshot,
      window_start = existing.window_start,
      window_end = existing.window_end,
      start_at = existing.start_at,
    } = req.body;

    db.prepare(`
      UPDATE campaigns
      SET name = ?, wizard_step = ?, list_id = ?, resume_id = ?,
          template_snapshot = ?, subject_snapshot = ?, window_start = ?,
          window_end = ?, start_at = ?
      WHERE id = ?
    `).run(
      name,
      Number(wizard_step),
      list_id !== undefined ? (list_id ? Number(list_id) : null) : existing.list_id,
      resume_id !== undefined ? (resume_id ? Number(resume_id) : null) : existing.resume_id,
      template_snapshot !== undefined ? template_snapshot : existing.template_snapshot,
      subject_snapshot !== undefined ? subject_snapshot : existing.subject_snapshot,
      window_start !== undefined ? window_start : existing.window_start,
      window_end !== undefined ? window_end : existing.window_end,
      start_at !== undefined ? start_at : existing.start_at,
      id
    );

    const updated = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id);
    res.json({ success: true, campaign: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/campaigns/:id/candidates (fetch list contacts with already_mailed check)
campaignsRouter.get('/:id/candidates', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const campaign = db.prepare('SELECT list_id FROM campaigns WHERE id = ?').get(id) as any;
    if (!campaign || !campaign.list_id) {
      res.status(400).json({ error: 'Campaign has no data list selected' });
      return;
    }

    // Get contacts for list
    const contacts = db
      .prepare('SELECT * FROM contacts WHERE list_id = ? ORDER BY sort_name ASC')
      .all(campaign.list_id) as any[];

    // Find all already sent emails across past campaigns
    const sentRows = db
      .prepare(`
        SELECT email_norm, MAX(sent_at) as last_sent_at
        FROM recipients
        WHERE status = 'sent' AND campaign_id != ?
        GROUP BY email_norm
      `)
      .all(id) as Array<{ email_norm: string; last_sent_at: string }>;

    const sentMap = new Map<string, string>();
    for (const r of sentRows) {
      sentMap.set(r.email_norm, r.last_sent_at);
    }

    // Existing selections in this campaign
    const currentRecipients = db
      .prepare('SELECT contact_id FROM recipients WHERE campaign_id = ?')
      .all(id) as Array<{ contact_id: number }>;
    const selectedContactIds = new Set(currentRecipients.map((r) => r.contact_id));

    const candidates = contacts.map((c) => {
      const alreadyMailedAt = sentMap.get(c.email_norm);
      return {
        ...c,
        already_mailed: !!alreadyMailedAt,
        already_mailed_at: alreadyMailedAt || null,
        is_selected:
          selectedContactIds.size > 0
            ? selectedContactIds.has(c.id)
            : c.validity === 'valid' && !alreadyMailedAt,
      };
    });

    res.json({ candidates });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/campaigns/:id/recipients (set selection for Step 2)
campaignsRouter.post('/:id/recipients', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const contactIds = req.body.contact_ids as number[];

    if (!Array.isArray(contactIds)) {
      res.status(400).json({ error: 'contact_ids must be an array of IDs' });
      return;
    }

    // Delete current recipients for this campaign
    db.prepare('DELETE FROM recipients WHERE campaign_id = ?').run(id);

    if (contactIds.length > 0) {
      // Fetch contacts in A-Z order
      const placeholders = contactIds.map(() => '?').join(',');
      const selectedContacts = db
        .prepare(`
          SELECT * FROM contacts
          WHERE id IN (${placeholders})
          ORDER BY sort_name ASC
        `)
        .all(...contactIds) as any[];

      const insertStmt = db.prepare(`
        INSERT OR IGNORE INTO recipients (
          campaign_id, contact_id, email_norm, name, position, status
        ) VALUES (?, ?, ?, ?, ?, 'pending')
      `);

      selectedContacts.forEach((c, index) => {
        insertStmt.run(id, c.id, c.email_norm, c.name, index + 1);
      });
    }

    res.json({ success: true, count: contactIds.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/campaigns/:id/confirm (freeze snapshots and queue campaign)
campaignsRouter.post('/:id/confirm', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);

    const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id) as any;
    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    // Verify recipient count
    const recipientCount = db
      .prepare('SELECT COUNT(*) as count FROM recipients WHERE campaign_id = ?')
      .get(id) as { count: number };

    if (recipientCount.count === 0) {
      res.status(400).json({ error: 'Campaign has no recipients selected' });
      return;
    }

    const { daily_cap, window_start, window_end, start_at } = req.body;

    // Update daily_cap setting if provided
    if (daily_cap) {
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('daily_cap', String(daily_cap));
    }

    const now = new Date().toISOString();

    db.prepare(`
      UPDATE campaigns
      SET status = 'scheduled',
          window_start = ?,
          window_end = ?,
          start_at = ?,
          started_at = ?,
          wizard_step = 5
      WHERE id = ?
    `).run(
      window_start || campaign.window_start || '19:00',
      window_end || campaign.window_end || '23:00',
      start_at || now,
      now,
      id
    );

    // Automatically set queue state to running so dispatch begins within window
    db.prepare(`
      UPDATE queue_state
      SET status = 'running', paused_reason = NULL, next_send_at = NULL
      WHERE id = 1
    `).run();

    const updated = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id);
    res.json({ success: true, campaign: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
