# Plan 3.3 Summary: Steps 4 & 5 (Scheduling with Custom Daily Limit, Estimation & Queue Confirmation)

## Objective Accomplished
Built the scheduling and confirmation steps for the Campaign Wizard:
1. **Step 4 (Schedule & Custom Limits)**:
   - Configurable daily send limit defaulting to 200 with a one-click button to select **70 (Normal Application Pace)**.
   - Sending window selector (default 19:00 to 23:00 Asia/Kolkata).
   - Dynamic runtime estimation calculator based on recipient count, 10-mail bursts ($\approx 37s$ per mail), and 4-minute batch breaks.
2. **Step 5 (Confirm & Launch)**:
   - Full parameter audit summary (name, recipients, daily cap, sending window, resume attachment).
   - Safety checks confirmation.
   - Action button freezes campaign templates, transitions status to `'scheduled'`, and commits to the sending queue.

## Verification
- Verified confirmation transitions campaign to `scheduled` and wizard step to 5.
- Verified daily cap updates directly to 70 and persists in the SQLite settings store.
- React SPA built cleanly in 6.70s.

## Files Created/Updated
- `server/src/routes/campaigns.ts`
- `client/src/pages/campaign/StepSchedule.tsx`
- `client/src/pages/campaign/StepConfirm.tsx`
- `client/src/pages/campaign/CampaignWizard.tsx`

