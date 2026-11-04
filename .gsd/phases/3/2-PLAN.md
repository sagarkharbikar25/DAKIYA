---
phase: 3
plan: 2
wave: 2
gap_closure: false
---

# Plan 3.2: Step 3 (Live Email Preview, Individual Overrides & Test Mail)

## Objective
Implement Step 3 of the Campaign Wizard: render the real email for each selected recipient, highlight missing variables in red warnings, allow "Edit this mail only" (per-recipient overrides) vs "Edit for everyone", and add a "Send test to me" button.

## Context
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- plan/plan.md (Section 4 Pages and screens, Section 9 Template and subject rules)

## Tasks

<task type="auto">
  <name>Build Preview & Override backend endpoints</name>
  <files>
    server/src/routes/preview.ts
    server/src/routes/campaigns.ts
    server/src/index.ts
  </files>
  <action>
    1. Create endpoint `GET /api/campaigns/:id/recipients-preview`:
       - Returns list of all recipients in this campaign with their rendered subject, rendered body, attachment metadata, and any `missingVariables`.
       - Supports overrides (`subject_override`, `body_override`).
    2. Create endpoint `PUT /api/campaigns/:id/recipients/:rid/override`:
       - Stores `subject_override` and `body_override` on that recipient row.
    3. Create endpoint `POST /api/campaigns/:id/test-send`:
       - Accepts target `test_email`.
       - Renders mail for the specified recipient.
       - Returns mock/preview dispatch receipt (or logs dispatch).
    4. Register in Express router.
  </action>
  <verify>
    node test-preview-smoke.js
  </verify>
  <done>
    Preview endpoint returns rendered emails for all selected recipients with override support and test send capability.
  </done>
</task>

<task type="auto">
  <name>Build Frontend Step 3 Preview UI with Person Carousel & Overrides</name>
  <files>
    client/src/pages/campaign/StepPreview.tsx
    client/src/pages/campaign/CampaignWizard.tsx
  </files>
  <action>
    1. Build `StepPreview.tsx`:
       - Left panel: list of selected people with warning dots, search, and "Jump to next warning" button.
       - Right panel: full rendered email preview (To, Subject, Body, Attachment chip).
       - Red alert box for missing variables without fallbacks.
       - "Edit this mail only" modal or inline toggle to customize subject/body override for that specific recipient.
       - "Send test to me" modal with email prompt.
    2. Connect into `CampaignWizard.tsx` for step 3.
  </action>
  <verify>
    npm run build --workspace=@dakiya/client
  </verify>
  <done>
    Frontend allows stepping through each recipient's email, editing individual overrides, and seeing warning badges.
  </done>
</task>

## Must-Haves
- [ ] Every selected recipient's rendered email can be inspected.
- [ ] Missing variables without fallbacks show red warnings.
- [ ] Individual override ("Edit this mail only") updates only that recipient.

