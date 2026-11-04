---
phase: 3
plan: 3
wave: 3
gap_closure: false
---

# Plan 3.3: Steps 4 & 5 (Scheduling with Custom Daily Limit, Estimation & Queue Confirmation)

## Objective
Implement Step 4 (Schedule & Custom Daily Limit: configurable daily cap defaulting to 200 with quick preset for ~70, time window 19:00 - 23:00 IST, batch runtime calculation) and Step 5 (Confirmation: review summary, template/subject freezing, and enqueueing).

## Context
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- plan/plan.md (Section 10 Queue and sending engine, Section 10.1 Defaults)

## Tasks

<task type="auto">
  <name>Build Campaign Confirmation Backend Endpoint</name>
  <files>
    server/src/routes/campaigns.ts
  </files>
  <action>
    1. Create endpoint `POST /api/campaigns/:id/confirm`:
       - Freezes `template_snapshot` and `subject_snapshot`.
       - Updates campaign status to `'scheduled'` (or `'running'` if queue is idle and within window).
       - Updates `queue_state` if needed.
       - Returns `{ success: true, campaign }`.
  </action>
  <verify>
    node test-confirm-smoke.js
  </verify>
  <done>
    Confirm endpoint transitions campaign to scheduled, freezes snapshots, and prepares recipients for queue processing.
  </done>
</task>

<task type="auto">
  <name>Build Frontend Step 4 (Schedule & Limits) and Step 5 (Confirm & Launch)</name>
  <files>
    client/src/pages/campaign/StepSchedule.tsx
    client/src/pages/campaign/StepConfirm.tsx
    client/src/pages/campaign/CampaignWizard.tsx
  </files>
  <action>
    1. Build `StepSchedule.tsx`:
       - Start time option: "Start sending immediately (inside window)" vs "Start on specific date/time".
       - Sending window inputs: default `19:00` to `23:00` (Asia/Kolkata).
       - **Custom Daily Limit input**: Default 200, with one-click quick button to set to **70 (Normal)**.
       - Realistic runtime estimator: calculates number of batches ($N / 10$), total sending time ($\approx 37s$ per mail + $4m$ batch pause), showing estimated completion time.
    2. Build `StepConfirm.tsx`:
       - Summary card: Total recipients, Daily limit, Sending window, Resume attachment, Subject preview.
       - Pre-flight checklist (e.g. "Resume file verified on disk", "Sending window configured").
       - Big action button: "Add to Queue & Schedule".
    3. Wire into `CampaignWizard.tsx` and navigate to `/queue` upon confirmation.
  </action>
  <verify>
    npm run build --workspace=@dakiya/client
  </verify>
  <done>
    Frontend completes the entire 5-step campaign wizard and routes to Queue.
  </done>
</task>

## Must-Haves
- [ ] Daily cap can be customized on Step 4 (default 200, quick setting for ~70).
- [ ] Realistic runtime estimation displayed before confirmation.
- [ ] Confirming freezes template and subject snapshots and transitions campaign to 'scheduled'.

