---
phase: 5
plan: 2
wave: 2
gap_closure: false
---

# Plan 5.2: Dashboard Analytics, Delivery History & Threaded Follow-ups

## Objective
Build the real-time analytics Dashboard (all-time stats, today's sent progress vs customizable daily cap, 14-day visual chart, active campaign banner), complete the Delivery History page with search, filters, and manual reply toggle, and implement the Threaded Follow-up campaign generator (`Re: <subject>` and `gmail_thread_id` reuse).

## Context
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- plan/plan.md (Section 13 Follow-up System, Section 15 Delivery History, Section 17 Analytics)

## Tasks

<task type="auto">
  <name>Create Dashboard and History backend routes</name>
  <files>
    server/src/routes/dashboard.ts
    server/src/routes/history.ts
    server/src/index.ts
  </files>
  <action>
    1. Create `server/src/routes/dashboard.ts`:
       - `GET /api/dashboard`:
         - `total_sent`: Count of `recipients` where status = 'sent'.
         - `total_failed`: Count of `recipients` where status = 'failed'.
         - `total_replied`: Count of `recipients` where replied = 1.
         - `today_sent`: Sent count today (using `getTodaySentCount`).
         - `daily_cap`: Current daily limit setting (default 200 / custom 70).
         - `active_campaign`: Currently running or scheduled campaign with total and sent counts.
         - `history_14d`: Array of 14 objects `{ date: 'YYYY-MM-DD', label: 'MMM DD', sent: number }` for the last 14 days.
    2. Create `server/src/routes/history.ts`:
       - `GET /api/history`: Returns list of recipients with `sent_at IS NOT NULL` or `status IN ('sent','failed','uncertain')`.
         - Supports query params: `search` (name, email), `status` ('all'|'sent'|'failed'|'replied'), `campaign_id`.
         - Includes joined `campaign_name`, `sent_at`, `status`, `last_error`, `replied`, `replied_at`, `gmail_thread_id`.
       - `POST /api/history/:recipientId/toggle-replied`:
         - Toggles `replied` between 0 and 1. Updates `replied_at` accordingly.
    3. Register routes in `server/src/index.ts`.
  </action>
  <verify>
    npm run build --workspace=@dakiya/server
  </verify>
  <done>
    Dashboard statistics, 14-day history aggregation, and Delivery History endpoints are operational.
  </done>
</task>

<task type="auto">
  <name>Implement Threaded Follow-up Campaign Builder</name>
  <files>
    server/src/routes/followups.ts
    server/src/index.ts
    client/src/pages/Campaigns.tsx
  </files>
  <action>
    1. Create `server/src/routes/followups.ts`:
       - `GET /api/followups/candidates`:
         - Query: `campaign_id` and `min_days_ago` (e.g. 3 days).
         - Returns recipients from the specified campaign who were `sent`, have not replied (`replied = 0`), and where `sent_at <= datetime('now', '-X days')`.
       - `POST /api/followups/create`:
         - Body: `{ parent_campaign_id, name, template_id, subject_id, min_days_ago, selected_recipient_ids? }`.
         - Loads eligible non-replier recipients from parent campaign.
         - Creates a new campaign with `kind = 'follow_up'`.
         - Inserts new recipient rows preserving the original `contact_id`, `email_norm`, `name`, `gmail_thread_id`, and original `gmail_message_id`.
         - Sets new campaign status to `'draft'` or `'scheduled'`.
    2. Register in `server/src/index.ts`.
    3. Update `client/src/pages/Campaigns.tsx`:
       - Add "Create Follow-up" action button for completed or past campaigns.
       - Modal to choose minimum days passed (e.g. 3, 5, 7 days), select template/subject, and create follow-up campaign in one click.
  </action>
  <verify>
    npm run build --workspace=@dakiya/server
  </verify>
  <done>
    Threaded follow-ups correctly inherit `gmail_thread_id` and parent message ID.
  </done>
</task>

<task type="auto">
  <name>Build Frontend Dashboard and Delivery History Pages</name>
  <files>
    client/src/pages/Dashboard.tsx
    client/src/pages/History.tsx
  </files>
  <action>
    1. Update `client/src/pages/Dashboard.tsx`:
       - Live metric cards: Total Sent all-time, Today's Quota (sent / custom cap with visual progress bar), Success Rate %, Replies Tracked.
       - 14-day interactive activity bar chart in Turmeric postal theme: hover tooltip showing exact date and count.
       - Active Campaign banner: If campaign running/scheduled, shows live progress with direct link to `/queue`.
       - Quick Action cards: Create Campaign, Manage Resumes, Manage Templates, Settings.
    2. Update `client/src/pages/History.tsx`:
       - Search input (by contact name or email).
       - Status filters tabs: All, Sent, Failed, Replied.
       - Clean table: Recipient Name & Email, Campaign Name, Sent Date (IST formatted), Delivery Status badge, and one-click "Mark Replied" toggle button.
  </action>
  <verify>
    npm run build --workspace=@dakiya/client
  </verify>
  <done>
    Dashboard displays live metrics with 14-day chart, and History provides search and reply toggling.
  </done>
</task>

## Must-Haves
- [ ] Dashboard aggregates all-time sent, today sent vs cap, success rate %, and 14-day history.
- [ ] History page allows searching, filtering by status, and manual reply toggling.
- [ ] Threaded follow-up generator creates linked campaigns with original `gmail_thread_id`.

