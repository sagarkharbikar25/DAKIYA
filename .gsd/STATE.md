---
updated: 2026-11-04T22:30:00+05:30
---

# Project State: Dakiya (डाकिया)

## Current Position

**Milestone:** Dakiya v1.0
**Phase:** 5 - Google OAuth, Threaded Follow-ups, Dashboard & Windows Launcher
**Status:** ready_for_execution
**Plan:** Plan 5.1 (Google OAuth2 & Token Encryption)

## Last Action

- **Phase 4 Completed & Verified**:
  - Plan 4.1: Background queue worker with safe pacing (25-50s delays, 10-mail batches, 3-5m breaks, daily limit default 200 / custom 70, IST window).
  - Plan 4.2: Crash recovery (`uncertain` state transition on boot), pause/resume/cancel endpoints, and real-time live Queue monitoring UI.

## Next Steps

1. **Execute Phase 5, Plan 5.1**: Implement Google OAuth2 flow, AES-256-GCM token vault, `GmailSender` with nodemailer MIME builder & PDF attachment, and Settings OAuth UI with fallback/mock mode.
2. **Execute Phase 5, Plan 5.2**: Dashboard analytics (today/total/rate, 14-day history chart), History page with status filters & "Mark Replied" manual toggle, and Threaded Follow-up campaign builder (`Re: <subject>` and `gmail_thread_id`).
3. **Execute Phase 5, Plan 5.3**: Windows one-click launcher `start-dakiya.bat` + `dev.bat`, and end-to-end user verification.

## Active Decisions

| Decision | Choice | Made | Affects |
|---|---|---|---|
| Daily Sending Limit | Default 200, customizable to 70 in Settings and Campaign Schedule | 2026-11-04 | Phase 3, Phase 4 |
| Mail Sender Strategy | `MailSender` interface: Mock & SMTP during Dev, Google OAuth in Phase 5 | 2026-11-04 | Phase 4, Phase 5 |
| Queue Storage | SQLite `queue_state` & `recipients` table (WAL mode) | 2026-11-04 | Phase 4 |

## Blockers

None. Phase 3 passed all verification tests.
