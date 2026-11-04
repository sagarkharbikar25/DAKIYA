# Dakiya — Personal Job & Internship Mail Sender

> **Dakiya** (डाकिया) means "postman" in Hindi. A local app that sends your job and internship application mails from your own Gmail, in a safe queue, with the right template, subject and resume for each role.

---

## 1. What we are building (short)

1. You upload an **Excel (.xlsx) or CSV** file with people to mail (name, email, company, ...).
2. The app **cleans and sorts** the data A–Z by name.
3. You pick one **template + subject + resume + data list**.
4. You **select people** with checkboxes.
5. You see a **preview** of the final mail for each person and can edit it.
6. You choose **when to send** (for example 7 PM – 11 PM).
7. The app sends from **your Gmail** in a **slow, safe queue** (10 at a time, with waiting time), max **200 per day**.
8. A **dashboard** shows sent, failed, success rate, today's count, and replies.

Runs on your laptop. Start it with a `.bat` file. No cloud, no deployment.

### Decisions already made (from our chat)

| Topic | Decision |
|---|---|
| Data input | Excel and CSV only. No PDF input. |
| Mail account | One Gmail account only. |
| Daily limit | Fully customizable in Settings and Campaign Schedule. Default: 200 (user normal: ~70). |
| Sending style | Chunks of 10 with wait time in between. |
| Sending hours | Selectable window. Default 7 PM – 11 PM (your laptop time). |
| Data order | Auto sort A–Z by name after upload. |
| Open tracking | **Dropped.** Our job is to send. |
| Extra features added | No-duplicate warning, follow-up mail, safe sending hours, draft saving. |
| Stack | React + Node.js + SQLite (TypeScript). |
| Hosting | None. Local only. |

---

## 2. Feature list

### MUST (version 1)

| # | Feature | Notes |
|---|---|---|
| F1 | Excel / CSV upload | `.xlsx`, `.csv`, max 5 MB. First row = headers. |
| F2 | Column mapping | Auto-detect email and name columns. You can change them. |
| F3 | Data cleaning | Trim spaces, lowercase emails, remove duplicates, mark invalid emails, mark typos (like `gmial.com`). Show a report of what changed. |
| F4 | Auto sort A–Z | Sort by name (case-insensitive) right after upload. Click any column to sort differently. |
| F5 | Template page | Create, edit, duplicate, delete many mail templates. Variables like `{{name}}`. |
| F6 | Subject page | Separate page for many subject lines. Same variables. |
| F7 | Resume page | Upload many PDF resumes. Each has a **role label** (Backend, Frontend, AI...) and a **"send as" file name**. |
| F8 | New campaign (choose step) | One screen: pick data list + template + subject + resume. |
| F9 | Select people | Table with checkboxes, search, filters, select all / none, remove rows. |
| F10 | Preview page | See the final mail for every selected person. Edit one person or everyone. Warnings for missing values. |
| F11 | Test mail | Send the previewed mail to yourself. |
| F12 | Gmail connect | Google login (OAuth). Send through your Gmail. |
| F13 | Resume attach | Attach the chosen resume to every mail in the campaign. |
| F14 | Safe queue | 10 at a time, random wait between mails, longer break between groups. |
| F15 | Sending window | Choose start time and daily window (7–11 PM). Queue pauses outside the window and continues next day. |
| F16 | Daily limit | Configurable daily cap (default 200, editable in Settings and per campaign schedule, e.g. 70). Never sends more than the cap; rest waits for tomorrow. |
| F17 | Pause / Resume / Cancel / Retry failed | Queue survives app close or laptop restart. |
| F18 | Do-not-send-twice | Warn if the email was already mailed in an old campaign. Unchecked by default. |
| F19 | Follow-up mail | Pick people from an old campaign who did not reply after N days. Send in the same Gmail thread. |
| F20 | Draft saving | Campaign wizard auto-saves every step. |
| F21 | Dashboard | Sent, failed, success rate, today's count, replies, active campaign progress, last 14 days chart. |
| F22 | History | Every mail: who, when, status, error reason. Mark "replied". |
| F23 | `.bat` launcher | Double-click to start. Opens browser automatically. |

### SHOULD (add if time allows)

| # | Feature | Notes |
|---|---|---|
| S1 | Warm-up ramp | Daily cap grows slowly: 30 → 50 → 100 → 200 over 1–2 weeks. See section 18. |
| S2 | Subject rotation | Pick 2–3 subjects and rotate them, so every mail does not look identical. |
| S3 | Sender profile | Your name, phone, GitHub, LinkedIn, portfolio saved once. Use as `{{my_name}}`, `{{my_github}}`. |
| S4 | Database backup button | One click copies the data file to a folder you choose. |
| S5 | Email domain check (MX) | Check that the company domain can receive mail. Catches many wrong ids before sending. |

### LATER (phase 2)

| # | Feature |
|---|---|
| L1 | Windows `.exe` installer (Electron). See section 16. |
| L2 | Auto-detect **bounced** mails and **replies** by reading Gmail (needs extra Google permission). |
| L3 | Light theme. |

---

## 3. User flow

```
Dashboard
   │
   ├─ Templates page ──┐
   ├─ Subjects page ───┤  (set up once, reuse many times)
   ├─ Resumes page ────┘
   │
   └─ New Campaign (wizard, auto-saved as draft)
        Step 1  Choose     → data list (or upload new), template, subject, resume
        Step 2  Select     → checkbox table, A–Z, warnings
        Step 3  Preview    → check / edit each mail, send test to me
        Step 4  Schedule   → start now or later, window 7–11 PM, see estimate
        Step 5  Confirm    → "Add to queue"
        ↓
   Queue page (live): progress, next batch countdown, pause / resume / cancel
        ↓
   History + Dashboard update
        ↓ (after 5–7 days)
   Follow-up campaign from the old campaign
```

---

## 4. Pages and screens

| Page | What is on it |
|---|---|
| **Dashboard** | Cards: Sent (all time), Today `x / 200`, Failed, Success rate, Replies. Active campaign progress bar with time left. Chart: mails per day (14 days). Recent campaigns list. Banners: "Reconnect Gmail", "Queue paused". |
| **Templates** | List + editor. Left: text box. Right: live preview with sample data. Variable chips you can click to insert. Tag: `application` or `follow_up`. |
| **Subjects** | List + editor. Live preview. Tag: `application` or `follow_up`. |
| **Resumes** | Upload PDF, role label, "send as" file name, size, used-in count. Preview PDF in browser. |
| **Data Lists** | Uploaded files, rows, valid / invalid count. Open a list to see the table. |
| **New Campaign** | The 5-step wizard from section 3. |
| **Queue** | Live status. Running campaign, current batch (e.g. 4/10), next mail time, pause / resume / cancel. Other campaigns waiting in line. |
| **History** | All mails with filters (campaign, status, date). Search by email. "Replied" toggle. Retry failed. |
| **Settings** | Connect / disconnect Gmail. Daily cap, batch size, delay ranges, sending window. Sender profile. Backup. |

### Select people table (Step 2)

- Columns: checkbox, #, name, email, company, role + badges (`Invalid`, `Duplicate`, `Already mailed 12 Oct`).
- Default order: name A–Z.
- Top bar: search, filter (All / Valid / Warnings), **Select all filtered**, **Deselect all**, counter `Selected 87 / 120`.
- Invalid and already-mailed rows are **unchecked by default**.

### Preview (Step 3)

- Left: list of selected people (with a warning dot if something is wrong). Arrows: previous / next. Button: **Jump to next warning**.
- Right: the real mail: To, Subject, body, attachment chip (`Sagar_Kharbikar_Backend_Resume.pdf`).
- Two edit modes:
  - **Edit this mail only** → saves a note on that person (`subject_override`, `body_override`).
  - **Edit for everyone** → changes the campaign copy of the template (not the saved template).
- Missing variable (like `{{company}}` empty) shows **red highlight**. You must fix it or give a fallback.
- Button: **Send test to me**.

---

## 5. Tech stack and why

| Layer | Choice | Why |
|---|---|---|
| Language | TypeScript (frontend + backend) | One language, fewer bugs, you already know it. |
| Frontend | React + Vite + Tailwind CSS | Fast to build, easy to style with our colors. |
| UI state / data | TanStack Query + React Router | Simple server data handling and pages. |
| Charts | Recharts | Easy dashboard charts. |
| Backend | Node.js + Express | You know it. Good Gmail library support. |
| Database | SQLite (`better-sqlite3`) | One file, no install, fast, perfect for local app. Saves the queue safely. |
| Excel / CSV | `exceljs` (xlsx) + `papaparse` (csv) | Reliable parsing. |
| File upload | `multer` | Standard. |
| Gmail | `googleapis` (Gmail API) | Official. Send with OAuth. |
| Mail builder | `nodemailer` MailComposer | Builds the raw mail with attachment and correct encoding. Gmail API sends it. |
| Validation | `zod` | Validate every API input. |
| Sanitizing | `DOMPurify` | Safe preview rendering. |
| Logging | `pino` | Clean logs with secrets removed. |

**Why not Python?** Python/FastAPI would also work, but it adds a second language for no real gain. This app is mostly forms, a table, a queue and Gmail API. Node handles all of it well.

**Why Gmail API and not SMTP + App Password?** OAuth gives safer access (no password stored), clean thread IDs for follow-ups, and proper error codes. App Password is kept as a **fallback** if OAuth gives trouble (see section 11).

---

## 6. Architecture

```
┌──────────────────────────── Your laptop ───────────────────────────┐
│                                                                    │
│  Browser (React UI)  ──HTTP──▶  Node + Express  (127.0.0.1:4747)   │
│                                    │                               │
│                                    ├─ API routes (zod validated)   │
│                                    ├─ Services (excel, render,     │
│                                    │    campaigns, gmail)          │
│                                    ├─ Queue Worker (loop, 1 sec)   │
│                                    └─ SQLite  data/dakiya.db       │
│                                                                    │
│  data/resumes/*.pdf   data/uploads/*.xlsx   data/.secret           │
└────────────────────────────────────┬───────────────────────────────┘
                                     │ HTTPS
                                     ▼
                               Gmail API (send)
```

- One process only. Express also serves the built React files. So `.bat` starts one thing.
- The **Queue Worker** lives inside the same Node process. All its state is in SQLite, so a restart is safe.

---

## 7. Database design (SQLite)

Run these on first start: `PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;`
All times stored as **UTC ISO text**. Day limits use the **Asia/Kolkata** date.

```sql
-- App settings (key/value)
CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
-- keys: daily_cap, batch_size, delay_min_s, delay_max_s, break_min_s, break_max_s,
--       window_start, window_end, timezone, sender_name, sender_phone,
--       sender_github, sender_linkedin, sender_portfolio, ramp_enabled, ramp_start_date

-- Exactly one Gmail account
CREATE TABLE gmail_account (
  id                INTEGER PRIMARY KEY CHECK (id = 1),
  email             TEXT NOT NULL,
  display_name      TEXT,
  refresh_token_enc BLOB NOT NULL,           -- AES-256-GCM encrypted
  status            TEXT NOT NULL DEFAULT 'ok' CHECK (status IN ('ok','needs_reconnect')),
  connected_at      TEXT NOT NULL
);

CREATE TABLE templates (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  kind       TEXT NOT NULL DEFAULT 'application' CHECK (kind IN ('application','follow_up')),
  body       TEXT NOT NULL,
  archived   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE subjects (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  text       TEXT NOT NULL,
  kind       TEXT NOT NULL DEFAULT 'application' CHECK (kind IN ('application','follow_up')),
  archived   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE resumes (
  id            INTEGER PRIMARY KEY,
  role_label    TEXT NOT NULL,               -- "Backend", "AI", ...
  original_name TEXT NOT NULL,
  stored_path   TEXT NOT NULL,               -- data/resumes/<uuid>.pdf
  send_as_name  TEXT NOT NULL,               -- file name the recruiter sees
  size_bytes    INTEGER NOT NULL,
  sha256        TEXT NOT NULL,
  archived      INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL
);

CREATE TABLE data_lists (
  id              INTEGER PRIMARY KEY,
  name            TEXT NOT NULL,
  source_filename TEXT NOT NULL,
  columns_json    TEXT NOT NULL,             -- ["Name","Email","Company",...]
  column_map_json TEXT NOT NULL,             -- {"email":"Email","name":"Name"}
  total_rows      INTEGER NOT NULL,
  valid_rows      INTEGER NOT NULL,
  created_at      TEXT NOT NULL
);

CREATE TABLE contacts (
  id              INTEGER PRIMARY KEY,
  list_id         INTEGER NOT NULL REFERENCES data_lists(id) ON DELETE CASCADE,
  row_no          INTEGER NOT NULL,          -- original row in Excel
  sort_name       TEXT NOT NULL,             -- lowercase name for A–Z sort
  name            TEXT,
  email           TEXT,
  email_norm      TEXT,                      -- trimmed + lowercase
  data_json       TEXT NOT NULL,             -- all columns as JSON
  validity        TEXT NOT NULL CHECK (validity IN ('valid','invalid','suspect')),
  validity_reason TEXT
);
CREATE INDEX ix_contacts_list_sort ON contacts(list_id, sort_name);

CREATE TABLE campaigns (
  id                 INTEGER PRIMARY KEY,
  name               TEXT NOT NULL,
  kind               TEXT NOT NULL DEFAULT 'application' CHECK (kind IN ('application','follow_up')),
  parent_campaign_id INTEGER REFERENCES campaigns(id),  -- for follow-ups
  status             TEXT NOT NULL CHECK (status IN
                       ('draft','scheduled','running','paused','completed','cancelled')),
  wizard_step        INTEGER NOT NULL DEFAULT 1,        -- draft saving
  list_id            INTEGER REFERENCES data_lists(id),
  template_snapshot  TEXT,                              -- copy at confirm time
  subject_snapshot   TEXT,
  resume_id          INTEGER REFERENCES resumes(id),
  window_start       TEXT,                              -- "19:00"
  window_end         TEXT,                              -- "23:00"
  start_at           TEXT,
  created_at         TEXT NOT NULL,
  started_at         TEXT,
  finished_at        TEXT
);

-- One row per person per campaign = the queue itself
CREATE TABLE recipients (
  id               INTEGER PRIMARY KEY,
  campaign_id      INTEGER NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  contact_id       INTEGER REFERENCES contacts(id),
  email_norm       TEXT NOT NULL,
  name             TEXT,
  position         INTEGER NOT NULL,                    -- send order (A–Z)
  status           TEXT NOT NULL DEFAULT 'pending' CHECK (status IN
                     ('pending','sending','sent','failed','skipped','uncertain')),
  attempts         INTEGER NOT NULL DEFAULT 0,
  subject_override TEXT,
  body_override    TEXT,
  last_error       TEXT,
  gmail_message_id TEXT,
  gmail_thread_id  TEXT,
  sent_at          TEXT,
  replied          INTEGER NOT NULL DEFAULT 0,
  replied_at       TEXT
);
CREATE UNIQUE INDEX ux_recipient_per_campaign ON recipients(campaign_id, email_norm);
CREATE INDEX ix_recipients_queue ON recipients(campaign_id, status, position);
CREATE INDEX ix_recipients_email ON recipients(email_norm, status);
CREATE INDEX ix_recipients_sent_at ON recipients(sent_at);

CREATE TABLE send_events (
  id           INTEGER PRIMARY KEY,
  recipient_id INTEGER NOT NULL REFERENCES recipients(id) ON DELETE CASCADE,
  at           TEXT NOT NULL,
  event        TEXT NOT NULL CHECK (event IN ('attempt','sent','failed','retry','skipped')),
  detail       TEXT
);

-- Single row. Keeps the queue timing safe across restarts.
CREATE TABLE queue_state (
  id            INTEGER PRIMARY KEY CHECK (id = 1),
  status        TEXT NOT NULL DEFAULT 'idle' CHECK (status IN ('idle','running','paused')),
  next_send_at  TEXT,
  batch_sent    INTEGER NOT NULL DEFAULT 0,
  paused_reason TEXT
);
```

**Design notes**

- **Snapshots:** when you confirm a campaign, the template and subject text are copied into the campaign. If you edit the saved template later, old campaigns stay the same.
- **Today's count** = count of `recipients` with `sent_at` on today's IST date. No separate counter to get out of sync.
- **"Already mailed" check** = look for the same `email_norm` with `status = 'sent'` in any campaign.

---

## 8. Excel and CSV handling

**On upload**

1. Check file type by **content (magic bytes)**, not only the name. Max 5 MB, max 5,000 rows.
2. Read the first sheet. Row 1 = headers.
3. Auto-detect **email column**: header contains `email` / `mail`, or most values look like emails.
4. Auto-detect **name column**: header contains `name`. Show a dropdown to fix both.
5. For every row:
   - trim spaces, lowercase the email;
   - check email format;
   - flag common typos (`gmial.com`, `gamil.com`, `.con`) as `suspect` with a suggestion;
   - cell with two emails (`a@x.com; b@x.com`) → mark `suspect`, you fix it;
   - same email twice in the file → keep the first, mark the rest as duplicate;
   - empty rows are dropped.
6. Make column names safe for variables: `Company Name` → `company_name`.
7. Add `first_name` automatically (first word of name, Title Case).
8. **Sort A–Z by name** (case-insensitive). Rows with no name go to the end.
9. Show a **cleaning report**: "120 rows read · 112 valid · 4 duplicates removed · 3 invalid · 1 suspect".

**Optional (S5):** MX lookup on each unique domain. If the domain has no mail server, mark `invalid`.

---

## 9. Template and subject rules

- Templates are **plain text** with blank lines between paragraphs. The app builds a clean HTML version and a text version. This looks like a normal personal mail, not a newsletter. (A rich-text editor can come later.)
- Variables: `{{name}}`, `{{first_name}}`, `{{company}}`, any Excel column, and sender profile values `{{my_name}}`, `{{my_phone}}`, `{{my_github}}`, `{{my_linkedin}}`, `{{my_portfolio}}`.
- **Fallback value:** `{{company|your company}}` uses "your company" if the cell is empty.
- A variable with **no value and no fallback** is an error. The Preview page shows it in red. That person is blocked until you fix it.
- Links are auto-linked. Everything is HTML-escaped when rendering.
- Subject: same variables. Example: `Application for {{role|Software Developer}} – Sagar Kharbikar`.

**Example template**

```text
Hello {{first_name|Sir/Madam}},

I am Sagar, a B.Tech CSE student from Nagpur. I saw that {{company}} is hiring for {{role}} and I would like to apply.

I work with Node.js, React and SQL. My GitHub is {{my_github}} and my portfolio is {{my_portfolio}}. My resume is attached.

Thank you for your time.

Regards,
{{my_name}}
{{my_phone}}
```

---

## 10. Queue and sending engine (the most important part)

### 10.1 Defaults (all editable in Settings)

| Setting | Default |
|---|---|
| Daily cap | 200 |
| Batch size | 10 |
| Wait between mails | random 25–50 seconds |
| Break between batches | random 3–5 minutes |
| Sending window | 19:00 – 23:00 (Asia/Kolkata) |
| Retries | 2 (only for temporary errors) |

**Time estimate:** 10 mails × ~37 s ≈ 6 min, plus ~4 min break ≈ 10 min per batch. 200 mails = 20 batches ≈ **3 h 25 min**. That fits inside your 4-hour window. The Schedule step shows this estimate before you confirm.

### 10.2 States

```
Recipient:  pending ──▶ sending ──▶ sent
                          │
                          ├──▶ failed        (permanent error, or retries finished)
                          ├──▶ pending       (temporary error → retry later)
                          └──▶ uncertain     (app stopped while sending — you decide)
            pending ──▶ skipped              (you removed it or cancelled)

Campaign:   draft ──▶ scheduled ──▶ running ⇄ paused ──▶ completed
                                       └──▶ cancelled
```

### 10.3 Worker loop (runs every 1 second)

```
tick():
  if queue_state.status != 'running'           → return
  if now < queue_state.next_send_at            → return
  if now is outside the campaign window        → set next_send_at = next window start; return
  if sent_today >= daily_cap                   → set next_send_at = tomorrow window start; return
  mail = next recipient (status 'pending', lowest position) of the running campaign
  if none                                      → mark campaign 'completed'; start next campaign in line
  mark mail 'sending'; log 'attempt'
  result = gmail.send(render(mail))
  on success → status 'sent'; save message id + thread id; log 'sent'
  on error   → classify (10.4)
  queue_state.batch_sent += 1
  if batch_sent == batch_size → next_send_at = now + random(break); batch_sent = 0
  else                        → next_send_at = now + random(delay)
```

- `next_send_at` is **saved in SQLite**, so closing the app or restarting the laptop does not break the timing.
- Only **one campaign sends at a time**. Others wait in line (first in, first out).
- Every state change is one **SQL transaction**.

### 10.4 Error handling

| Error from Gmail | What the app does |
|---|---|
| 401 / `invalid_grant` | Pause the whole queue. Show **"Reconnect Gmail"** banner. Nothing is lost. |
| 429 or rate limit / daily limit | Pause queue. Resume next window (or after 30 min for short limits). Show banner. |
| 5xx or network down | Retry after 1 min, then 5 min. After 2 retries → `failed`. |
| 400 invalid address | `failed` at once. No retry. Reason saved. |
| Attachment missing on disk | Pause queue. Show clear message. |

### 10.5 Crash safety (important)

If the app stops **while a mail is in `sending`**, we cannot know if Gmail accepted it. On next start those rows become **`uncertain`** and the queue pauses with a message: *"2 mails need your decision."* You check your Gmail **Sent** folder, then choose **Mark as sent** or **Retry**. This avoids sending the same mail twice.

### 10.6 Laptop sleep

If Windows sleeps, Node stops. When the laptop wakes up, the loop continues from the saved `next_send_at`. For a long sending window, keep the laptop **plugged in** and set Sleep to **Never** while a campaign runs. The Queue page shows a small reminder when a campaign is running.

---

## 11. Gmail integration

### 11.1 One-time Google setup (about 15 minutes)

1. Open Google Cloud Console → create a project named `Dakiya`.
2. Enable **Gmail API**.
3. OAuth consent screen → user type **External** → add your Gmail as a **test user**.
4. Create **OAuth client ID** → type **Web application** → redirect URI:
   `http://localhost:4747/api/auth/google/callback`
5. Put **Client ID** and **Client Secret** in `server/.env` (or enter them in Settings).
6. In the app: **Settings → Connect Gmail**.

### 11.2 Scope (permission)

- `https://www.googleapis.com/auth/gmail.send` — send only. The app **cannot read** your inbox.
- Plus `openid email` to show which account is connected.

### 11.3 Known problem: token expires in 7 days

For an **External** app in **Testing** status, Google can expire the refresh token after **7 days**. Then sending stops and you must reconnect.

**Fix:** after setup, change the consent screen status to **"In production"**. For personal use you will see a "Google hasn't verified this app" screen once. Click **Advanced → Continue**. Rules change over time, so check Google's current text at setup time.
**Backup plan:** if OAuth causes trouble, use **Gmail App Password + SMTP (nodemailer)**. The queue code stays the same, only the "send" function changes. Build the send function behind an interface so both work.

### 11.4 How a mail is sent

1. Render subject + body for the person (use overrides if you edited).
2. Build the mail with MailComposer: `From: Sagar Kharbikar <you@gmail.com>`, `To`, `Subject`, text + HTML, resume PDF attachment (file name = `send_as_name`).
3. Base64url encode → `gmail.users.messages.send`.
4. Save `id` and `threadId` from the response.

### 11.5 Follow-up in the same thread

- Follow-up uses the saved `gmail_thread_id` and a subject like `Re: <original subject>`.
- **Test this early.** Gmail threads by thread ID and matching subject. If it does not thread properly, we add the `In-Reply-To` / `References` headers.

---

## 12. API (backend routes)

All routes start with `/api`. All inputs validated with `zod`.

| Area | Routes |
|---|---|
| Auth / Gmail | `GET /auth/google/start` · `GET /auth/google/callback` · `GET /gmail/status` · `POST /gmail/disconnect` |
| Settings | `GET /settings` · `PUT /settings` |
| Templates | `GET /templates` · `POST /templates` · `PUT /templates/:id` · `POST /templates/:id/duplicate` · `DELETE /templates/:id` |
| Subjects | same shape as templates under `/subjects` |
| Resumes | `GET /resumes` · `POST /resumes` (multipart) · `PUT /resumes/:id` · `DELETE /resumes/:id` · `GET /resumes/:id/file` |
| Data lists | `POST /lists/upload` · `GET /lists` · `GET /lists/:id` · `PUT /lists/:id/column-map` · `DELETE /lists/:id` |
| Campaigns | `POST /campaigns` (new draft) · `GET /campaigns` · `GET /campaigns/:id` · `PUT /campaigns/:id` (autosave) · `POST /campaigns/:id/recipients` (set selection) |
| Preview | `GET /campaigns/:id/preview/:recipientId` · `PUT /campaigns/:id/recipients/:rid/override` · `POST /campaigns/:id/test-send` |
| Run | `POST /campaigns/:id/confirm` · `POST /campaigns/:id/pause` · `POST /campaigns/:id/resume` · `POST /campaigns/:id/cancel` · `POST /campaigns/:id/retry-failed` |
| Follow-up | `GET /campaigns/:id/followup-candidates?days=5` · `POST /campaigns/:id/followup` |
| Queue | `GET /queue` (status, next send time, batch count) |
| History | `GET /history?campaign=&status=&q=&page=` · `PATCH /recipients/:id` (replied toggle, resolve uncertain) |
| Dashboard | `GET /dashboard/summary` · `GET /dashboard/daily?days=14` |

The Queue and Dashboard pages poll `GET /queue` every 3–5 seconds. Server-Sent Events can replace this later.

---

## 13. Folder structure

```
dakiya/
├─ start-dakiya.bat
├─ README.md
├─ plan.md
├─ package.json                  # npm workspaces: client + server
├─ .gitignore                    # data/, .env, node_modules, dist
│
├─ client/
│  ├─ index.html
│  ├─ vite.config.ts
│  ├─ tailwind.config.ts
│  ├─ public/fonts/              # Badoga (if you have the file) + fallback fonts
│  └─ src/
│     ├─ main.tsx
│     ├─ App.tsx
│     ├─ styles/theme.css        # color tokens
│     ├─ api/                    # fetch wrapper + TanStack Query hooks
│     ├─ components/             # Button, Card, Table, Badge, Modal, Toast, Stepper...
│     ├─ pages/
│     │  ├─ Dashboard.tsx
│     │  ├─ Templates.tsx
│     │  ├─ Subjects.tsx
│     │  ├─ Resumes.tsx
│     │  ├─ DataLists.tsx
│     │  ├─ campaign/            # Wizard, StepChoose, StepSelect, StepPreview,
│     │  │                       # StepSchedule, StepConfirm
│     │  ├─ Queue.tsx
│     │  ├─ History.tsx
│     │  └─ Settings.tsx
│     └─ lib/                    # formatters, variable helper
│
├─ server/
│  ├─ package.json
│  ├─ tsconfig.json
│  ├─ .env.example
│  └─ src/
│     ├─ index.ts                # start server, run migrations, start worker
│     ├─ config.ts
│     ├─ db/
│     │  ├─ connection.ts
│     │  ├─ migrations/001_init.sql
│     │  └─ queries/             # small typed query helpers
│     ├─ routes/                 # auth, settings, templates, subjects, resumes,
│     │                          # lists, campaigns, queue, history, dashboard
│     ├─ services/
│     │  ├─ excel.service.ts     # parse, clean, sort
│     │  ├─ validate-email.ts    # format, typo, MX check
│     │  ├─ render.service.ts    # variables, fallbacks, text + html
│     │  ├─ mail-builder.ts      # MailComposer
│     │  ├─ gmail.service.ts     # OAuth + send (behind a Sender interface)
│     │  ├─ smtp.service.ts      # fallback sender
│     │  ├─ campaign.service.ts
│     │  ├─ followup.service.ts
│     │  └─ crypto.service.ts    # encrypt refresh token
│     ├─ queue/
│     │  ├─ worker.ts            # tick loop
│     │  ├─ window.ts            # sending-window + daily-cap maths (IST)
│     │  └─ errors.ts            # classify Gmail errors
│     ├─ middleware/             # local-only guard, error handler, upload checks
│     └─ utils/
│
├─ data/                         # created on first run (git-ignored)
│  ├─ dakiya.db
│  ├─ resumes/
│  ├─ uploads/
│  └─ .secret                    # encryption key, generated on first run
│
└─ scripts/
   └─ build-and-run.mjs
```

---

## 14. UI design system

### 14.1 Name and idea

**Dakiya** — warm, dark, calm. Yellow accent like a postal sign. Easy on the eyes for night work (7–11 PM).

### 14.2 Colors

Main pair is **Turmeric + Malt**. The other two combos from your images are used for status colors, so every combo has a job.

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#1C190C` | Page background (a darker shade of Malt) |
| `--surface` | `#292411` | Cards, sidebar, tables (**Malt**) |
| `--surface-2` | `#342E16` | Hover, inputs, raised parts |
| `--border` | `rgba(255,191,11,0.16)` | Lines and card borders |
| `--accent` | `#FFBF0B` | Main buttons, active menu, progress (**Turmeric**) |
| `--accent-ink` | `#292411` | Text on yellow buttons |
| `--text` | `#F7F7FF` | Main text (**Ghost**) |
| `--text-muted` | `#B8B29A` | Secondary text |
| `--danger` | `#FB3640` | Failed, delete, errors (**Imperial**) |
| `--success` | `#4ADE80` | Sent, connected |
| `--info` | `#C9C2FF` on `#27187E` | "Replied" and info badges (**Persian** background, light text) |
| `--warning` | `#FF9F43` | Warnings, "already mailed" (a different orange, so it does not look like the accent) |
| `--night` | `#000F08` | Deep shadows, modal backdrop (**Night**) |

**Rules**

- Yellow = action and focus. Red = only problems. Green = only success. Never use yellow for errors.
- Check text contrast (WCAG AA): `#F7F7FF` on `#292411` is fine. Yellow text on dark is fine. Never put yellow text on a light background.

### 14.3 Fonts

- **Logo and page titles:** Fraunces (from Google Fonts / locally bundled in `client/public/fonts/`). Elegant serif display font for headings and numbers.
- **Body, tables, forms:** Inter. Clean and readable.
- **Numbers and email addresses:** JetBrains Mono (monospace with tabular numbers).

### 14.4 Layout and components

- Left sidebar: logo, Dashboard, Campaigns, Templates, Subjects, Resumes, Data Lists, Queue, History, Settings. Active item has a yellow left bar.
- Cards with `12px` radius, 1px border. No heavy shadows.
- Status badges: `Pending` (grey), `Sending` (yellow, pulsing), `Sent` (green), `Failed` (red), `Replied` (Persian), `Uncertain` (orange).
- Wizard has a top stepper: Choose → Select → Preview → Schedule → Confirm.
- Empty states with one clear action (for example "Upload your first Excel").
- Toasts for success and errors. Confirm dialog for delete and cancel.

---

## 15. Running locally

### 15.1 `start-dakiya.bat` (what it does)

1. Check Node.js is installed. If not, show a message with the download link and stop.
2. First run only: `npm install`.
3. If the `client/dist` folder is missing or old: `npm run build`.
4. Copy `server/.env.example` to `server/.env` if it does not exist, and tell you to fill the Google keys.
5. Start the server: `node server/dist/index.js` (port `4747`, address `127.0.0.1`).
6. Open `http://localhost:4747` in your browser.
7. Keep the window open. Closing it stops the queue.

A second file `dev.bat` starts Vite + the server with hot reload, for development.

### 15.2 Data location

Everything you create lives in `data/`. **Do not delete it.** Use the Backup button (S4) or copy the folder.

---

## 16. Windows `.exe` (phase 2) — your question

> "Can we convert this into a local Windows apk without deploying anywhere?"

- **APK is for Android.** For Windows the file is an **`.exe`** installer. Yes, this is possible, and it needs **no deployment**.
- **Best way: Electron + electron-builder.** The same React UI and the same Node server go inside one desktop app. You get `Dakiya-Setup.exe`. Double-click → install → desktop icon.
- What changes:
  - The Node server starts inside Electron. The window opens the app directly (no browser tab, no `.bat`).
  - Data moves from the project folder to `%APPDATA%\Dakiya`, so app updates never touch your data.
  - `better-sqlite3` must be rebuilt for Electron (`electron-rebuild`). This is the one part that can be annoying.
  - Google login opens in your normal browser and comes back to `localhost`. Same as now.
  - Electron can keep Windows awake while a campaign runs (`powerSaveBlocker`) and store the token with Windows' own protection (`safeStorage`). Both are nice upgrades.
- Cost: the installer is about 100–150 MB. Windows may show "unknown publisher" because the file is not code-signed. That is fine for your own use.
- **Why not now?** Build and test the `.bat` version first. The app logic is the same. The `.exe` is only packaging, about 1–2 days later.

**Not recommended:** Tauri (needs a Node sidecar anyway) and Python converters (wrong stack).

---

## 17. Security

This app holds access to your Gmail, so treat it carefully.

1. **Local only.** Server listens on `127.0.0.1`, never `0.0.0.0`.
2. **Protect against websites calling your localhost.** Any website open in your browser can try to call `localhost:4747`. So:
   - the server creates a random **session token** at start and puts it in the served page;
   - every API call must send it in a header;
   - check `Host` and `Origin` headers; no wildcard CORS.
3. **Token storage.** Refresh token is encrypted with AES-256-GCM. The key is in `data/.secret`. (This protects against casual reading, not against malware.)
4. **Minimum Gmail permission.** `gmail.send` only.
5. **Secrets:** `.env` and `data/` are in `.gitignore`. Never commit them. Never log tokens or full mail bodies.
6. **Uploads:** check file type by content, limit size, store with random names, never run or serve uploads as code.
7. **Safe rendering:** escape everything when building HTML; sanitize preview with DOMPurify.
8. **Input validation:** `zod` on every route. Parameterized SQL only (no string-built queries).

---

## 18. Risks and edge cases

| Risk / case | What we do |
|---|---|
| **Gmail marks you as spam or limits your account** | Slow queue, random delays, daily cap, sending hours. Plus advice below. |
| **New or low-activity Gmail sending 200 a day** | **Warm-up ramp (S1):** start 30/day, then 50, 100, 200 over 1–2 weeks. Strongly recommended for the first two weeks. |
| **Mails look identical** | Use `{{first_name}}`, `{{company}}`, `{{role}}`, and optionally a `custom_line` column from Excel. Rotate subjects (S2). Avoid many links and images. |
| **Gmail says "sent" but the address does not exist** | Gmail accepts the mail first and the bounce arrives later in your inbox. So v1 "Sent" means **accepted by Gmail**. Phase 2 (L2) can detect bounces. Catch wrong ids early with format, typo and MX checks. |
| **Success rate meaning** | Success rate = sent ÷ (sent + failed). Replies are counted separately. |
| **Reply tracking in v1** | Manual: you tick "Replied" in History. Follow-up list then skips them. |
| **Token expires after 7 days** | Move OAuth app to "In production" (section 11.3) or use the SMTP fallback. |
| **App crashes while sending** | `uncertain` state (section 10.5). |
| **Laptop sleeps or turns off** | Queue waits and continues. Window rule still applies. |
| **Window closes with mails left** | They wait for the next window. Campaign stays `running`. |
| **Two campaigns at once** | One at a time, others in line. Daily cap is shared. |
| **Names in ALL CAPS or lower case** | Option "Fix name case" when mapping columns. |
| **Hindi / special letters in names or subject** | UTF-8 and proper header encoding (handled by MailComposer). Test once. |
| **Merged cells, blank rows, hidden sheets in Excel** | Read the first visible sheet, skip blanks, show warnings. |
| **Resume file deleted from disk** | Check before confirm and before each send. Pause with a clear message. |
| **Time zone mistakes** | Store UTC, show and calculate day limits in `Asia/Kolkata`. |
| **Sending to wrong people** | Preview + selection + test mail + duplicate warning. |

---

## 19. Timeline (about 11 working days, ~4 hours per day)

**Build the risky parts first.** Gmail sending and the queue are the hardest. If they work early, the rest is normal CRUD and UI.

| Day | Work | Done when |
|---|---|---|
| 1 | Setup monorepo, Vite + Express, SQLite migrations, theme + layout shell, sidebar, `dev.bat` | App opens with empty pages in the Dakiya theme |
| 2 | **Spike:** Google OAuth, `gmail.send` with attachment, test mail to yourself, token encrypt | A real mail with PDF arrives in your inbox |
| 3 | Templates, Subjects pages + render service (variables, fallback, preview) | Create template, see live preview |
| 4 | Resumes page (upload, role label, send-as name, PDF view) + Settings page + sender profile | Resume library works |
| 5 | Excel upload, cleaning, column mapping, A–Z sort, Data Lists page | Upload Excel, see clean sorted table + report |
| 6 | Campaign wizard Step 1–2 (choose, select table, filters, duplicate warning), draft autosave | Select people, close browser, come back to draft |
| 7 | Step 3 Preview (per-person view, overrides, warnings, test send) | Preview and test mail work |
| 8–9 | **Queue engine:** worker, batches, delays, window, daily cap, pause/resume/cancel, retry, error handling, uncertain state, Step 4–5 schedule + confirm, Queue page | 20-mail campaign sends in batches inside the window |
| 10 | Dashboard, History, replied toggle, follow-up campaign (with threading test) | Numbers and chart match the database |
| 11 | `start-dakiya.bat`, README, security pass, edge case tests, backup button | Fresh-clone run works from `.bat` |

**After version 1 (phase 2):** Electron `.exe` (1–2 days), bounce + reply auto-detect (1–2 days), light theme.

---

## 20. Test checklist

**Data**
- [ ] Excel with 120 rows in random order → sorted A–Z by name
- [ ] Duplicate emails, empty rows, spaces, UPPERCASE emails → cleaned correctly
- [ ] `gmial.com` and a cell with two emails → flagged `suspect`
- [ ] Column mapping fix works

**Templates and preview**
- [ ] Missing variable → red warning and blocked
- [ ] Fallback `{{company|your company}}` works
- [ ] Edit one mail only vs edit for everyone behave differently
- [ ] Test mail arrives with correct subject, body and resume file name

**Queue**
- [ ] 25 mails → sends 10, break, 10, break, 5
- [ ] Window set to the past/future → nothing sends outside the window
- [ ] Daily cap set to 5 → stops at 5, continues next day
- [ ] Pause, resume, cancel work
- [ ] Close the app in the middle → restart → continues; interrupted mail is `uncertain`
- [ ] Disconnect internet → retries then fails cleanly
- [ ] Revoke Gmail access → "Reconnect Gmail" banner, queue paused, nothing lost

**History and follow-up**
- [ ] Same email in a new campaign → warning shown, unchecked by default
- [ ] Mark replied → excluded from follow-up list
- [ ] Follow-up arrives in the same Gmail thread

**Security**
- [ ] API call without session token is rejected
- [ ] Server not reachable from another device on the network
- [ ] `.env` and `data/` are not in git

---

## 21. Confirmed Decisions & Next Steps

1. **Heading Font:** Confirmed `Fraunces` from Google Fonts.
2. **Daily Send Limit:** Fully customizable in Settings and Campaign Schedule screen. Defaults to 200, user will typically set it to ~70.
3. **Google OAuth:** To be provided at the end of the plan / final integration. Backend uses a `MailSender` interface so development, queue testing, and UI work continue with mock / dev / SMTP mode without waiting.
4. **App Name:** Dakiya (डाकिया).
5. **Warm-up Ramp (S1):** Optional toggle in settings.

---

## 22. Definition of done (version 1)

- Double-click `start-dakiya.bat` → app opens.
- Upload Excel → clean, A–Z data.
- Pick template + subject + resume + list → select people → preview → schedule.
- 100 mails go out from your Gmail in groups of 10 inside your 7–11 PM window, never more than the daily cap.
- Close and reopen the app in the middle: nothing is lost, nothing is sent twice without your decision.
- Dashboard numbers match History.
- Follow-up for non-repliers works in the same thread.
