<p align="center">
  <img src="client/public/logo.png" alt="Dakiya Logo" width="160" />
</p>

<h1 align="center">Dakiya (डाकिया)</h1>

<p align="center">
  <strong>Privacy-First Cold Outreach & Job Application Engine for Personal Gmail</strong><br/>
  Standalone Windows Desktop App (<code>.exe</code>) &bull; Obsidian &amp; Turmeric Postal UI &bull; 100% Local SQLite Vault
</p>

<p align="center">
  <a href="https://github.com/sagarkharbikar25/DAKIYA/releases/latest">
    <img src="https://img.shields.io/badge/Download-Windows_.exe-FFBF0B?style=for-the-badge&logo=windows&logoColor=0F0E0B" alt="Download Windows EXE" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/Electron-45.2-181712?style=for-the-badge&logo=electron&logoColor=FFBF0B" alt="Electron" />
  <img src="https://img.shields.io/badge/React-19-181712?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Node.js-SQLite-181712?style=for-the-badge&logo=sqlite&logoColor=FFBF0B" alt="Node SQLite" />
</p>

---

## Download Windows Desktop App (`.exe`)

Run Dakiya immediately on Windows without installing Node.js or running a terminal server — the Express backend, SQLite vault, and queue worker are bundled directly inside the desktop app.

| Package | Type | Recommended For | Download |
| :--- | :--- | :--- | :--- |
| **`Dakiya-Portable-1.0.0.exe`** | Portable Executable | Instant launch, zero installation | [**Download Portable `.exe`**](https://github.com/sagarkharbikar25/DAKIYA/releases/download/v1.0.0/Dakiya-Portable-1.0.0.exe) |
| **`Dakiya-Setup-1.0.0.exe`** | Windows NSIS Installer | Start Menu & Desktop shortcuts | [**Download Setup Installer `.exe`**](https://github.com/sagarkharbikar25/DAKIYA/releases/download/v1.0.0/Dakiya-Setup-1.0.0.exe) |

> Browse all release binaries and checksums on the [**Releases Page**](https://github.com/sagarkharbikar25/DAKIYA/releases/latest).

---

## Key Highlights

- **100% Local & Privacy-First:** Binds exclusively to `127.0.0.1:4747` with an embedded SQLite database (`node:sqlite` in WAL mode). Your recruiter lists, resumes, templates, and credentials never leave your machine.
- **Human-Safe Queue Pacing:** Protects your personal Gmail sender reputation:
  - Configurable daily send cap (default **200/day**, one-click **70/day** safe preset).
  - Batch chunking (**10 emails** per batch) with **3–5 minute** batch breaks.
  - Randomized **25–50 second** delays between individual dispatches.
  - Automatic sending window enforcement (**19:00–23:00 IST** default).
- **Smart Contact Converter:** Drop `.xlsx`, `.csv`, `.docx`, `.pdf`, or `.txt` files to automatically extract emails, infer names/companies, deduplicate entries, and save clean lists or export formatted `.xlsx` spreadsheets.
- **5-Step Draft-Safe Campaign Wizard:**
  1. **Choose** template, subject lines, and resume attachment (with custom *Send-As* filename).
  2. **Select** recipients (A–Z sorted, automatic duplicate and previously-mailed warnings).
  3. **Preview** rendered emails per recipient with `{{variable|fallback}}` highlighting and live test sends.
  4. **Schedule** dispatch timing inside your active sending window.
  5. **Confirm & Queue** with crash-safe state persistence.
- **Threaded Follow-Ups:** Target non-repliers after **3, 5, or 7 days**, automatically prefixing `Re:` and preserving `gmail_thread_id` / `In-Reply-To` headers so follow-ups stay inside the original Gmail thread.
- **Crash & Reboot Resilience:** If your system shuts down mid-dispatch, in-flight emails transition safely to `uncertain` on startup and pause the queue to prevent duplicate sends.
- **Pluggable Dispatch Engines:**
  - **Mock Mode:** Test full campaigns with simulated delays before connecting a real mailbox.
  - **Gmail OAuth 2.0:** Official `gmail.send` integration with AES-256-GCM encrypted refresh tokens.
  - **Gmail App Password SMTP:** Direct Nodemailer SMTP support with connection timeouts.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Desktop Shell** | Electron 45, `electron-builder` (NSIS + Portable `.exe`) |
| **Frontend SPA** | React 19, TypeScript, Vite 6, Tailwind CSS, React Router 7, TanStack Query, Lucide Icons |
| **Backend API** | Node.js, Express 4, Zod validation, Multer, Pino |
| **Database & Crypto** | Native `node:sqlite` (`DatabaseSync` in WAL mode), Node `crypto` (AES-256-GCM) |
| **Mail & File Parsing** | Nodemailer, Gmail REST API, ExcelJS, PapaParse, Mammoth (`.docx`), `pdf-parse` (`.pdf`) |

---

## Running From Source (Developer Setup)

### Prerequisites
- **Node.js v22.13+** (required for built-in `node:sqlite`)
- **npm**

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/sagarkharbikar25/DAKIYA.git
cd DAKIYA
npm install
```

### 2. Run in Development Mode
Starts Vite (`http://localhost:5173`) and the Express API (`http://127.0.0.1:4747`) with hot reload:
```bash
npm run dev
```
*(Or double-click `dev.bat` on Windows.)*

### 3. Run in Production Mode (Local Browser)
```bash
npm run build
npm start
```
*(Or double-click `start-dakiya.bat` on Windows to build and launch `http://127.0.0.1:4747`.)*

### 4. Build Windows `.exe` Binaries Locally
```bash
npm run electron:build
```
*(Or run `build-exe.bat`. Generated binaries are output to `dist-release/`.)*

---

## Gmail Setup Guide

### Option A: Mock Mode (Default)
Out of the box, Dakiya simulates sending with realistic queue delays and delivery logs so you can test templates, attachments, and pacing safely with zero configuration.

### Option B: Gmail App Password (Fastest)
1. Enable **2-Step Verification** on your Google Account.
2. Generate a 16-character **App Password** for Mail.
3. Open Dakiya **Settings**, enter your Gmail address and App Password, and save.

### Option C: Google OAuth 2.0
1. Open [Google Cloud Console](https://console.cloud.google.com) and enable the **Gmail API**.
2. Create an **OAuth 2.0 Client ID** (*Web application*).
3. Add the authorized redirect URI:
   ```text
   http://127.0.0.1:4747/api/auth/google/callback
   ```
4. Paste your **Client ID** and **Client Secret** in Dakiya **Settings**, click **Save Credentials**, and complete **Connect with Google**.

---

## Project Structure

```text
DAKIYA/
├── client/                     # React 19 + Vite + Tailwind CSS frontend
│   ├── public/                 # Logos, favicons & static assets
│   └── src/
│       ├── api/                # Session-authenticated API client
│       ├── components/         # Sidebar, Header, Modals, Postal UI primitives
│       ├── pages/              # Dashboard, Campaigns, Templates, Subjects, Resumes, DataLists, Queue, History, Settings
│       └── styles/             # Obsidian & Turmeric design tokens (theme.css)
├── server/                     # Node.js + Express + native node:sqlite backend
│   └── src/
│       ├── db/                 # SQLite schema & WAL connection
│       ├── middleware/         # Per-boot 32-byte x-session-token guard
│       ├── queue/              # Re-entrant worker loop, IST window & crash recovery
│       ├── routes/             # REST endpoints (campaigns, lists, convert, queue, auth, history)
│       └── services/           # Gmail API, SMTP, MailBuilder, Crypto, Contact Extractor
├── electron/                   # Desktop shell (main.cjs, preload.cjs, icon.png)
├── plan/                       # Architecture specs & v2 roadmap (Android APK + Vercel)
├── build-exe.bat               # Windows .exe build script
├── LICENSE                     # MIT License
└── package.json                # Monorepo workspaces & Electron Builder config
```

---

## Security Architecture

- **Loopback Isolation:** Server binds strictly to `127.0.0.1:4747` — never exposed to external network interfaces.
- **In-Memory Session Guard:** Generates a fresh cryptographically random `x-session-token` on every server boot to block unauthorized cross-origin requests.
- **Encrypted Credentials at Rest:** OAuth refresh tokens and SMTP credentials are encrypted locally using **AES-256-GCM** with a machine-generated key stored in `.secret`.

---

## Roadmap (v2.0)

Planned cross-platform upgrades are documented in [`plan/v2_plan.md`](plan/v2_plan.md), including Android `.apk` packaging via **Capacitor & Android Studio** and optional cloud deployment via **Vercel & Turso**.

---

## License

This project is open source and licensed under the [**MIT License**](LICENSE).

---

<p align="center">
  <strong>Built by Sagar Kharbikar</strong>
</p>
