import { getDb } from '../db/connection';

export function recoverInFlightEmails(): number {
  const db = getDb();

  // Find recipients stuck in 'sending' state
  const inFlight = db
    .prepare("SELECT id, campaign_id, email_norm FROM recipients WHERE status = 'sending'")
    .all() as Array<{ id: number; campaign_id: number; email_norm: string }>;

  if (inFlight.length === 0) {
    return 0;
  }

  console.warn(
    `[CRASH RECOVERY] Detected ${inFlight.length} in-flight emails interrupted while sending. Marking as 'uncertain'.`
  );

  const updateStmt = db.prepare(`
    UPDATE recipients
    SET status = 'uncertain',
        last_error = 'Interrupted: app stopped while sending. Please verify in your Gmail Sent folder.'
    WHERE id = ?
  `);

  for (const r of inFlight) {
    updateStmt.run(r.id);
  }

  // Safely pause queue so user can decide
  db.prepare(`
    UPDATE queue_state
    SET status = 'paused',
        paused_reason = 'Uncertain in-flight emails detected upon restart. Please review.'
    WHERE id = 1
  `).run();

  return inFlight.length;
}

