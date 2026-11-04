---
phase: 4
plan: 2
wave: 2
gap_closure: false
---

# Plan 4.2: Crash Resilience & Live Queue UI

## Objective
Implement crash & reboot safety protocols (auto-transition in-flight `sending` emails to `uncertain` on boot to prevent double sends) and build the live real-time Queue monitoring UI with pause, resume, cancel, retry-failed, and resolve-uncertain actions.

## Context
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- plan/plan.md (Section 10.5 Crash safety, Section 12 API backend routes)

## Tasks

<task type="auto">
  <name>Implement crash recovery on boot and Queue control routes</name>
  <files>
    server/src/queue/recovery.ts
    server/src/routes/queue.ts
    server/src/index.ts
  </files>
  <action>
    1. Create `server/src/queue/recovery.ts`:
       - `recoverInFlightEmails()`: Runs on server boot before worker starts.
       - Identifies any recipient with status `'sending'`.
       - Updates them to `'uncertain'` and records warning in `last_error`.
       - If any uncertain emails exist, sets `queue_state.status = 'paused'` with `paused_reason = 'Needs user decision on uncertain in-flight mails'`.
    2. Create `server/src/routes/queue.ts`:
       - `GET /api/queue`: Returns current queue state (`status`, `next_send_at`, `batch_sent`, `today_sent`, active campaign progress, countdown seconds).
       - `POST /api/queue/pause`: Pauses queue.
       - `POST /api/queue/resume`: Resumes queue.
       - `POST /api/queue/cancel/:campaignId`: Cancels active campaign.
       - `POST /api/queue/retry-failed/:campaignId`: Resets failed recipients to pending.
       - `POST /api/queue/resolve-uncertain`: Resolves uncertain recipients: either `mark_sent` or `retry_send`.
    3. Register routes and boot recovery in `server/src/index.ts`.
  </action>
  <verify>
    node test-queue-control.js
  </verify>
  <done>
    Crash recovery handles in-flight mails as uncertain, and pause/resume/cancel endpoints function cleanly.
  </done>
</task>

<task type="auto">
  <name>Build Frontend Live Queue Page with Real-time Polling & Controls</name>
  <files>
    client/src/pages/Queue.tsx
  </files>
  <action>
    1. Build `Queue.tsx`:
       - Live polling `/api/queue` every 3 seconds.
       - Active Campaign Card: Campaign name, overall progress bar (e.g. 45/70 sent), time remaining estimate.
       - Active Batch status: Batch progress (e.g. 4/10 sent), next mail timer countdown, break timer.
       - Control buttons: Pause Queue, Resume Queue, Cancel Campaign.
       - Uncertain Warning Banner: If uncertain mails exist, display banner with "2 emails interrupted during power cut. Did you see them in Gmail Sent box?" with "Mark as Sent" and "Retry" action buttons.
       - Queue line: list of upcoming scheduled campaigns waiting.
  </action>
  <verify>
    npm run build --workspace=@dakiya/client
  </verify>
  <done>
    Live Queue UI provides real-time monitoring and full operational control.
  </done>
</task>

## Must-Haves
- [ ] Server boot automatically moves interrupted `sending` emails to `uncertain`.
- [ ] Queue can be paused and resumed on demand.
- [ ] Real-time Queue UI polls status and shows batch progress.

