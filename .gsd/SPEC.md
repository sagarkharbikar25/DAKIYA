# SPEC.md — Project Specification: Dakiya (डाकिया)

> **Status**: `FINALIZED`
>
> ⚠️ **Planning Lock**: Requirements locked. System decomposed into executable phases.

---

## Vision
**Dakiya** (डाकिया) is a local, privacy-first desktop web application that automates sending personalized job and internship application emails with PDF resumes directly from the user's personal Gmail account. It runs entirely on the user's local machine via a `.bat` launcher, using a crash-safe SQLite queue to send emails steadily in controlled batches within designated sending hours.

---

## Goals
1. **Local & Private Execution** — Run completely on `127.0.0.1:4747` with no cloud deployment, keeping contacts, credentials, and resumes strictly local.
2. **Safe, Regulated Sending** — Avoid spam detection and rate limits by sending in batches of 10 with random 25–50s delays, 3–5 min breaks, an enforced daily limit (default 200, typically ~70, customizable per campaign and in settings), and restricted sending windows (e.g., 7 PM – 11 PM IST).
3. **Data Ingestion & Cleaning** — Upload Excel/CSV, auto-clean (trim, lowercase, duplicate removal, typo detection), and auto-sort A–Z by name.
4. **Draft-Safe 5-Step Campaign Wizard** — Choose assets -> Select contacts (with duplicate/previously mailed warnings) -> Preview & override individual emails -> Schedule & customize daily limits -> Confirm into queue.
5. **Threaded Follow-Ups** — Track `gmail_thread_id` to allow follow-ups to non-repliers directly within the original Gmail conversation thread.
6. **Crash & Sleep Safety** — Store all queue state in SQLite WAL mode. Mark interrupted in-flight emails as `uncertain` upon restart so the user can verify before re-sending.

---

## Non-Goals (Out of Scope for v1)
- No cloud hosting, database servers, or public internet exposure.
- No automated inbox scraping or open tracking (tracking pixels are dropped to protect sender reputation).
- No multi-user or multi-account switching in v1 (single personal Gmail account only).
- No Windows `.exe` installer in v1 (Electron packaging deferred to Phase 2; v1 runs via `start-dakiya.bat`).

---

## Constraints
- **Stack**: Node.js + Express (TypeScript), React + Vite + Tailwind CSS, SQLite (`better-sqlite3`).
- **Mail Pipeline**: `googleapis` (Gmail API send scope) with MIME packaging via `nodemailer` MailComposer. Abstracted behind a `MailSender` interface with SMTP / Mock sender support during development before Google OAuth keys are provided.
- **Port & Binding**: Binds strictly to `127.0.0.1:4747`. API protected with a generated session token header to prevent unauthorized localhost cross-origin calls.
- **Typography & Aesthetics**: Fraunces display font for headings, Inter for UI text, JetBrains Mono for data/numbers. Warm dark palette (Turmeric `#FFBF0B` + Malt `#292411`).

---

## Success Criteria
- [ ] User can double-click `start-dakiya.bat` to build/launch server and automatically open `http://localhost:4747`.
- [ ] Uploading `.xlsx` or `.csv` cleans rows, flags duplicates/typos, and auto-sorts contacts A–Z by name.
- [ ] Templates support `{{first_name}}`, `{{company}}`, `{{role}}` with fallback values like `{{company|your company}}`, with missing variables highlighted in red in Preview.
- [ ] Campaign schedule step permits adjusting daily send limit (default 200, editable down to ~70) and window hours.
- [ ] Queue worker sends batches with configured delays, pauses outside window, respects daily cap, and persists `next_send_at` across app restarts.
- [ ] Interrupted sending marks records as `uncertain`, preventing accidental duplicate sending.
- [ ] Follow-ups send with `Re: <subject>` and matching `gmail_thread_id` in the same thread.

---

*Last updated: 2026-11-04*

