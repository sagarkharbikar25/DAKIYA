---
phase: 4
plan: 1
wave: 1
gap_closure: false
---

# Plan 4.1: Queue Worker & Safe Pacing Loop

## Objective
Implement Dakiya's core background sending engine: a 1-second tick loop operating against SQLite WAL queue, chunking sends into batches of 10 with random 25–50s delays between mails and 3–5 minute breaks between batches, strictly enforcing IST window hours and the customizable daily cap (e.g. 70 or 200), powered by a pluggable `MailSender` interface.

## Context
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- plan/plan.md (Section 10 Queue and sending engine, Section 10.3 Worker loop, Section 10.4 Error handling)

## Tasks

<task type="auto">
  <name>Build MailSender interface and Queue Worker timing engine</name>
  <files>
    server/src/services/sender.interface.ts
    server/src/services/mock-sender.ts
    server/src/queue/window.ts
    server/src/queue/worker.ts
    server/src/index.ts
  </files>
  <action>
    1. Create `server/src/services/sender.interface.ts`:
       - `MailSender` interface: `send(mail: OutgoingMail): Promise<SendResult>`.
    2. Create `server/src/services/mock-sender.ts`:
       - Simulates sending, logs dispatch, returns unique mock `messageId` and `threadId`.
    3. Create `server/src/queue/window.ts`:
       - Timezone helper (`Asia/Kolkata` date and time checks).
       - Checks whether current time is inside sending window (e.g. 19:00 - 23:00).
       - Counts emails sent today in IST.
       - Returns whether daily limit is reached.
    4. Create `server/src/queue/worker.ts`:
       - `startQueueWorker()` starting a 1-second interval loop.
       - Ticks queue:
         - Checks `queue_state.status === 'running'`.
         - Verifies `now >= queue_state.next_send_at`.
         - Verifies within window; if outside, sets `next_send_at` to next window start.
         - Verifies `today_sent < daily_cap`; if reached, pauses until tomorrow window start.
         - Retrieves next pending recipient in lowest position.
         - Marks recipient `sending`, records attempt event.
         - Calls `sender.send(...)`.
         - On success: marks recipient `sent`, records `gmail_message_id`, `gmail_thread_id`, `sent_at`, increments `batch_sent`.
         - Pacing: If `batch_sent >= batch_size`, sets `next_send_at = now + random(break_min, break_max)` and resets `batch_sent = 0`. Else sets `next_send_at = now + random(delay_min, delay_max)`.
         - If no pending recipients left, marks campaign `completed`.
    5. Start worker on server boot in `server/src/index.ts`.
  </action>
  <verify>
    node test-worker-smoke.js
  </verify>
  <done>
    Worker picks up pending recipients, respects batches, enforces delays, and transitions campaign to completed.
  </done>
</task>

## Must-Haves
- [ ] Safe batch pacing (10 batch chunks, random delays).
- [ ] Window hours and custom daily cap (70 / 200) strictly enforced.
- [ ] `next_send_at` saved in SQLite across app restarts.

