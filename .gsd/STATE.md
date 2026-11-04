---
updated: 2026-11-04T22:21:00+05:30
---

# Project State: Dakiya (डाकिया)

## Current Position

**Milestone:** Dakiya v1.0
**Phase:** 4 - Queue Engine & Crash Resilience
**Status:** ready_for_execution
**Plan:** Plan 4.1 (Queue Worker & Safe Pacing Loop)

## Last Action

- **Phase 3 Completed & Verified**:
  - Plan 3.1: Steps 1 & 2 built with draft autosave, list/template/resume picker, A–Z contact table with duplicate and already-mailed checks.
  - Plan 3.2: Step 3 live email preview with person carousel, missing variable red highlights, per-recipient overrides, and test mail sender.
  - Plan 3.3: Step 4 & 5 schedule window, **customizable daily cap (default 200, one-click 70)**, batch duration calculation, template freezing, and queue confirmation.
  - All unit & integration tests verified.
  - React SPA built cleanly.

## Next Steps

1. **Execute Phase 4, Plan 4.1**: Implement the background queue worker (1-sec tick loop, 10-batch chunking, 25–50s delays, 3–5m breaks, window hours enforcement, and daily cap enforcement) + `MailSender` dev interface.
2. **Execute Phase 4, Plan 4.2**: Crash resilience (`uncertain` state recovery on restart) + Live Queue UI page with pause/resume/cancel controls and countdowns.

## Active Decisions

| Decision | Choice | Made | Affects |
|---|---|---|---|
| Daily Sending Limit | Default 200, customizable to 70 in Settings and Campaign Schedule | 2026-11-04 | Phase 3, Phase 4 |
| Mail Sender Strategy | `MailSender` interface: Mock & SMTP during Dev, Google OAuth in Phase 5 | 2026-11-04 | Phase 4, Phase 5 |
| Queue Storage | SQLite `queue_state` & `recipients` table (WAL mode) | 2026-11-04 | Phase 4 |

## Blockers

None. Phase 3 passed all verification tests.
