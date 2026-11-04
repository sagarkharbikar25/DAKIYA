# Plan 3.1 Summary: Campaign Wizard Steps 1 & 2 (Choose & Select) + Draft Autosave

## Objective Accomplished
Built the initial campaign wizard workflows:
1. **Draft Autosave**: Campaign state, active step, and asset choices persist automatically in SQLite on every change.
2. **Step 1 (Choose Assets)**: Visual selection cards for Data Lists, Email Templates, Subject Lines, and PDF Resumes with direct upload/create links.
3. **Step 2 (Select People)**: Interactive contacts table sorted A–Z with search, filtering (All, Valid, Warnings), Select All / Deselect All, and automatic duplicate & "already mailed" detection that unchecks non-eligible contacts by default.
4. **Recipients Persisted**: Selected contacts saved in `recipients` table in strict A–Z position order.

## Verification
- Verified campaign draft creation and autosave.
- Verified candidate contacts query pulls contacts in A–Z sort and flags past sent emails.
- Verified recipient selection persists correctly to the database.
- Vite build passed cleanly in 6.88s.

## Files Created/Updated
- `server/src/routes/campaigns.ts`
- `server/src/index.ts`
- `client/src/pages/campaign/StepChoose.tsx`
- `client/src/pages/campaign/StepSelect.tsx`
- `client/src/pages/campaign/CampaignWizard.tsx`
- `client/src/pages/Campaigns.tsx`
- `client/src/App.tsx`

