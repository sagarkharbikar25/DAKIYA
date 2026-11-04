---
phase: 2
plan: 2
wave: 2
gap_closure: false
---

# Plan 2.2: Resumes Library, Templates & Subjects Managers

## Objective
Build the asset management interfaces and endpoints for PDF resumes (with role tagging and send-as file renaming), email templates with fallback variable interpolation (`{{var|fallback}}`), and subject line curation.

## Context
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- plan/plan.md (Section 7, Section 9 Template and subject rules)

## Tasks

<task type="auto">
  <name>Build Resume, Template & Subject backend services and API routes</name>
  <files>
    server/src/services/render.service.ts
    server/src/routes/resumes.ts
    server/src/routes/templates.ts
    server/src/routes/subjects.ts
    server/src/index.ts
  </files>
  <action>
    1. Create `server/src/services/render.service.ts`:
       - Parse plain-text templates and subject lines with `{{var}}` or `{{var|fallback}}`.
       - Inject contact variables (`{{name}}`, `{{first_name}}`, `{{company}}`, `{{role}}`), custom columns, and sender profile variables (`{{my_name}}`, `{{my_github}}`, etc.).
       - Return interpolated text and flag any missing variables that lack fallbacks.
       - Support basic HTML conversion (paragraph spacing, auto-link URLs).
    2. Create `server/src/routes/resumes.ts`:
       - `POST /api/resumes`: Upload PDF via multer, store file in `data/resumes/<uuid>.pdf`, compute sha256 & size, save `role_label` and `send_as_name`.
       - `GET /api/resumes`: list all active resumes.
       - `GET /api/resumes/:id/file`: stream/download PDF.
       - `DELETE /api/resumes/:id`: soft archive or delete file.
    3. Create `server/src/routes/templates.ts` and `server/src/routes/subjects.ts`:
       - CRUD endpoints (`GET`, `POST`, `PUT`, `DELETE`).
       - Support `kind`: 'application' or 'follow_up'.
       - `POST /api/templates/:id/duplicate`.
    4. Register routes in `server/src/index.ts`.
  </action>
  <verify>
    node test-assets-smoke.js
  </verify>
  <done>
    Backend successfully stores resumes, serves PDFs, manages templates/subjects, and interpolates variables with fallbacks.
  </done>
</task>

<task type="auto">
  <name>Build Resumes, Templates & Subjects Frontend Management Pages</name>
  <files>
    client/src/pages/Resumes.tsx
    client/src/pages/Templates.tsx
    client/src/pages/Subjects.tsx
    client/src/components/VariableChips.tsx
  </files>
  <action>
    1. Build `Resumes.tsx`: Upload modal (role label, send-as name, file picker), grid of resume cards with role badge, size, and download/delete buttons.
    2. Build `VariableChips.tsx`: Clickable variable chips (`{{first_name}}`, `{{company|your company}}`, `{{my_name}}`) to quickly insert into active cursor position.
    3. Build `Templates.tsx`: Two-pane layout with editor on left, live rendered preview on right with mock data, variable chips bar, and application/follow-up tags.
    4. Build `Subjects.tsx`: Subject list + editor modal with live variable preview and chips.
  </action>
  <verify>
    npm run build --workspace=@dakiya/client
  </verify>
  <done>
    Frontend renders interactive Resumes, Templates, and Subjects pages.
  </done>
</task>

## Must-Haves
- [ ] PDF resumes uploaded, role tagged, and saved with custom send-as names.
- [ ] Templates & Subjects support fallback variables (`{{company|your company}}`).
- [ ] Live preview updates immediately as the user types.

