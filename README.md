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

## Demo Walkthrough

<p align="center">
  <img src="docs/dakiya-demo.gif" alt="Dakiya Interactive Walkthrough Demo" width="100%" />
</p>

> Prefer HD video? [**Watch / Download Demo Video (`dakiya-demo.mp4`)**](docs/dakiya-demo.mp4)

---

## Download Windows Desktop App (`.exe`)

Run Dakiya immediately on Windows without installing Node.js or running a terminal server — the Express backend, SQLite vault, and queue worker are bundled directly inside the desktop app.

| Package | Type | Recommended For | Download |
| :--- | :--- | :--- | :--- |
| **`Dakiya-Portable-1.0.0.exe`** | Portable Executable | Instant launch, zero installation | [**Download Portable `.exe`**](https://github.com/sagarkharbikar25/DAKIYA/releases/download/v1.0.0/Dakiya-Portable-1.0.0.exe) |
| **`Dakiya-Setup-1.0.0.exe`** | Windows NSIS Installer | Start Menu & Desktop shortcuts | [**Download Setup Installer `.exe`**](https://github.com/sagarkharbikar25/DAKIYA/releases/download/v1.0.0/Dakiya-Setup-1.0.0.exe) |

> Browse all release binaries on the [**Releases Page**](https://github.com/sagarkharbikar25/DAKIYA/releases/latest).

---

## How to Use Dakiya (Complete Workflow)

```mermaid
flowchart LR
    A["1. Connect Gmail\n(App Password / OAuth / Mock)"] --> B["2. Import Contacts\n(XLSX, CSV, PDF, DOCX, TXT)"]
    B --> C["3. Prepare Assets\n(Templates, Subjects, Resume PDF)"]
    C --> D["4. 5-Step Wizard\n(Select, Preview & Test Send)"]
    D --> E["5. Human-Safe Queue\n(10-Batch Jitter + IST Window)"]
    E --> F["6. History & Follow-Ups\n(Threaded Re: Replies)"]
```

### Step 1 — Launch Dakiya
- Download and double-click **`Dakiya-Portable-1.0.0.exe`** (or install via `Dakiya-Setup-1.0.0.exe`).
- By default, Dakiya boots in **Mock Mode** so you can explore the full workflow safely without sending real emails.

### Step 2 — Connect Your Gmail & Pacing Rules (`Settings`)
- **Option A — Gmail App Password (Fastest):** Enable 2-Step Verification on Google, create a 16-character App Password, and enter your Gmail + App Password in **Settings**.
- **Option B — Google OAuth 2.0:** Add your OAuth Client ID & Secret with redirect URI `http://127.0.0.1:4747/api/auth/google/callback` and click **Connect with Google**.
- Set your daily send cap (**70/day** recommended for personal Gmail safety; default max **200/day**) and active dispatch window (default **19:00–23:00 IST**).

### Step 3 — Prepare Contacts, Templates & Resume
1. **Data Lists (`/lists`):** Upload `.xlsx` or `.csv` recruiter sheets, or use **Smart Convert** to extract contacts directly from `.pdf`, `.docx`, or `.txt` files.
2. **Templates (`/templates`) & Subjects (`/subjects`):** Craft outreach copy with dynamic variables and safe fallbacks:
   ```text
   Hi {{first_name|there}},

   I am reaching out regarding Software Engineer opportunities at {{company|your team}}...
   ```
3. **Resumes (`/resumes`):** Upload your PDF resume and set a clean **Send-As Filename** (e.g., `YourName_SDE_Resume.pdf`) that recruiters see in their inbox.

### Step 4 — Build & Preview in the 5-Step Wizard (`Campaigns`)
1. **Choose Assets:** Pick your template, subject lines, and attached resume.
2. **Select People:** Review contacts sorted A–Z with automatic alerts for duplicates or previously contacted recipients.
3. **Preview Mails:** Inspect every rendered email individually, fix any missing variable highlights, optionally override a single recipient's copy, and send yourself a **Test Mail**.
4. **Schedule & Limits:** Confirm the IST sending window and daily pacing buffer.
5. **Confirm & Launch:** Queue the campaign safely.

### Step 5 — Monitor Live Queue & Send Threaded Follow-Ups
- **Live Queue (`/queue`):** Dakiya dispatches in **10-email batches**, waits **25–50 seconds** between mails, and pauses **3–5 minutes** between batches. If your laptop shuts down mid-send, interrupted items automatically recover as `uncertain` on reboot to prevent double-sends.
- **History & Follow-Ups (`/history` & `/campaigns`):** Mark recruiters who responded with **Mark Replied**, then launch a **Threaded Follow-Up** (`3`, `5`, or `7` days later) that reuses the original Gmail `threadId` and `In-Reply-To` header so follow-ups stay neatly in the same thread.

---

## Key Highlights

- **100% Local & Privacy-First:** Binds strictly to `127.0.0.1:4747` with an embedded SQLite database (`node:sqlite` in WAL mode). Your recruiter lists, resumes, templates, and credentials never leave your machine.
- **Zero External Database Dependencies:** Built with Node.js native `node:sqlite`, `node:crypto` (AES-256-GCM encrypted credentials), and local filesystem storage.
- **Obsidian & Turmeric Falcon UI:** Warm obsidian canvas (`#0F0E0B`), dark malt cards (`#181712`), Turmeric Gold accents (`#FFBF0B`), Postage Stamp quota card, and 14-day Dispatch Activity Chart.
- **Multi-Format Contact Extraction:** Parses `.xlsx`, `.csv`, `.docx`, `.pdf`, and `.txt` locally via ExcelJS, PapaParse, Mammoth, and `pdf-parse`.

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

## Project Structure

```text
DAKIYA/
├── client/                     # React 19 + Vite + Tailwind CSS frontend
│   ├── public/                 # App icon & README logo assets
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
├── docs/                       # Walkthrough demo video (.mp4) & preview (.gif)
├── plan/                       # Architecture specs & v2 roadmap (Android APK + Vercel)
├── .env.example                # Safe optional environment overrides template
├── build-exe.bat               # Windows .exe build script
├── LICENSE                     # MIT License
└── package.json                # Monorepo workspaces & Electron Builder config
```

---

## Security Architecture

- **Loopback Isolation:** Server binds strictly to `127.0.0.1:4747` — never exposed to external network interfaces.
- **In-Memory Session Guard:** Generates a fresh cryptographically random `x-session-token` on every server boot and validates localhost origins.
- **Encrypted Credentials at Rest:** OAuth refresh tokens and SMTP credentials are encrypted locally using **AES-256-GCM** with a machine-generated key stored in `.secret` (`data/` is gitignored and strictly local).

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
