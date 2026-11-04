---
milestone: Dakiya v1.0
version: 1.0.0
updated: 2026-11-04T21:00:00+05:30
---

# Roadmap: Dakiya (डाकिया)

> **Current Phase:** All Phases Complete (v1.0 Milestone Achieved)
> **Status:** complete

## Must-Haves (from SPEC)
- [x] Local single-process architecture (`127.0.0.1:4747`) with `.bat` launcher
- [x] Excel/CSV ingestion with auto-cleaning, duplicate/typo detection, and A–Z sorting
- [x] Template, subject, and resume libraries with variable interpolation & fallbacks
- [x] 5-step campaign wizard with draft autosave, warnings, and per-contact preview overrides
- [x] Customizable daily send limit (default 200, adjustable to ~70) and window hours (7–11 PM IST)
- [x] Safe batch queue worker (10-batch chunks, random pauses, daily cap and window checks)
- [x] Crash resilience with `uncertain` state handling on app restart
- [x] Threaded follow-up engine based on `gmail_thread_id`
- [x] Google OAuth2 integration with encrypted token storage (`data/.secret`) + Mock/SMTP fallback

---

## Phases

### Phase 1: Foundation & Architecture Shell
**Status:** ✅ Complete
**Objective:** Establish the monorepo workspace, SQLite database with WAL schema, Express API server bound to `127.0.0.1:4747`, React + Vite frontend, local session security middleware, and warm dark postal theme with Fraunces & Inter typography.

**Plans:**
- [x] **Plan 1.1: Workspace, DB Schema & Server Core**
- [x] **Plan 1.2: Frontend Shell & Postal Design System**

---

### Phase 2: Asset Management (Data, Resumes, Templates & Settings)
**Status:** ✅ Complete
**Objective:** Provide full CRUD and file processing for data lists (Excel/CSV), resumes, templates, and user profile settings.

**Plans:**
- [x] **Plan 2.1: Excel/CSV Ingestion & Cleaning Engine**
- [x] **Plan 2.2: Resumes, Templates & Subjects Library**

---

### Phase 3: Campaign Wizard & Live Preview
**Status:** ✅ Complete
**Objective:** Build the 5-step draft-safe campaign creator with contact selection, per-person customization, scheduling with daily limit adjustment, and queue snapshotting.

**Plans:**
- [x] **Plan 3.1: Steps 1 & 2 (Asset Selection & Contact Filtering)**
- [x] **Plan 3.2: Step 3 (Preview, Overrides & Test Mail)**
- [x] **Plan 3.3: Steps 4 & 5 (Scheduling, Daily Cap & Confirmation)**

---

### Phase 4: Queue Engine & Crash Resilience
**Status:** ✅ Complete
**Objective:** Build the reliable background sending worker with safe batch pacing, sleep/restart recovery, and real-time monitoring.

**Plans:**
- [x] **Plan 4.1: Queue Worker & Timing Control**
- [x] **Plan 4.2: Crash Safety & Queue Control UI**

---

### Phase 5: Google OAuth, Follow-ups, Dashboard & Launch Packaging
**Status:** ✅ Complete
**Objective:** Integrate official Gmail OAuth2 with encrypted tokens, build threaded follow-ups, deliver metrics dashboard, and package with `start-dakiya.bat`.

**Plans:**
- [x] **Plan 5.1: Google OAuth2 & Encrypted Token Vault**
- [x] **Plan 5.2: Dashboard, History & Threaded Follow-ups**
- [x] **Plan 5.3: Windows Launcher & Final Verification**

---

## Progress Summary

| Phase | Description | Status | Plans | Complete |
|---|---|---|---|---|
| **1** | Foundation & Project Shell | ✅ Complete | 2/2 | 100% |
| **2** | Asset Management (Data, Resumes, Templates) | ✅ Complete | 2/2 | 100% |
| **3** | Campaign Wizard & Live Preview | ✅ Complete | 3/3 | 100% |
| **4** | Queue Engine & Crash Resilience | ⬜ Not Started | 0/2 | — |
| **5** | Google OAuth, Follow-ups, Dashboard & Launcher | ⬜ Not Started | 0/3 | — |

