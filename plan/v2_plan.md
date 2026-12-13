# Dakiya (डाकिया) — Version 2.0 Roadmap & Architectural Specification

> **Dakiya v2 Evolution:** From a local Windows desktop tool to a unified cross-platform outreach engine:
> 1. **Desktop App:** Windows `.exe` installer & portable executable (Electron).
> 2. **Mobile Apps:** Android `.apk` (via Android Studio & Capacitor) + iOS support.
> 3. **Cloud Web App:** Deployable to Vercel with cloud sync and background dispatching.
> 4. **Visual Identity:** Modern Obsidian & Turmeric Falcon postal design.

---

## 1. Vision & Architecture Overview

```mermaid
flowchart TD
    CORE["Shared React SPA Frontend\n(Vite + Tailwind + TypeScript)"]
    
    CORE --> P1["Windows Desktop (.EXE)\nElectron + Embedded SQLite"]
    CORE --> P2["Android Mobile (.APK)\nCapacitor + Android Studio"]
    CORE --> P3["Web Cloud App\nVercel + Turso Cloud SQLite"]
    
    subgraph Data & Dispatch Layer
        P1 --> D1["Local SQLite DB\nnode:sqlite in %APPDATA%"]
        P2 --> D2["Capacitor SQLite / Local Storage\n+ Mobile Background Dispatch"]
        P3 --> D3["Serverless Cloud DB\nTurso / LibSQL + Vercel Cron"]
    end
```

---

## 2. Feature 1: Android APK (via Android Studio) & iOS

Because Dakiya's frontend is built with standard **React, Vite, and Tailwind CSS**, the cleanest and fastest way to build an installable Android APK is using **Capacitor** (by Ionic), which generates a native Android Studio project.

### How it works with Android Studio:
1. **Initialize Capacitor:**
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
   npx cap init Dakiya com.dakiya.app --web-dir client/dist
   npx cap add android
   ```
2. **Build the Web Bundle:**
   ```bash
   npm run build --workspace=@dakiya/client
   npx cap copy
   ```
3. **Open directly in Android Studio:**
   ```bash
   npx cap open android
   ```
4. **Generate the APK in Android Studio:**
   * Go to **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**.
   * Android Studio will produce `app-debug.apk` or `app-release.apk` inside `android/app/build/outputs/apk/`.
   * Transfer this `.apk` to any Android phone via USB/WhatsApp/Drive and tap to install!

### Mobile-Specific Upgrades in v2:
* **Bottom Navigation Bar:** Mobile-friendly bottom bar for quick switching between Dashboard, Campaigns, Lists, and Queue.
* **Push Notifications:** Instant mobile push alert when:
  * A scheduled dispatch window opens (e.g. at 19:00 IST).
  * A recipient replies to an outreach email.
  * A batch finishes or hits the daily cap.
* **Native File Picker:** Select Excel, CSV, PDF, and DOCX files directly from your phone's storage or Google Drive.

---

## 3. Feature 2: Web Cloud Deployment (Vercel)

Deploying Dakiya to **Vercel** enables accessing your outreach campaigns from any browser (Mac, Windows, iPad, or Chromebook) without needing your laptop to stay on.

### Architecture for Vercel:
1. **Frontend Hosting:**
   * Vercel hosts the React client on its global Edge CDN with sub-second load times.
2. **Database Migration (Cloud SQLite):**
   * Local Dakiya uses `node:sqlite`. For Vercel serverless functions, we use **Turso (LibSQL)**.
   * **Why Turso?** It is 100% SQLite-compatible, provides a free cloud tier, and allows using the exact same SQL queries with zero rewrites.
3. **Background Sending on the Cloud:**
   * Vercel Serverless functions have execution timeouts (15–60 seconds).
   * **Solution for v2:** **Vercel Cron Jobs** + **Upstash QStash** to trigger queue batches every 3–5 minutes during the safe sending window (19:00 – 23:00 IST).
4. **Environment Secrets on Vercel:**
   * Store AES-256 master key, Gmail OAuth / App Password, and session secret inside Vercel Environment Variables.

---

## 4. Feature 3: Visual Theme Alignment (Obsidian & Turmeric Falcon)

Dakiya v2 standardizes on the **Obsidian & Turmeric Falcon** visual identity:

### Design Tokens:
* **Background (`--bg`):** Deep warm obsidian black `#0F0E0B` (no blue/purple tint).
* **Card Surfaces (`--surface`):** Elevated dark malt `#181712`.
* **Card Borders (`--border`):** Hairline golden-bronze `rgba(255, 191, 11, 0.18)`.
* **Accent & Actions (`--accent`):** Radiant Turmeric Gold `#FFBF0B`.
* **Active Sidebar Nav:** Warm background tint + golden text + **right-side vertical glowing gold indicator bar**.
* **Hero Cards:**
  * **Postage Stamp Card:** Scalloped perforated punch-hole edges with concentric circular postmark watermark.
  * **14-Day Activity Chart:** Warm golden bars on faint dotted grid.
  * **4-Card Metric Ledger:** `Sent`, `Delivered`, `Success Rate`, `Replies`.

---

## 5. Implementation Roadmap for v2

| Phase | Milestone | Deliverables |
|---|---|---|
| **Phase 1** | **Theme Overhaul** | Complete alignment to Obsidian & Turmeric Falcon across all screens. |
| **Phase 2** | **Android Studio APK** | Setup Capacitor, test build in Android Studio, output installable `.apk`. |
| **Phase 3** | **Cloud Backend & Turso** | Adapt Express endpoints for Vercel serverless routes + Turso cloud database. |
| **Phase 4** | **Vercel Deployment** | Configure `vercel.json`, deploy live URL, test cloud campaign dispatch. |
| **Phase 5** | **Push Notifications & Sync** | Mobile push notifications for email replies & queue completion. |

