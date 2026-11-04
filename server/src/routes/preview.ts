import { Router, Request, Response } from 'express';
import { getDb } from '../db/connection';
import { renderTemplate } from '../services/render.service';

export const previewRouter = Router();

// GET /api/campaigns/:id/recipients-preview
previewRouter.get('/:id/recipients-preview', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const campaignId = Number(req.params.id);

    const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(campaignId) as any;
    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    // Load sender settings
    const settingRows = db.prepare('SELECT key, value FROM settings').all() as Array<{ key: string; value: string }>;
    const senderVars: Record<string, string> = {};
    for (const s of settingRows) {
      senderVars[s.key] = s.value;
      if (s.key.startsWith('sender_')) {
        senderVars[`my_${s.key.replace('sender_', '')}`] = s.value;
      }
    }

    // Load resume info if attached
    let resumeInfo: { send_as_name: string; size_bytes: number } | null = null;
    if (campaign.resume_id) {
      resumeInfo = db
        .prepare('SELECT send_as_name, size_bytes FROM resumes WHERE id = ?')
        .get(campaign.resume_id) as any;
    }

    // Load recipients with their contact data
    const recipients = db
      .prepare(`
        SELECT r.*, c.data_json
        FROM recipients r
        LEFT JOIN contacts c ON r.contact_id = c.id
        WHERE r.campaign_id = ?
        ORDER BY r.position ASC
      `)
      .all(campaignId) as any[];

    const previewList = recipients.map((r) => {
      let contactData: Record<string, string> = {};
      try {
        contactData = JSON.parse(r.data_json || '{}');
      } catch (_) {}

      // Combine contact and sender variables
      const mergedVariables: Record<string, string> = {
        name: r.name || '',
        email: r.email_norm || '',
        ...contactData,
        ...senderVars,
      };

      // Subject render
      const subjectRaw = r.subject_override || campaign.subject_snapshot || '';
      const renderedSubject = renderTemplate(subjectRaw, mergedVariables);

      // Body render
      const bodyRaw = r.body_override || campaign.template_snapshot || '';
      const renderedBody = renderTemplate(bodyRaw, mergedVariables);

      const combinedMissing = Array.from(
        new Set([...renderedSubject.missingVariables, ...renderedBody.missingVariables])
      );

      return {
        id: r.id,
        contact_id: r.contact_id,
        position: r.position,
        name: r.name,
        email: r.email_norm,
        subject: renderedSubject.renderedText,
        body: renderedBody.renderedText,
        html: renderedBody.renderedHtml,
        subject_override: r.subject_override,
        body_override: r.body_override,
        has_override: !!(r.subject_override || r.body_override),
        missing_variables: combinedMissing,
        attachment: resumeInfo,
      };
    });

    res.json({
      campaignId,
      templateSnapshot: campaign.template_snapshot,
      subjectSnapshot: campaign.subject_snapshot,
      attachment: resumeInfo,
      recipients: previewList,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/campaigns/:id/recipients/:rid/override
previewRouter.put('/:id/recipients/:rid/override', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const campaignId = Number(req.params.id);
    const recipientId = Number(req.params.rid);
    const { subject_override, body_override } = req.body;

    db.prepare(`
      UPDATE recipients
      SET subject_override = ?, body_override = ?
      WHERE id = ? AND campaign_id = ?
    `).run(
      subject_override !== undefined ? (subject_override ? String(subject_override) : null) : null,
      body_override !== undefined ? (body_override ? String(body_override) : null) : null,
      recipientId,
      campaignId
    );

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/campaigns/:id/test-send
previewRouter.post('/:id/test-send', (req: Request, res: Response) => {
  try {
    const { recipient_id, test_email } = req.body;
    if (!test_email) {
      res.status(400).json({ error: 'Test email is required' });
      return;
    }

    // In Dev/Phase 3 mode, log test mail dispatch
    console.log(`[TEST MAIL] Dispatched test mail for recipient #${recipient_id} to ${test_email}`);

    res.json({
      success: true,
      message: `Test mail successfully queued to ${test_email}. (Mock dispatch in Dev Mode)`,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
