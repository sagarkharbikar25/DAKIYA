# Dakiya (डाकिया) ✉️

> **Privacy-First Cold Job Application Outreach Engine for Personal Gmail**  
> Styled in an Indian Postal theme with **Turmeric Yellow (`#FFBF0B`)** & **Warm Malt Dark (`#292411`)** typography.

---

## 🌟 Key Highlights

- **100% Local & Privacy-First:** Runs exclusively on `127.0.0.1:4747` via SQLite WAL mode (`data/dakiya.db`). No cloud databases, no external trackers, no telemetry.
- **Zero Native C++ Compilation:** Built entirely with Node.js native standard library `node:sqlite` (`DatabaseSync`), native `node:crypto`, and native `fetch`.
- **Human-Safe Queue Pacing:** Designed to protect your personal Gmail account reputation:
  - Default daily limit: **200 emails / day** (customizable with one click to **70 emails / day**).
  - Chunks into batches of **10 emails**.
  - Random **25–50s delays** between individual emails.
  - Random **3–5 minute breaks** between 10-email batches.
  - Strict IST window enforcement (**19:00–23:00 IST** default).
- **Crash & Reboot Resilience:** If your computer powers down while sending, interrupted emails are automatically transitioned on boot to `uncertain` and the queue pauses safely to eliminate double-sends.
- **Draft-Safe 5-Step Wizard:** Step Choose ➔ Step Select (A–Z sorted, duplicates/previously-mailed pre-unchecked with warnings) ➔ Step Preview (per-recipient carousel, red missing variable highlights, individual overrides, test send) ➔ Step Schedule ➔ Step Confirm & Queue.
- **Threaded Follow-ups:** Automatically targets non-repliers after 3, 5, or 7 days, prefixing `Re: <subject>` and reusing the original `gmail_thread_id` so replies stay grouped in Gmail.
- **Pluggable Mail Dispatch:** Works immediately in **Mock Mode** for safe testing without configuration. Connects seamlessly to your real personal Gmail via **Google OAuth 2.0** with AES-256-GCM encrypted tokens.

---

## 🚀 Quickstart (Windows)

### Option 1: One-Click Production Launcher
Double-click `start-dakiya.bat` in the root folder.
```bat
start-dakiya.bat
```
*It verifies Node.js, compiles any missing client/server bundles, boots the local server on `127.0.0.1:4747`, and automatically opens your default browser.*

### Option 2: Development Mode (Hot Reload)
Double-click `dev.bat` or run:
```bat
dev.bat
```
*Starts Vite on `http://localhost:5173` and Express on `http://127.0.0.1:4747` with hot-module reloading.*

---

## 🛠️ Configuration & Google OAuth 2.0

### Mock Mode (Default)
When first started or while developing, Dakiya operates in **Mock Mode**:
- Mails are simulated with realistic delays, logs, and progress meters.
- No real emails are sent until you configure your Google OAuth credentials.

### Connecting Your Real Gmail Account
1. Go to **Google Cloud Console** (https://console.cloud.google.com).
2. Create a project and enable the **Gmail API**.
3. Create an **OAuth 2.0 Client ID** (Application type: *Web application*).
4. Add Authorized redirect URI:
   ```text
   http://127.0.0.1:4747/api/auth/google/callback
   ```
5. Open Dakiya ➔ **Settings**.
6. Paste your **Client ID** and **Client Secret**, click **Save Credentials**, and then click **Connect with Google**.
7. Grant the `gmail.send` permission. Dakiya stores your refresh token locally in SQLite encrypted with **AES-256-GCM** using a machine-local key in `data/.secret`.

---

## 📁 Project Structure

```text
dakiya/
├── client/                     # React 19 + Tailwind CSS + Lucide Icons SPA
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx   # All-time metrics, daily quota, 14-day chart
│   │   │   ├── Campaigns.tsx   # Campaign listing & Threaded follow-up modal
│   │   │   ├── Queue.tsx       # Live 3s polling queue engine monitor & controls
│   │   │   ├── History.tsx     # Delivery log, search, and "Mark Replied" toggle
│   │   │   ├── DataLists.tsx   # Contact list upload & A-Z preview
│   │   │   ├── Resumes.tsx     # Role-tagged PDF resumes & send-as renaming
│   │   │   ├── Templates.tsx   # Template editor with {{var|fallback}}
│   │   │   ├── Subjects.tsx    # Subject lines with live variable chips
│   │   │   ├── Settings.tsx    # Daily quota (200/70), IST window, Google OAuth
│   │   │   └── campaign/       # 5-step draft-safe campaign wizard
├── server/                     # Node.js + Express + node:sqlite backend
│   ├── src/
│   │   ├── db/                 # SQLite schema & native connection
│   │   ├── middleware/         # Random in-memory session token security
│   │   ├── queue/              # Worker loop, pacing, IST window & crash recovery
│   │   ├── routes/             # REST endpoints (campaigns, queue, auth, history)
│   │   ├── services/           # Gmail API, MailBuilder (MIME), Crypto AES-256-GCM
│   │   └── config.ts           # Storage paths (data/dakiya.db, data/.secret)
├── data/                       # Local storage (ignored by git)
│   ├── dakiya.db               # SQLite database in WAL mode
│   ├── .secret                 # 32-byte AES-256-GCM master encryption key
│   ├── resumes/                # Uploaded PDF resumes
│   └── uploads/                # Temporary file uploads
├── start-dakiya.bat            # One-click Windows production launcher
├── dev.bat                     # Concurrent dev runner
└── package.json                # Workspaces root monorepo
```

---

## 🛡️ Security Architecture

1. **Localhost Binding:** Express listens strictly on `127.0.0.1:4747` — never `0.0.0.0`.
2. **Session Guard Middleware:** On every server boot, a cryptographically random 32-byte session token is generated in-memory. The browser handshake obtains it on boot, and all subsequent API requests enforce `x-session-token` to block cross-site request attacks.
3. **Encrypted Token Vault:** OAuth refresh tokens are encrypted at rest with AES-256-GCM (12-byte IV + 16-byte authentication tag).

---

## 📜 License
MIT License. Crafted with care for job seekers everywhere.

