import { Router, Request, Response } from 'express';
import { getDb } from '../db/connection';

export const followupsRouter = Router();

// GET /api/followups/candidates
followupsRouter.get('/candidates', (req: Request, res: Response) => {
  try {
    const campaignId = Number(req.query.campaign_id);
    const minDaysAgo = Number(req.query.min_days_ago) || 3;

    if (!campaignId) {
      res.status(400).json({ error: 'campaign_id is required' });
      return;
    }

    const db = getDb();

    // Find recipients sent at least minDaysAgo days ago and who have not replied
    const candidates = db
      .prepare(`
        SELECT
          r.id,
          r.contact_id,
          r.name,
          r.email_norm,
          r.sent_at,
          r.gmail_thread_id,
          r.gmail_message_id,
          c.name as campaign_name,
          COALESCE(r.subject_override, c.subject_snapshot, 'Outreach') as original_subject
        FROM recipients r
        JOIN campaigns c ON r.campaign_id = c.id
        WHERE r.campaign_id = ?
          AND r.status = 'sent'
          AND r.replied = 0
          AND r.sent_at <= datetime('now', '-' || ? || ' days')
        ORDER BY r.sent_at ASC
      `)
      .all(campaignId, minDaysAgo);

    res.json({ candidates });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/followups/create
followupsRouter.post('/create', (req: Request, res: Response) => {
  try {
    const {
      parent_campaign_id,
      name,
      template_id,
      subject_id,
      min_days_ago = 3,
      recipient_ids,
    } = req.body;

    if (!parent_campaign_id || !template_id) {
      res.status(400).json({ error: 'parent_campaign_id and template_id are required' });
      return;
    }

    const db = getDb();

    // 1. Load parent campaign
    const parent = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(parent_campaign_id) as any;
    if (!parent) {
      res.status(404).json({ error: 'Parent campaign not found' });
      return;
    }

    // 2. Load template
    const template = db.prepare('SELECT body FROM templates WHERE id = ?').get(template_id) as any;
    if (!template) {
      res.status(404).json({ error: 'Template not found' });
      return;
    }

    // 3. Resolve subject
    let subjectText = '';
    if (subject_id) {
      const subjectRow = db.prepare('SELECT text FROM subjects WHERE id = ?').get(subject_id) as any;
      if (subjectRow) subjectText = subjectRow.text;
    }
    if (!subjectText) {
      const orig = parent.subject_snapshot || 'Job Application';
      subjectText = orig.startsWith('Re:') ? orig : `Re: ${orig}`;
    }

    // 4. Find candidates
    let candidateQuery = `
      SELECT r.id, r.contact_id, r.name, r.email_norm, r.gmail_thread_id, r.gmail_message_id
      FROM recipients r
      WHERE r.campaign_id = ?
        AND r.status = 'sent'
        AND r.replied = 0
        AND r.sent_at <= datetime('now', '-' || ? || ' days')
    `;
    const queryParams: any[] = [parent_campaign_id, min_days_ago];

    if (Array.isArray(recipient_ids) && recipient_ids.length > 0) {
      const placeholders = recipient_ids.map(() => '?').join(',');
      candidateQuery += ` AND r.id IN (${placeholders})`;
      queryParams.push(...recipient_ids);
    }

    const candidates = db.prepare(candidateQuery).all(...queryParams) as Array<{
      id: number;
      contact_id: number | null;
      name: string;
      email_norm: string;
      gmail_thread_id: string | null;
      gmail_message_id: string | null;
    }>;

    if (candidates.length === 0) {
      res.status(400).json({ error: 'No eligible non-replier recipients found for follow-up' });
      return;
    }

    const campaignName = name || `Follow-up: ${parent.name}`;
    const now = new Date().toISOString();

    // 5. Create new follow-up campaign
    db.prepare(`
      INSERT INTO campaigns (
        name, kind, parent_campaign_id, status, wizard_step,
        list_id, template_snapshot, subject_snapshot, resume_id,
        window_start, window_end, created_at
      ) VALUES (?, 'follow_up', ?, 'scheduled', 5, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      campaignName,
      parent_campaign_id,
      parent.list_id,
      template.body,
      subjectText,
      parent.resume_id,
      parent.window_start || '19:00',
      parent.window_end || '23:00',
      now
    );

    const newCampaignId = (db.prepare('SELECT last_insert_rowid() as id').get() as any).id;

    // 6. Insert recipient rows with inherited thread ID
    const insertRecStmt = db.prepare(`
      INSERT INTO recipients (
        campaign_id, contact_id, email_norm, name, position, status, gmail_thread_id
      ) VALUES (?, ?, ?, ?, ?, 'pending', ?)
    `);

    let pos = 1;
    for (const c of candidates) {
      insertRecStmt.run(
        newCampaignId,
        c.contact_id,
        c.email_norm,
        c.name,
        pos++,
        c.gmail_thread_id
      );
    }

    res.json({
      success: true,
      campaign_id: newCampaignId,
      campaign_name: campaignName,
      recipient_count: candidates.length,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

