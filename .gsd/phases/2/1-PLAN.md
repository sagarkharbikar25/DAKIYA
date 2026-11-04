---
phase: 2
plan: 1
wave: 1
gap_closure: false
---

# Plan 2.1: Excel & CSV Ingestion Engine & Data Lists UI

## Objective
Implement an Excel (.xlsx) and CSV ingestion engine that validates, cleans (trims spaces, normalizes emails, detects typos, marks duplicates), auto-sorts contacts A–Z by name, persists them in SQLite, and provides an interactive Data Lists UI with upload and inspection.

## Context
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- plan/plan.md (Section 8 Excel and CSV handling)

## Tasks

<task type="auto">
  <name>Install parsing dependencies and build backend Excel/CSV cleaning service & routes</name>
  <files>
    server/package.json
    server/src/services/validate-email.ts
    server/src/services/excel.service.ts
    server/src/routes/lists.ts
    server/src/index.ts
  </files>
  <action>
    1. Install `exceljs`, `papaparse`, `multer` in server workspace.
    2. Create `server/src/services/validate-email.ts` with email regex, common typo domain maps (`gmial.com`, `gamil.com`, `yaho.com`, `.con`), and detection for multiple emails in one cell.
    3. Create `server/src/services/excel.service.ts`:
       - Parse .xlsx (exceljs) and .csv (papaparse).
       - Auto-detect Name and Email column headers.
       - Clean rows: trim, lowercase email, identify duplicates, flag invalid/suspect.
       - Compute `first_name` (first word Title Case).
       - Case-insensitive sort contacts A–Z by name.
    4. Create `server/src/routes/lists.ts`:
       - `POST /api/lists/upload`: multer file upload, runs cleaning, saves to `data_lists` and `contacts` in a transaction, returns summary report.
       - `GET /api/lists`: list all uploaded files with valid/invalid counts.
       - `GET /api/lists/:id`: fetch list details and contacts.
       - `DELETE /api/lists/:id`: cascade delete.
    5. Register `/api/lists` in `server/src/index.ts`.
  </action>
  <verify>
    node test-excel-smoke.js
  </verify>
  <done>
    Upload endpoint ingests CSV/XLSX, removes duplicates, flags typos, sorts A–Z, and returns structured cleaning report.
  </done>
</task>

<task type="auto">
  <name>Build Frontend Data Lists UI with Upload & Cleaning Report Table</name>
  <files>
    client/src/pages/DataLists.tsx
    client/src/components/UploadModal.tsx
    client/src/components/ContactTable.tsx
  </files>
  <action>
    1. Create `UploadModal.tsx` supporting drag-and-drop of `.xlsx` and `.csv` files.
    2. Build `DataLists.tsx` displaying uploaded files list with badges (Total rows, Valid, Duplicates, Invalid).
    3. Add slide-over or detail drawer `ContactTable.tsx` allowing inspection of contacts in A–Z order with status badges (Valid, Duplicate, Suspect).
    4. Wire up delete action.
  </action>
  <verify>
    npm run build --workspace=@dakiya/client
  </verify>
  <done>
    Client builds and renders Data Lists view with functional file upload and inspection drawer.
  </done>
</task>

## Must-Haves
- [ ] Uploading a CSV/XLSX extracts rows and auto-detects name and email columns.
- [ ] Contacts are auto-sorted A–Z by name (empty names at end).
- [ ] Duplicates and typos (`gmial.com`) are flagged with proper status.
- [ ] Full list of contacts visible in UI table.

