-- App settings (key/value)
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Exactly one Gmail account
CREATE TABLE IF NOT EXISTS gmail_account (
  id                INTEGER PRIMARY KEY CHECK (id = 1),
  email             TEXT NOT NULL,
  display_name      TEXT,
  refresh_token_enc BLOB NOT NULL,           -- AES-256-GCM encrypted
  status            TEXT NOT NULL DEFAULT 'ok' CHECK (status IN ('ok','needs_reconnect')),
  connected_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS templates (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  kind       TEXT NOT NULL DEFAULT 'application' CHECK (kind IN ('application','follow_up')),
  body       TEXT NOT NULL,
  archived   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS subjects (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  text       TEXT NOT NULL,
  kind       TEXT NOT NULL DEFAULT 'application' CHECK (kind IN ('application','follow_up')),
  archived   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS resumes (
  id            INTEGER PRIMARY KEY,
  role_label    TEXT NOT NULL,               -- "Backend", "AI", ...
  original_name TEXT NOT NULL,
  stored_path   TEXT NOT NULL,               -- data/resumes/<uuid>.pdf
  send_as_name  TEXT NOT NULL,               -- file name the recruiter sees
  size_bytes    INTEGER NOT NULL,
  sha256        TEXT NOT NULL,
  archived      INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS data_lists (
  id              INTEGER PRIMARY KEY,
  name            TEXT NOT NULL,
  source_filename TEXT NOT NULL,
  columns_json    TEXT NOT NULL,             -- ["Name","Email","Company",...]
  column_map_json TEXT NOT NULL,             -- {"email":"Email","name":"Name"}
  total_rows      INTEGER NOT NULL,
  valid_rows      INTEGER NOT NULL,
  created_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contacts (
  id              INTEGER PRIMARY KEY,
  list_id         INTEGER NOT NULL REFERENCES data_lists(id) ON DELETE CASCADE,
  row_no          INTEGER NOT NULL,          -- original row in Excel
  sort_name       TEXT NOT NULL,             -- lowercase name for A–Z sort
  name            TEXT,
  email           TEXT,
  email_norm      TEXT,                      -- trimmed + lowercase
  data_json       TEXT NOT NULL,             -- all columns as JSON
  validity        TEXT NOT NULL CHECK (validity IN ('valid','invalid','suspect')),
  validity_reason TEXT
);
CREATE INDEX IF NOT EXISTS ix_contacts_list_sort ON contacts(list_id, sort_name);

CREATE TABLE IF NOT EXISTS campaigns (
  id                 INTEGER PRIMARY KEY,
  name               TEXT NOT NULL,
  kind               TEXT NOT NULL DEFAULT 'application' CHECK (kind IN ('application','follow_up')),
  parent_campaign_id INTEGER REFERENCES campaigns(id),
  status             TEXT NOT NULL CHECK (status IN
                       ('draft','scheduled','running','paused','completed','cancelled')),
  wizard_step        INTEGER NOT NULL DEFAULT 1,
  list_id            INTEGER REFERENCES data_lists(id),
  template_snapshot  TEXT,
  subject_snapshot   TEXT,
  resume_id          INTEGER REFERENCES resumes(id),
  window_start       TEXT,                              -- "19:00"
  window_end         TEXT,                              -- "23:00"
  start_at           TEXT,
  created_at         TEXT NOT NULL,
  started_at         TEXT,
  finished_at        TEXT
);

-- One row per person per campaign = the queue itself
CREATE TABLE IF NOT EXISTS recipients (
  id               INTEGER PRIMARY KEY,
  campaign_id      INTEGER NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  contact_id       INTEGER REFERENCES contacts(id),
  email_norm       TEXT NOT NULL,
  name             TEXT,
  position         INTEGER NOT NULL,                    -- send order (A–Z)
  status           TEXT NOT NULL DEFAULT 'pending' CHECK (status IN
                     ('pending','sending','sent','failed','skipped','uncertain')),
  attempts         INTEGER NOT NULL DEFAULT 0,
  subject_override TEXT,
  body_override    TEXT,
  last_error       TEXT,
  gmail_message_id TEXT,
  gmail_thread_id  TEXT,
  sent_at          TEXT,
  replied          INTEGER NOT NULL DEFAULT 0,
  replied_at       TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_recipient_per_campaign ON recipients(campaign_id, email_norm);
CREATE INDEX IF NOT EXISTS ix_recipients_queue ON recipients(campaign_id, status, position);
CREATE INDEX IF NOT EXISTS ix_recipients_email ON recipients(email_norm, status);
CREATE INDEX IF NOT EXISTS ix_recipients_sent_at ON recipients(sent_at);

CREATE TABLE IF NOT EXISTS send_events (
  id           INTEGER PRIMARY KEY,
  recipient_id INTEGER NOT NULL REFERENCES recipients(id) ON DELETE CASCADE,
  at           TEXT NOT NULL,
  event        TEXT NOT NULL CHECK (event IN ('attempt','sent','failed','retry','skipped')),
  detail       TEXT
);

-- Single row. Keeps the queue timing safe across restarts.
CREATE TABLE IF NOT EXISTS queue_state (
  id            INTEGER PRIMARY KEY CHECK (id = 1),
  status        TEXT NOT NULL DEFAULT 'idle' CHECK (status IN ('idle','running','paused')),
  next_send_at  TEXT,
  batch_sent    INTEGER NOT NULL DEFAULT 0,
  paused_reason TEXT
);

-- Default seeds
INSERT OR IGNORE INTO queue_state (id, status, batch_sent) VALUES (1, 'idle', 0);

-- Default settings (customizable, default daily_cap: 200, user typical ~70)
INSERT OR IGNORE INTO settings (key, value) VALUES
  ('daily_cap', '200'),
  ('batch_size', '10'),
  ('delay_min_s', '25'),
  ('delay_max_s', '50'),
  ('break_min_s', '180'),
  ('break_max_s', '300'),
  ('window_start', '19:00'),
  ('window_end', '23:00'),
  ('timezone', 'Asia/Kolkata'),
  ('ramp_enabled', '0'),
  ('sender_name', ''),
  ('sender_phone', ''),
  ('sender_github', ''),
  ('sender_linkedin', ''),
  ('sender_portfolio', '');

