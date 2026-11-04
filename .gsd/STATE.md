---
updated: 2026-11-04T22:06:00+05:30
---

# Project State: Dakiya (डाकिया)

## Current Position

**Milestone:** Dakiya v1.0
**Phase:** 3 - Campaign Wizard & Live Preview
**Status:** ready_for_execution
**Plan:** Plan 3.1 (Step 1 Asset Selection & Step 2 Contact Picker)

## Last Action

- **Phase 2 Completed & Verified**:
  - Plan 2.1: Excel & CSV parsing engine with typo detection (`gmial.com`), duplicate flagging, space trimming, `first_name` Title Case generation, A–Z sorting, and full Data Lists management UI.
  - Plan 2.2: PDF Resume library with role tags and custom send-as renaming, Templates two-pane live preview editor with variable chips, Subjects manager, and fallback template renderer.
  - All unit & integration tests verified.
  - React SPA built cleanly.

## Next Steps

1. **Execute Phase 3, Plan 3.1**: Campaign wizard steps 1 & 2 (Choose assets, contacts table sorted A–Z with search, duplicate/already-sent warnings unchecked by default, draft auto-save).
2. **Execute Phase 3, Plan 3.2**: Step 3 (Live per-contact preview, red missing variable highlights, individual overrides, test mail).
3. **Execute Phase 3, Plan 3.3**: Step 4 (Schedule window + customizable daily cap) & Step 5 (Confirmation into SQLite queue).

## Active Decisions

| Decision | Choice | Made | Affects |
|---|---|---|---|
| Fallback Syntax | `{{key|fallback text}}` | 2026-11-04 | Templates, Subjects, Preview |
| Daily Sending Limit | Default 200, customizable in Settings & Campaign Schedule (e.g. 70) | 2026-11-04 | Phase 3, Phase 4 |
| Database Driver | Node.js standard library `node:sqlite` (`DatabaseSync`) | 2026-11-04 | All backend routes |
| File Storage | Local `data/uploads/` and `data/resumes/` | 2026-11-04 | Lists and Resumes |

## Blockers

None. Phase 2 passed all verification tests.
