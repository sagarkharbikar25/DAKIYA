import { getDb } from '../db/connection';
import { MailSender } from '../services/sender.interface';
import { MockSender } from '../services/mock-sender';
import { GmailSender } from '../services/gmail-sender';
import { SmtpSender } from '../services/smtp-sender';
import { decryptToken } from '../services/crypto.service';
import { isInsideWindow, isDailyCapReached } from './window';
import { renderTemplate } from '../services/render.service';

let workerInterval: NodeJS.Timeout | null = null;
let customSender: MailSender | null = null;

export function setMailSender(sender: MailSender | null) {
  customSender = sender;
}

function getActiveSender(): MailSender {
  if (customSender) {
    return customSender;
  }
  const db = getDb();
  // 1. Check Google OAuth account
  const account = db.prepare("SELECT id FROM gmail_account WHERE id = 1 AND status = 'ok'").get();
  if (account) {
    return new GmailSender();
  }

  // 2. Check Gmail SMTP App Password in settings
  const smtpUserRow = db.prepare("SELECT value FROM settings WHERE key = 'smtp_user'").get() as any;
  const smtpPassRow = db.prepare("SELECT value FROM settings WHERE key = 'smtp_pass_enc'").get() as any;
  if (smtpUserRow?.value && smtpPassRow?.value) {
    try {
      const pass = decryptToken(Buffer.from(smtpPassRow.value, 'hex'));
      return new SmtpSender(smtpUserRow.value, pass);
    } catch (err) {
      console.error('[SMTP SENDER ERROR] Could not decrypt SMTP password:', err);
    }
  }

  // 3. Fallback to mock
  return new MockSender();
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

let isTicking = false;

export async function tickQueue(): Promise<void> {
  if (isTicking) {
    return;
  }
  isTicking = true;

  try {
    const db = getDb();

  // 1. Check queue_state
  const queueState = db.prepare('SELECT * FROM queue_state WHERE id = 1').get() as any;
  if (!queueState || queueState.status !== 'running') {
    return;
  }

  const now = new Date();
  if (queueState.next_send_at) {
    const nextSendTime = new Date(queueState.next_send_at);
    if (now < nextSendTime) {
      return; // Still waiting for inter-mail delay or batch break
    }
  }

  // 2. Load settings
  const settingsRows = db.prepare('SELECT key, value FROM settings').all() as Array<{ key: string; value: string }>;
  const settings: Record<string, string> = {};
  for (const s of settingsRows) {
    settings[s.key] = s.value;
  }

  const dailyCap = parseInt(settings.daily_cap || '200', 10);
  const batchSize = parseInt(settings.batch_size || '10', 10);
  const delayMin = parseInt(settings.delay_min_s || '25', 10);
  const delayMax = parseInt(settings.delay_max_s || '50', 10);
  const breakMin = parseInt(settings.break_min_s || '180', 10);
  const breakMax = parseInt(settings.break_max_s || '300', 10);

  // 3. Find active campaign
  let activeCampaign = db
    .prepare("SELECT * FROM campaigns WHERE status = 'running' ORDER BY id ASC LIMIT 1")
    .get() as any;

  if (!activeCampaign) {
    // Check for next scheduled campaign
    activeCampaign = db
      .prepare("SELECT * FROM campaigns WHERE status = 'scheduled' ORDER BY id ASC LIMIT 1")
      .get() as any;

    if (activeCampaign) {
      db.prepare("UPDATE campaigns SET status = 'running', started_at = ? WHERE id = ?").run(
        now.toISOString(),
        activeCampaign.id
      );
    } else {
      // Nothing left in queue
      db.prepare("UPDATE queue_state SET status = 'idle', batch_sent = 0 WHERE id = 1").run();
      return;
    }
  }

  // 4. Verify sending window
  const windowStart = activeCampaign.window_start || settings.window_start || '19:00';
  const windowEnd = activeCampaign.window_end || settings.window_end || '23:00';

  if (!isInsideWindow(windowStart, windowEnd, now)) {
    // Outside sending window -> pause until next window
    return;
  }

  // 5. Verify daily sending cap
  if (isDailyCapReached(db, dailyCap)) {
    // Daily cap reached -> wait for tomorrow
    return;
  }

  // 6. Find next pending recipient
  const nextRecipient = db
    .prepare(`
      SELECT r.*, c.data_json
      FROM recipients r
      LEFT JOIN contacts c ON r.contact_id = c.id
      WHERE r.campaign_id = ? AND r.status = 'pending'
      ORDER BY r.position ASC
      LIMIT 1
    `)
    .get(activeCampaign.id) as any;

  if (!nextRecipient) {
    // Campaign has finished all pending recipients!
    db.prepare(`
      UPDATE campaigns
      SET status = 'completed', finished_at = ?
      WHERE id = ?
    `).run(now.toISOString(), activeCampaign.id);

    db.prepare('UPDATE queue_state SET batch_sent = 0 WHERE id = 1').run();
    return;
  }

  // 7. Mark recipient as sending
  db.prepare("UPDATE recipients SET status = 'sending', attempts = attempts + 1 WHERE id = ?").run(
    nextRecipient.id
  );
  db.prepare(`
    INSERT INTO send_events (recipient_id, at, event)
    VALUES (?, ?, 'attempt')
  `).run(nextRecipient.id, now.toISOString());

  // 8. Prepare email content
  let contactData: Record<string, string> = {};
  try {
    contactData = JSON.parse(nextRecipient.data_json || '{}');
  } catch (_) {}

  const senderVars: Record<string, string> = {};
  for (const [k, v] of Object.entries(settings)) {
    if (k.startsWith('sender_')) {
      senderVars[`my_${k.replace('sender_', '')}`] = v;
    }
  }

  const mergedVars: Record<string, string> = {
    name: nextRecipient.name || '',
    email: nextRecipient.email_norm,
    ...contactData,
    ...senderVars,
  };

  const subjectRaw = nextRecipient.subject_override || activeCampaign.subject_snapshot || 'Job Application';
  const bodyRaw = nextRecipient.body_override || activeCampaign.template_snapshot || '';

  const renderedSub = renderTemplate(subjectRaw, mergedVars);
  const renderedBody = renderTemplate(bodyRaw, mergedVars);

  // Resume attachment
  let attachmentPath: string | undefined;
  let attachmentFilename: string | undefined;
  if (activeCampaign.resume_id) {
    const resume = db.prepare('SELECT * FROM resumes WHERE id = ?').get(activeCampaign.resume_id) as any;
    if (resume) {
      attachmentPath = resume.stored_path;
      attachmentFilename = resume.send_as_name;
    }
  }

  try {
    // 9. Dispatch email via active sender
    const sender = getActiveSender();
    const result = await sender.send({
      to: nextRecipient.email_norm,
      name: nextRecipient.name || 'Recipient',
      subject: renderedSub.renderedText,
      body: renderedBody.renderedText,
      html: renderedBody.renderedHtml,
      attachmentPath,
      attachmentFilename,
      threadId: nextRecipient.gmail_thread_id || undefined,
      inReplyTo: nextRecipient.gmail_message_id || undefined,
    });

    const sentAt = new Date().toISOString();

    // Mark recipient sent
    db.prepare(`
      UPDATE recipients
      SET status = 'sent', gmail_message_id = ?, gmail_thread_id = ?, sent_at = ?
      WHERE id = ?
    `).run(result.messageId, result.threadId, sentAt, nextRecipient.id);

    db.prepare(`
      INSERT INTO send_events (recipient_id, at, event, detail)
      VALUES (?, ?, 'sent', ?)
    `).run(nextRecipient.id, sentAt, `messageId: ${result.messageId}`);

    // Update batch counter & calculate next send delay
    const newBatchSent = (queueState.batch_sent || 0) + 1;
    let nextSendDate: Date;

    if (newBatchSent >= batchSize) {
      // Reached batch size -> take a longer break (e.g. 3-5 min)
      const breakSec = getRandomInt(breakMin, breakMax);
      nextSendDate = new Date(Date.now() + breakSec * 1000);
      db.prepare(`
        UPDATE queue_state
        SET batch_sent = 0, next_send_at = ?
        WHERE id = 1
      `).run(nextSendDate.toISOString());
    } else {
      // Regular inter-mail delay (e.g. 25-50s)
      const delaySec = getRandomInt(delayMin, delayMax);
      nextSendDate = new Date(Date.now() + delaySec * 1000);
      db.prepare(`
        UPDATE queue_state
        SET batch_sent = ?, next_send_at = ?
        WHERE id = 1
      `).run(newBatchSent, nextSendDate.toISOString());
    }
  } catch (err: any) {
    // Permanent or temporary error handling
    const failedAt = new Date().toISOString();
    db.prepare(`
      UPDATE recipients
      SET status = 'failed', last_error = ?
      WHERE id = ?
    `).run(err.message, nextRecipient.id);

    db.prepare(`
      INSERT INTO send_events (recipient_id, at, event, detail)
      VALUES (?, ?, 'failed', ?)
    `).run(nextRecipient.id, failedAt, err.message);
  }
} finally {
  isTicking = false;
}
}

export function startQueueWorker(intervalMs = 1000): void {
  if (workerInterval) return;
  workerInterval = setInterval(() => {
    tickQueue().catch((err) => console.error('[QUEUE TICK ERROR]:', err));
  }, intervalMs);
}

export function stopQueueWorker(): void {
  if (workerInterval) {
    clearInterval(workerInterval);
    workerInterval = null;
  }
}
