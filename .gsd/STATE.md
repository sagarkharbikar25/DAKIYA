---
updated: 2026-11-04T22:45:00+05:30
---

# Project State: Dakiya (डाकिया)

## Current Position

**Milestone:** Dakiya v1.0
**Phase:** 5 - Google OAuth, Threaded Follow-ups, Dashboard & Windows Launcher
**Status:** complete (All 5 Phases Built, Verified & Documented)
**Plan:** Plan 5.3 (Windows One-Click Launcher & End-to-End Verification)

## Accomplishments

- **Phase 1: Foundation & Project Shell (100% Complete)**: Express unified server, native SQLite WAL database, and React SPA with Indian postal theme.
- **Phase 2: Asset Management (100% Complete)**: Excel/CSV parsing with duplicate/typo cleaning and A–Z sorting, PDF resumes with custom send-as renaming, and template/subject library with `{{var|fallback}}`.
- **Phase 3: Campaign Wizard & Live Preview (100% Complete)**: 5-step draft-safe wizard, per-contact preview carousel, red missing variable alerts, test sender, and **customizable daily cap (default 200, one-click 70)**.
- **Phase 4: Queue Engine & Crash Resilience (100% Complete)**: 1-second interval queue engine, batch pacing (10 emails, 25–50s delay, 3–5m break, IST window), crash reboot recovery (`uncertain` state), and live 3s polling Queue UI.
- **Phase 5: Google OAuth, Threaded Follow-ups, Dashboard & Launcher (100% Complete)**:
  - Google OAuth 2.0 with AES-256-GCM token encryption and fallback to MockSender.
  - MIME email construction via `nodemailer` stream transport with renamed PDF attachments.
  - Analytics Dashboard with all-time metrics, daily cap meter, and 14-day interactive activity bar chart.
  - Delivery History with full search, status filtering, and "Mark Replied" manual toggle.
  - Threaded follow-up generator inheriting `gmail_thread_id` and prefixing `Re: <subject>`.
  - Windows zero-install one-click launcher `start-dakiya.bat` and `dev.bat`.
  - Comprehensive 9-subsystem automated end-to-end smoke test passed with 100% success.

## Active Decisions

| Decision | Choice | Made | Affects |
|---|---|---|---|
| Daily Sending Limit | Default 200, customizable to 70 across Settings and Wizard | 2026-11-04 | All Phases |
| Database Engine | Native Node.js `node:sqlite` (`DatabaseSync`) - zero compilation | 2026-11-04 | Foundation & Server |
| Email Dispatch | Pluggable `MailSender`: Mock mode default, Google OAuth when configured | 2026-11-04 | Queue & Settings |
| Design System | Turmeric (`#FFBF0B`) & Malt (`#292411`) with Fraunces & Inter | 2026-11-04 | Frontend UI |

## Ready for User

The entire application is ready to run immediately using `start-dakiya.bat` or `npm run dev`.

## Active Decisions

| Decision | Choice | Made | Affects |
|---|---|---|---|
| Daily Sending Limit | Default 200, customizable to 70 in Settings and Campaign Schedule | 2026-11-04 | Phase 3, Phase 4 |
| Mail Sender Strategy | `MailSender` interface: Mock & SMTP during Dev, Google OAuth in Phase 5 | 2026-11-04 | Phase 4, Phase 5 |
| Queue Storage | SQLite `queue_state` & `recipients` table (WAL mode) | 2026-11-04 | Phase 4 |

## Blockers

None. Phase 3 passed all verification tests.
