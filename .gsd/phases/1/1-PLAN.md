---
phase: 1
plan: 1
wave: 1
gap_closure: false
---

# Plan 1.1: Workspace Scaffolding, SQLite DB & Express Server Core

## Objective
Establish the project foundation: npm workspaces (`client` and `server`), TypeScript configuration, SQLite database with WAL mode and complete schema (including default settings with daily_cap = 200), and an Express API server listening strictly on `127.0.0.1:4747` protected by a generated session token.

## Context
Load these files for context:
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- plan/plan.md (Section 6 Architecture, Section 7 Database Design, Section 17 Security)

## Tasks

<task type="auto">
  <name>Scaffold monorepo package.json, configs, and install server dependencies</name>
  <files>
    package.json
    tsconfig.json
    server/package.json
    server/tsconfig.json
  </files>
  <action>
    1. Create root `package.json` with npm workspaces (`["client", "server"]`) and scripts: `build`, `dev`, `start`.
    2. Create root `tsconfig.json` base configuration.
    3. Create `server/package.json` with dependencies: `better-sqlite3`, `express`, `zod`, `dotenv`, `cors`, `pino` and devDependencies: `typescript`, `@types/node`, `@types/express`, `@types/better-sqlite3`, `@types/cors`, `tsx`.
    4. Create `server/tsconfig.json` targeting Node 20+, CommonJS or NodeNext, strict mode.
    5. Run `npm install` to install dependencies.
    
    AVOID: Complex build tools or Babel. Simple `tsc` or `tsx` is fastest.
    USE: Ponytail standard - native Node.js APIs, minimal deps.
  </action>
  <verify>
    npm ls
  </verify>
  <done>
    Server dependencies installed cleanly without errors.
  </done>
</task>

<task type="auto">
  <name>Implement SQLite connection, migrations, and Express API server</name>
  <files>
    server/src/config.ts
    server/src/db/connection.ts
    server/src/db/migrations/001_init.sql
    server/src/middleware/auth-guard.ts
    server/src/routes/settings.ts
    server/src/index.ts
  </files>
  <action>
    1. Create `server/src/config.ts` defining port 4747, host `127.0.0.1`, data directories (`data/`, `data/resumes`, `data/uploads`). Ensure data directories are created on boot.
    2. Create `server/src/db/migrations/001_init.sql` matching section 7 of `plan/plan.md`:
       - `settings` table (key/value) seeded with `daily_cap` = 200, `batch_size` = 10, `delay_min_s` = 25, `delay_max_s` = 50, `break_min_s` = 180, `break_max_s` = 300, `window_start` = '19:00', `window_end` = '23:00', `timezone` = 'Asia/Kolkata', `ramp_enabled` = '0'.
       - `gmail_account`, `templates`, `subjects`, `resumes`, `data_lists`, `contacts`, `campaigns`, `recipients`, `send_events`, `queue_state`.
       - Initialize `queue_state` row 1 with status 'idle'.
    3. Create `server/src/db/connection.ts` executing `PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;` and running migrations.
    4. Create `server/src/middleware/auth-guard.ts` generating a session token at startup, validating incoming `X-Session-Token` headers for `/api/*` requests, and restricting origins to `localhost:4747` / `127.0.0.1:4747` (and Vite dev port `5173`). Provide an endpoint `GET /api/session` or deliver token via root page.
    5. Create `server/src/routes/settings.ts` handling `GET /api/settings` and `PUT /api/settings`.
    6. Create `server/src/index.ts` starting Express on `127.0.0.1:4747`.
  </action>
  <verify>
    node -e "const { getDb } = require('./server/src/db/connection'); const db = getDb(); console.log(db.prepare('SELECT * FROM settings').all());"
  </verify>
  <done>
    SQLite initializes with WAL mode, settings table contains daily_cap = 200, and Express server starts cleanly on 127.0.0.1:4747.
  </done>
</task>

## Must-Haves
After all tasks complete, verify:
- [ ] Database file `data/dakiya.db` is created with tables and seeded settings.
- [ ] Server listens strictly on `127.0.0.1:4747`.
- [ ] `GET /api/settings` returns the seeded configuration including daily_cap: "200".

## Success Criteria
- [ ] All tasks verified passing.
- [ ] Atomic commits per task following `feat(phase-1): ...`.

