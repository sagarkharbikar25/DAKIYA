# Plan 3.2 Summary: Step 3 (Live Email Preview, Individual Overrides & Test Mail)

## Objective Accomplished
Built Step 3 of the Campaign Wizard:
1. **Per-Recipient Preview**: Renders the complete, interpolated email for every selected contact, combining spreadsheet variables, fallback substitutions, and sender profile variables.
2. **Missing Variable Warning**: Identifies any variables missing without fallbacks, flags recipient with a warning dot in the left carousel, and provides a "Jump to next warning" quick link.
3. **Individual Overrides**: "Edit this mail only" allows customizing the subject or body for a specific person while keeping other campaign emails untouched.
4. **Test Send**: "Send test to me" sends the current recipient's preview directly to a specified test email.

## Verification
- Verified preview rendering per recipient.
- Verified override endpoint applies subject and body override strictly to the targeted recipient without leaking.
- Verified test mail dispatch handler.
- React SPA build verified in 6.81s.

## Files Created/Updated
- `server/src/routes/preview.ts`
- `server/src/index.ts`
- `client/src/pages/campaign/StepPreview.tsx`
- `client/src/pages/campaign/CampaignWizard.tsx`

