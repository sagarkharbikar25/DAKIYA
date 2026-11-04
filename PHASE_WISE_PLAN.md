# Dakiya (डाकिया) — Phase-Wise Execution Plan

> **Methodology:** GSD (Get Shit Done) + **Ponytail** (simplest working solution, zero bloat, native features first).  
> **Status:** LOCKED & READY FOR EXECUTION (Starting tomorrow after exam).  
> **Target Port & Address:** `http://127.0.0.1:4747` (local only).

---

## Key Customizations Locked

| Setting / Choice | Decision |
|---|---|
| **Daily Send Limit** | **Default: 200**. Fully customizable in Settings and directly on Campaign Step 4 (e.g. quick setting for **70**). |
| **Heading Font** | **Fraunces** (Google Fonts / bundled locally for offline use). UI body: **Inter**. Mono: **JetBrains Mono**. |
| **Color Theme** | **Postal Dark**: Background `#1C190C`, Surface `#292411` (Malt), Accent `#FFBF0B` (Turmeric), Danger `#FB3640`, Success `#4ADE80`. |
| **Google OAuth** | Credentials provided at **Phase 5**. Phases 1–4 use a pluggable `MailSender` interface with Mock/SMTP mode so development and queue testing are unblocked. |
| **Architecture** | Single process: Express serves both API routes and static Vite production build. Started via `.bat`. |

---

## Phase 1: Foundation & Project Shell

**Goal:** Monorepo scaffolding, SQLite schema with WAL mode, Express server with session security, and React UI shell with dark postal theme and Fraunces font.

### Plan 1.1: Monorepo & Backend Core
- **Tasks:**
  1. Set up root `package.json` with npm workspaces (`client` and `server`), TypeScript configs.
  2. Implement SQLite connection in `server/src/db/connection.ts` (`better-sqlite3`, WAL mode, foreign keys).
  3. Create schema migration `001_init.sql` (`settings`, `gmail_account`, `templates`, `subjects`, `resumes`, `data_lists`, `contacts`, `campaigns`, `recipients`, `send_events`, `queue_state`).
  4. Build Express server on `127.0.0.1:4747` with random session-token generator and local-origin security middleware.
- **Files touched:**
  - `package.json`, `tsconfig.json`
  - `server/package.json`, `server/tsconfig.json`
  - `server/src/index.ts`, `server/src/config.ts`
  - `server/src/db/connection.ts`, `server/src/db/migrations/001_init.sql`
  - `server/src/middleware/auth-guard.ts`
- **Ponytail Rule:** No complex ORM. Direct prepared statements with `better-sqlite3`.
- **Verification:** `node server/dist/index.js` boots on `127.0.0.1:4747`, creates `data/dakiya.db`, and `GET /api/settings` returns default settings with 200 daily cap.

### Plan 1.2: Frontend Shell & Postal Design System
- **Tasks:**
  1. Initialize React + Vite + Tailwind CSS in `client/`.
  2. Configure `Fraunces` heading font and `Inter` body font via Google Fonts / `@font-face`.
  3. Implement CSS color tokens (Turmeric `#FFBF0B`, Malt `#292411`, Background `#1C190C`).
  4. Create App Layout with sidebar navigation (Dashboard, Campaigns, Templates, Subjects, Resumes, Data Lists, Queue, History, Settings).
- **Files touched:**
  - `client/package.json`, `client/vite.config.ts`, `client/tailwind.config.ts`
  - `client/src/main.tsx`, `client/src/App.tsx`, `client/src/styles/theme.css`
  - `client/src/components/Sidebar.tsx`, `client/src/components/Header.tsx`
  - `client/src/pages/*` (empty placeholder views for each route)
- **Ponytail Rule:** Tailwind utility classes over heavy UI component libraries.
- **Verification:** `npm run dev` displays warm dark sidebar with Fraunces logo and working route transitions.

---

## Phase 2: Asset Management (Lists, Resumes, Templates & Settings)

**Goal:** Upload and clean contact files, manage PDF resumes, write templates/subjects with live previews, and store sender profile.

### Plan 2.1: Excel & CSV Ingestion Engine
- **Tasks:**
  1. Build `server/src/services/excel.service.ts` using `exceljs` and `papaparse`.
  2. Implement cleaning pipeline: trim spaces, lowercase email, detect duplicates, flag typos (`gmial.com`, `.con`), auto-detect Name & Email columns.
  3. Auto-sort contacts A–Z by name (case-insensitive).
  4. Create API endpoints: `POST /api/lists/upload`, `GET /api/lists`, `GET /api/lists/:id`.
  5. Build `DataLists.tsx` page: upload drag-and-drop, cleaning report banner ("120 rows read · 112 valid · 4 duplicates"), and data table.
- **Files touched:**
  - `server/src/services/excel.service.ts`, `server/src/services/validate-email.ts`
  - `server/src/routes/lists.ts`
  - `client/src/pages/DataLists.tsx`, `client/src/components/DataTable.tsx`
- **Ponytail Rule:** Regex email validation + simple typo domain map. Native string sorting.
- **Verification:** Upload a sample CSV with duplicates and typos; verify report shows counts, rows are sorted A–Z, and stored in SQLite.

### Plan 2.2: Resumes, Templates, Subjects & Settings
- **Tasks:**
  1. Resumes: `POST /api/resumes` (PDF upload via `multer`), store file in `data/resumes/<uuid>.pdf`, record role label (e.g. Backend, AI) and "send-as" filename.
  2. Templates & Subjects: CRUD routes + `render.service.ts` supporting `{{first_name}}`, `{{company}}`, `{{role}}` and fallbacks `{{company|your company}}`.
  3. Settings: `GET/PUT /api/settings` for `daily_cap` (default 200), sending window (`19:00 - 23:00`), batch sizes, delays, and sender profile (`my_name`, `my_github`, etc.).
  4. UI pages for `Resumes.tsx`, `Templates.tsx`, `Subjects.tsx`, and `Settings.tsx` with live syntax preview.
- **Files touched:**
  - `server/src/routes/resumes.ts`, `server/src/routes/templates.ts`, `server/src/routes/subjects.ts`, `server/src/routes/settings.ts`
  - `server/src/services/render.service.ts`
  - `client/src/pages/Resumes.tsx`, `client/src/pages/Templates.tsx`, `client/src/pages/Subjects.tsx`, `client/src/pages/Settings.tsx`
- **Ponytail Rule:** Plain text template parsing with simple regex replace. No template engines (Handlebars/Mustache) needed.
- **Verification:** Save template with `{{company|your company}}`, preview with empty value, confirms fallback text appears.

---

## Phase 3: 5-Step Campaign Wizard & Preview

**Goal:** Complete campaign workflow from asset selection to previewing exact emails, scheduling with customizable limits, and queue snapshotting.

### Plan 3.1: Step 1 (Choose) & Step 2 (Select People) + Draft Autosave
- **Tasks:**
  1. Campaign state management supporting draft autosave across steps (`PUT /api/campaigns/:id`).
  2. Step 1: Choose data list, template, subject, and resume.
  3. Step 2: Contact selection table sorted A–Z with search, filters, and row checkboxes.
  4. Automatic warning checks: flag emails already sent in past campaigns, uncheck invalid and already-sent emails by default.
- **Files touched:**
  - `server/src/routes/campaigns.ts`
  - `client/src/pages/campaign/CampaignWizard.tsx`
  - `client/src/pages/campaign/StepChoose.tsx`, `client/src/pages/campaign/StepSelect.tsx`
- **Ponytail Rule:** SQL query `SELECT DISTINCT email_norm FROM recipients WHERE status='sent'` for duplicate check.
- **Verification:** Pick a list with previously mailed emails; verify they appear with warning badge and unchecked by default.

### Plan 3.2: Step 3 (Live Email Preview & Overrides)
- **Tasks:**
  1. API `GET /api/campaigns/:id/preview/:recipientId` returning fully interpolated subject, body, and attachment metadata.
  2. Red highlight & blocking warnings for missing variables without fallbacks.
  3. Override support: "Edit this mail only" (`subject_override`, `body_override`) vs "Edit for everyone".
  4. "Send test to me" button to verify email format in real mailbox.
- **Files touched:**
  - `server/src/routes/preview.ts`
  - `client/src/pages/campaign/StepPreview.tsx`
- **Ponytail Rule:** Client-side preview uses the same lightweight renderer utility as server.
- **Verification:** Edit one person's subject; verify other recipients retain original template.

### Plan 3.3: Step 4 (Schedule & Custom Daily Limit) & Step 5 (Confirm)
- **Tasks:**
  1. Step 4: Time window configuration (default 19:00 – 23:00 IST).
  2. **Custom Daily Send Limit Input**: Default 200, with one-click button / input to set to **70** (or any custom amount).
  3. Runtime estimation calculator (batches $\times$ delay + breaks).
  4. Step 5: Freeze template/subject snapshots, insert selected contacts into `recipients` table in A–Z order, and mark campaign `scheduled`.
- **Files touched:**
  - `client/src/pages/campaign/StepSchedule.tsx`, `client/src/pages/campaign/StepConfirm.tsx`
  - `server/src/routes/campaigns.ts` (confirm endpoint)
- **Ponytail Rule:** Snapshot stored as plain text columns in `campaigns` table.
- **Verification:** Confirm campaign; verify `recipients` table populated with correct positions and status `pending`.

---

## Phase 4: Queue Engine & Crash Resilience

**Goal:** The heart of Dakiya — slow, safe sending worker, IST window enforcement, sleep/crash recovery, and live queue monitoring.

### Plan 4.1: Queue Worker & Safe Pacing Loop
- **Tasks:**
  1. Implement `server/src/queue/worker.ts` running a 1-second interval loop against SQLite.
  2. Batch logic: send 10 emails, pause 25–50s randomly between emails, pause 3–5 min between batches.
  3. Enforce sending window (19:00 – 23:00 IST) and **custom daily limit (e.g. 70 or 200)**.
  4. Implement `MailSender` interface with Mock and SMTP providers (allows full testing before Google OAuth).
- **Files touched:**
  - `server/src/queue/worker.ts`, `server/src/queue/window.ts`, `server/src/queue/errors.ts`
  - `server/src/services/sender.interface.ts`, `server/src/services/mock-sender.ts`, `server/src/services/smtp.service.ts`
- **Ponytail Rule:** In-process `setInterval` worker. All state saved directly in SQLite `queue_state`. No Redis or external queue.
- **Verification:** Queue 25 mock emails; verify it sends 10, triggers batch break, and stops when reaching the daily limit.

### Plan 4.2: Crash Resilience & Live Queue UI
- **Tasks:**
  1. Boot-up recovery: On server start, detect any recipient in `sending` status and mark as `uncertain` to prevent double sends.
  2. Queue controls: Pause, Resume, Cancel, and Retry-Failed.
  3. Live `Queue.tsx` UI: active campaign progress bar, countdown to next send, batch counter (`4/10`), and list of pending campaigns.
- **Files touched:**
  - `server/src/routes/queue.ts`, `server/src/db/queries/queue.ts`
  - `client/src/pages/Queue.tsx`
- **Ponytail Rule:** Client polls `/api/queue` every 3 seconds. SSE or WebSockets skipped for v1 (YAGNI).
- **Verification:** Kill server process while sending; restart server; verify email is flagged `uncertain` and user prompted.

---

## Phase 5: Google OAuth, Follow-ups, Dashboard & .bat Launcher

**Goal:** Official Gmail API integration, threaded follow-ups, analytics dashboard, and zero-install Windows `.bat` launcher.

### Plan 5.1: Google OAuth2 & Token Encryption
- **Tasks:**
  1. Implement Google OAuth2 flow using `googleapis` with scope `gmail.send` (`GET /api/auth/google/start` and callback).
  2. Encrypt refresh token with AES-256-GCM using key stored in `data/.secret`.
  3. Implement `GmailSender` using `nodemailer` MailComposer (MIME builder with PDF attachment) + `gmail.users.messages.send`.
  4. Save `gmail_message_id` and `gmail_thread_id` on successful send.
- **Files touched:**
  - `server/src/services/gmail.service.ts`, `server/src/services/crypto.service.ts`, `server/src/services/mail-builder.ts`
  - `server/src/routes/auth.ts`
- **Ponytail Rule:** AES-256-GCM via Node.js native `crypto` module. Zero extra crypto packages.
- **Verification:** Send test email to own inbox with attached PDF; verify receipt and correct sender name.

### Plan 5.2: Dashboard, History & Threaded Follow-ups
- **Tasks:**
  1. Dashboard analytics: All-time sent, Today's sent / custom daily cap, Success rate %, 14-day history chart via Recharts.
  2. History view: full list of sent/failed emails, search, status filter, and manual "Replied" toggle.
  3. Threaded Follow-up builder: Select past campaign, filter non-repliers after $N$ days, generate follow-up campaign using original `gmail_thread_id` and `Re: <subject>`.
- **Files touched:**
  - `server/src/routes/dashboard.ts`, `server/src/routes/history.ts`, `server/src/services/followup.service.ts`
  - `client/src/pages/Dashboard.tsx`, `client/src/pages/History.tsx`
- **Ponytail Rule:** Follow-ups reuse the standard campaign wizard and queue worker.
- **Verification:** Trigger follow-up; verify Gmail groups message inside the existing conversation thread.

### Plan 5.3: Windows Launcher & Final End-to-End Verification
- **Tasks:**
  1. Create `start-dakiya.bat`: checks Node.js, runs `npm run build` if missing, starts Express on port 4747, and automatically launches browser to `http://localhost:4747`.
  2. Create `dev.bat` for dual development server hot-reload.
  3. Run full checklist: upload Excel -> select -> preview -> schedule (with custom limit 70) -> send mock batch -> restart test -> follow-up test.
- **Files touched:**
  - `start-dakiya.bat`, `dev.bat`, `scripts/build-and-run.mjs`
  - `README.md`
- **Ponytail Rule:** Simple `.bat` script calling standard `start http://localhost:4747`.
- **Verification:** Double-click `start-dakiya.bat` on clean state; app opens in default browser with zero errors.

---

## Execution Ready (Tomorrow)

When ready tomorrow:
1. Open this repository.
2. Tell me: **"Start Phase 1"**.
3. We will execute **Plan 1.1** immediately.

