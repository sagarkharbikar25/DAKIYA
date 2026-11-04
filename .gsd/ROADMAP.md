---
milestone: Dakiya v1.0
version: 1.0.0
updated: 2026-11-04T21:00:00+05:30
---

# Roadmap: Dakiya (डाकिया)

> **Current Phase:** Phase 1 - Foundation & Project Shell
> **Status:** planning (Ready for execution tomorrow)

## Must-Haves (from SPEC)
- [ ] Local single-process architecture (`127.0.0.1:4747`) with `.bat` launcher
- [ ] Excel/CSV ingestion with auto-cleaning, duplicate/typo detection, and A–Z sorting
- [ ] Template, subject, and resume libraries with variable interpolation & fallbacks
- [ ] 5-step campaign wizard with draft autosave, warnings, and per-contact preview overrides
- [ ] Customizable daily send limit (default 200, adjustable to ~70) and window hours (7–11 PM IST)
- [ ] Safe batch queue worker (10-batch chunks, random pauses, daily cap and window checks)
- [ ] Crash resilience with `uncertain` state handling on app restart
- [ ] Threaded follow-up engine based on `gmail_thread_id`
- [ ] Google OAuth2 integration with encrypted token storage (`data/.secret`) + SMTP fallback

---

## Phases

### Phase 1: Foundation & Architecture Shell
**Status:** ⬜ Not Started (Execution begins tomorrow)
**Objective:** Establish the monorepo workspace, SQLite database with WAL schema, Express API server bound to `127.0.0.1:4747`, React + Vite frontend, local session security middleware, and warm dark postal theme with Fraunces & Inter typography.
**Requirements:** Core DB schema, settings store, session token guard, responsive navigation shell.

**Plans:**
- [ ] **Plan 1.1: Workspace, DB Schema & Server Core**
  - Setup `package.json` workspaces (`client` and `server`), TypeScript configs.
  - Initialize SQLite (`better-sqlite3`, WAL mode, foreign keys, tables: `settings`, `data_lists`, `contacts`, `templates`, `subjects`, `resumes`, `campaigns`, `recipients`, `send_events`, `queue_state`, `gmail_account`).
  - Create Express server bound to `127.0.0.1:4747` with random session token generation and API auth middleware.
- [ ] **Plan 1.2: Frontend Shell & Postal Design System**
  - Setup React + Vite + Tailwind CSS with dark postal theme (Turmeric `#FFBF0B`, Malt `#292411`, Background `#1C190C`).
  - Configure Google Font `Fraunces` for headings/titles and `Inter` for UI body.
  - Implement navigation sidebar (Dashboard, Campaigns, Templates, Subjects, Resumes, Data Lists, Queue, History, Settings).

---

### Phase 2: Asset Management (Data, Resumes, Templates & Settings)
**Status:** ⬜ Not Started
**Objective:** Provide full CRUD and file processing for data lists (Excel/CSV), resumes, templates, and user profile settings.
**Depends on:** Phase 1

**Plans:**
- [ ] **Plan 2.1: Excel/CSV Ingestion & Cleaning Engine**
  - Implement `excel.service.ts` using `exceljs` and `papaparse`.
  - Column auto-detection (email, name), space trimming, lowercase normalization, typo flagging (`gmial.com`), duplicate removal, and A–Z name sorting.
  - API endpoint `POST /api/lists/upload` returning cleaning metrics report.
  - UI page for Data Lists with upload modal and table preview.
- [ ] **Plan 2.2: Resumes, Templates & Subjects Library**
  - Resume upload with role tagging (e.g. Backend, Frontend, AI), custom "send-as" filename, and local file storage in `data/resumes/`.
  - Template & Subject editors with placeholder chips (`{{first_name}}`, `{{company}}`, `{{role}}`), fallback syntax (`{{company|your company}}`), and live preview render.
  - Settings page with sender profile (`my_name`, `my_phone`, `my_github`, `my_linkedin`, `my_portfolio`) and global daily send limit (default 200).

---

### Phase 3: Campaign Wizard & Live Preview
**Status:** ⬜ Not Started
**Objective:** Build the 5-step draft-safe campaign creator with contact selection, per-person customization, scheduling with daily limit adjustment, and queue snapshotting.
**Depends on:** Phase 2

**Plans:**
- [ ] **Plan 3.1: Steps 1 & 2 (Asset Selection & Contact Filtering)**
  - Step 1: Select data list, template, subject, and resume with draft autosave.
  - Step 2: Interactive contacts table sorted A–Z with checkboxes, search, and warning badges. Uncheck invalid and previously-mailed contacts by default.
- [ ] **Plan 3.2: Step 3 (Preview, Overrides & Test Mail)**
  - Render actual emails for each selected contact. Highlight missing variables in red.
  - Support "Edit this mail only" (individual override) vs "Edit for everyone" (campaign template override).
  - "Send test to me" button to preview email in the user's personal inbox.
- [ ] **Plan 3.3: Steps 4 & 5 (Scheduling, Daily Cap & Confirmation)**
  - Step 4: Schedule window configuration (default 7:00 PM – 11:00 PM IST) and **customizable daily cap** (default 200, easy preset/input for ~70).
  - Calculate realistic batch time estimates before launching.
  - Step 5: Freeze template/subject snapshots, commit recipients to database, and push to queue.

---

### Phase 4: Queue Engine & Crash Resilience
**Status:** ⬜ Not Started
**Objective:** Build the reliable background sending worker with safe batch pacing, sleep/restart recovery, and real-time monitoring.
**Depends on:** Phase 3

**Plans:**
- [ ] **Plan 4.1: Queue Worker & Timing Control**
  - Background worker loop ticking every 1 second against SQLite queue.
  - Batching: sends 10 emails, pauses 25–50s randomly between emails, pauses 3–5 min between batches.
  - Window check: pauses when outside configured hours and reschedules for next window start.
  - Daily cap check: enforces daily limit (e.g., 70 or 200), rolling remaining over to the next day.
  - Pluggable `MailSender` interface with Mock/SMTP provider for end-to-end testing prior to OAuth credentials.
- [ ] **Plan 4.2: Crash Safety & Queue Control UI**
  - On system boot/restart, identify in-flight `sending` emails and transition them to `uncertain`, preventing duplicates.
  - Implement pause, resume, cancel, and retry-failed actions.
  - Real-time Queue UI with current batch progress, countdown to next send, and campaign queue list.

---

### Phase 5: Google OAuth, Follow-ups, Dashboard & Launch Packaging
**Status:** ⬜ Not Started
**Objective:** Integrate official Gmail OAuth2 with encrypted tokens, build threaded follow-ups, deliver metrics dashboard, and package with `start-dakiya.bat`.
**Depends on:** Phase 4

**Plans:**
- [ ] **Plan 5.1: Google OAuth2 & Encrypted Token Vault**
  - Implement OAuth2 consent flow (`gmail.send` scope) with callback handler.
  - AES-256-GCM encryption for refresh tokens stored in SQLite with key in `data/.secret`.
  - Token refresh handling and "Reconnect Gmail" banner on 401/invalid_grant.
- [ ] **Plan 5.2: Dashboard, History & Threaded Follow-ups**
  - Dashboard analytics: all-time sent, today's sent / daily cap, success rate %, active campaign progress bar, 14-day history chart.
  - History view with email search, filter by status, and manual "Replied" toggle.
  - Follow-up campaign builder: target contacts from prior campaigns who haven't replied after $N$ days, sending with `Re: <subject>` and matching `gmail_thread_id`.
- [ ] **Plan 5.3: Windows Launcher & Final Verification**
  - `start-dakiya.bat` script that verifies Node.js, builds client if needed, starts server on port 4747, and launches the browser.
  - Development script `dev.bat` for concurrent client/server development.
  - End-to-end smoke test checklist verification.

---

## Progress Summary

| Phase | Description | Status | Plans | Complete |
|---|---|---|---|---|
| **1** | Foundation & Project Shell | ⬜ Not Started | 0/2 | — |
| **2** | Asset Management (Data, Resumes, Templates) | ⬜ Not Started | 0/2 | — |
| **3** | Campaign Wizard & Live Preview | ⬜ Not Started | 0/3 | — |
| **4** | Queue Engine & Crash Resilience | ⬜ Not Started | 0/2 | — |
| **5** | Google OAuth, Follow-ups, Dashboard & Launcher | ⬜ Not Started | 0/3 | — |
