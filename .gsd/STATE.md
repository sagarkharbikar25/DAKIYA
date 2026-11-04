---
updated: 2026-11-04T21:50:00+05:30
---

# Project State: Dakiya (डाकिया)

## Current Position

**Milestone:** Dakiya v1.0
**Phase:** 2 - Asset Management (Lists, Resumes, Templates & Settings)
**Status:** ready_for_execution
**Plan:** Plan 2.1 (Excel/CSV Ingestion & Cleaning Engine)

## Last Action

- **Phase 1 Completed & Verified**:
  - Plan 1.1: Monorepo workspace initialized, SQLite WAL database seeded (`daily_cap: 200`), Express API server active on `127.0.0.1:4747` with session token security middleware.
  - Plan 1.2: React + Vite + Tailwind frontend shell built using reference colors (Turmeric `#FFBF0B` and Malt `#292411`), Fraunces + Inter typography, sidebar navigation for all 9 sections, and working settings page.
  - Replaced `better-sqlite3` with Node.js standard library `node:sqlite` (`DatabaseSync`) following Ponytail principles, eliminating native compilation dependencies on Windows.
  - Verified live server serving SPA and API at `http://127.0.0.1:4747`.

## Next Steps

1. **Execute Phase 2, Plan 2.1**: Implement Excel/CSV parsing engine (`exceljs` + `papaparse`) with whitespace trimming, email normalization, typo detection (`gmial.com`), duplicate removal, and A–Z sorting.
2. **Execute Phase 2, Plan 2.2**: Resume PDF library + Template and Subject managers with live variable preview.

## Active Decisions

| Decision | Choice | Made | Affects |
|---|---|---|---|
| Database Driver | Node.js standard library `node:sqlite` (`DatabaseSync`) | 2026-11-04 | All backend routes |
| Heading Typography | Google Font `Fraunces` | 2026-11-04 | UI styling |
| Color Palette | Turmeric `#FFBF0B` + Malt `#292411` from `ref/` image | 2026-11-04 | UI styling |
| Daily Sending Limit | Default 200, customizable in Settings & Campaign Schedule (e.g. 70) | 2026-11-04 | Phase 2, Phase 3, Phase 4 |
| Mail Sender Strategy | `MailSender` interface: Mock & SMTP during Dev, Google OAuth in Phase 5 | 2026-11-04 | Phase 4, Phase 5 |

## Blockers

None. Phase 1 passed all verification tests.
