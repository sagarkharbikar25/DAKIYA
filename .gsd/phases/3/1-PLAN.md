---
phase: 3
plan: 1
wave: 1
gap_closure: false
---

# Plan 3.1: Campaign Wizard Steps 1 & 2 (Choose & Select Contacts) + Draft Autosave

## Objective
Build the campaign creation workflow starting with Step 1 (Asset Selection: choose list, template, subject, resume) and Step 2 (Interactive contacts picker sorted A–Z with search, duplicate/previously-mailed warnings, unchecked by default) with automatic draft saving across wizard steps.

## Context
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- plan/plan.md (Section 3 User Flow, Section 4 Pages and screens, Section 7 Database Design)

## Tasks

<task type="auto">
  <name>Build Campaign Draft Backend API & Contact Eligibility Filtering</name>
  <files>
    server/src/routes/campaigns.ts
    server/src/index.ts
  </files>
  <action>
    1. Create `server/src/routes/campaigns.ts`:
       - `POST /api/campaigns`: Initialize new draft campaign row with `status: 'draft'`, `wizard_step: 1`.
       - `GET /api/campaigns`: List all campaigns with status and counts.
       - `GET /api/campaigns/:id`: Fetch campaign details, current step, and selected contacts.
       - `PUT /api/campaigns/:id`: Autosave campaign wizard fields (`name`, `list_id`, `template_id`, `subject_id`, `resume_id`, `wizard_step`).
       - `GET /api/campaigns/:id/contacts`: Fetch contacts for the selected list, automatically querying prior sent emails to identify and flag any contacts who were already mailed in previous campaigns (`already_mailed_at`).
       - `POST /api/campaigns/:id/recipients`: Save selected contact IDs for Step 2.
    2. Register in `server/src/index.ts`.
  </action>
  <verify>
    node test-campaign-step1-2.js
  </verify>
  <done>
    Campaign endpoints support draft initialization, autosave, and returning contacts with duplicate/already-mailed warning flags.
  </done>
</task>

<task type="auto">
  <name>Build Frontend Campaign Wizard Stepper and Steps 1 & 2</name>
  <files>
    client/src/pages/campaign/CampaignWizard.tsx
    client/src/pages/campaign/StepChoose.tsx
    client/src/pages/campaign/StepSelect.tsx
    client/src/pages/Campaigns.tsx
  </files>
  <action>
    1. Create top Stepper bar in `CampaignWizard.tsx`: Choose (1) -> Select (2) -> Preview (3) -> Schedule (4) -> Confirm (5) with draft autosave indicator.
    2. Build `StepChoose.tsx`: Visual selector cards for choosing Data List, Email Template, Subject Line, and PDF Resume with live creation shortcuts.
    3. Build `StepSelect.tsx`: High-performance contacts table sorted A–Z:
       - Search input and filter buttons (All / Valid / Warnings).
       - Select All Filtered / Deselect All buttons.
       - Selected counter: `Selected X / Y`.
       - Invalid and "Already Mailed" contacts unchecked by default with warning badges.
    4. Connect `Campaigns.tsx` to list active/draft campaigns and launch the wizard.
  </action>
  <verify>
    npm run build --workspace=@dakiya/client
  </verify>
  <done>
    Frontend renders full Campaign Wizard Stepper with functional Step 1 and Step 2.
  </done>
</task>

## Must-Haves
- [ ] Wizard auto-saves draft step so user never loses state if browser refreshes.
- [ ] Contacts table is sorted A–Z.
- [ ] Contacts previously emailed in other campaigns are flagged and unchecked by default.

