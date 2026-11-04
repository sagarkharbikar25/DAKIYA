---
phase: 5
plan: 3
wave: 3
gap_closure: false
---

# Plan 5.3: Windows One-Click Launcher & End-to-End Verification

## Objective
Create the zero-install Windows launchers (`start-dakiya.bat` and `dev.bat`), complete documentation, and run the comprehensive end-to-end smoke verification checklist.

## Context
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- plan/plan.md (Section 19 Windows Zero-Install Setup, Section 20 Verification Checklist)

## Tasks

<task type="auto">
  <name>Create Windows batch launchers and launcher runner</name>
  <files>
    start-dakiya.bat
    dev.bat
  </files>
  <action>
    1. Create `start-dakiya.bat`:
       - Checks for `node.exe` on system PATH.
       - If `client/dist` or `server/dist` missing, builds both workspaces.
       - Starts the unified server (`node server/dist/index.js`) on port 4747.
       - Waits 2 seconds and opens default browser to `http://localhost:4747`.
    2. Create `dev.bat`:
       - Starts both client (Vite on 5173) and server (TSX watch on 4747) for live hot reload development.
  </action>
  <verify>
    Test batch scripts existence and syntax.
  </verify>
  <done>
    `start-dakiya.bat` and `dev.bat` provide one-click launching on Windows.
  </done>
</task>

<task type="auto">
  <name>Run Comprehensive End-to-End Smoke Verification</name>
  <files>
    scratch/e2e-smoke-test.js
  </files>
  <action>
    Create and execute an automated comprehensive end-to-end smoke test verifying:
    1. SQLite database initialization and WAL mode.
    2. Data lists import and A-Z contact sorting.
    3. Resume storage and PDF hashing.
    4. Template variable rendering with fallbacks (`{{name|there}}`).
    5. Campaign creation, draft autosave, and preview calculation.
    6. Customizable daily send quota (default 200, one-click 70).
    7. Safe queue engine pacing and crash recovery to `uncertain`.
    8. Delivery history aggregation and reply toggling.
    9. Threaded follow-up creation preserving thread IDs.
    10. OAuth token AES-256-GCM vault and MockSender fallback.
  </action>
  <verify>
    node scratch/e2e-smoke-test.js
  </verify>
  <done>
    All 10 core Dakiya subsystems pass verification.
  </done>
</task>

<task type="auto">
  <name>Create comprehensive README and project documentation</name>
  <files>
    README.md
  </files>
  <action>
    Write complete `README.md` detailing:
    - Overview of Dakiya (डाकिया).
    - Quickstart with `start-dakiya.bat`.
    - Safe sending schedule (19:00-23:00 IST, 25-50s delays, 10-mail batches, default 200 / custom 70 limit).
    - How to configure Google OAuth 2.0 or use Mock Mode.
    - Privacy & local data architecture (`data/dakiya.db`, `data/.secret`).
  </action>
  <verify>
    Test README file readability.
  </verify>
  <done>
    Documentation is clear and complete.
  </done>
</task>

## Must-Haves
- [ ] `start-dakiya.bat` builds missing dists, starts server on 4747, and opens browser.
- [ ] `dev.bat` provides concurrent development runner.
- [ ] End-to-end smoke test verifies all subsystems without regressions.
- [ ] README provides clear setup and usage instructions.

