---
phase: 1
plan: 2
wave: 2
gap_closure: false
---

# Plan 1.2: Frontend Shell & Postal Design System

## Objective
Scaffold the React + Vite frontend in `client/`, configure Tailwind CSS using the exact visual reference colors (`#FFBF0B` Turmeric and `#292411` Malt from `ref/`), configure Google Font `Fraunces` for headings and `Inter` for body, and implement the main navigation sidebar and empty page shells.

## Context
Load these files for context:
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- ref/WhatsApp Image 2026-11-04 at 20.37.53.jpeg (TURMERIC #FFBF0B, MALT #292411)
- plan/plan.md (Section 14 UI Design System)

## Tasks

<task type="auto">
  <name>Initialize React + Vite + Tailwind frontend with Fraunces font and Postal Color Tokens</name>
  <files>
    client/package.json
    client/vite.config.ts
    client/tailwind.config.ts
    client/index.html
    client/src/main.tsx
    client/src/App.tsx
    client/src/styles/theme.css
  </files>
  <action>
    1. Initialize React + Vite + TypeScript in `client/`. Install dependencies: `lucide-react`, `react-router-dom`, `@tanstack/react-query`, `clsx`, `tailwind-merge`.
    2. Configure `client/vite.config.ts` with proxy to `http://127.0.0.1:4747` for `/api`.
    3. In `client/index.html`, load Google Fonts: `Fraunces:ital,opsz,wght@0,9..144,400..900;1,9..144,400..900` and `Inter:wght@400;500;600;700` and `JetBrains+Mono:wght@400;500;600`.
    4. Set up `tailwind.config.ts` with custom colors:
       - `turmeric`: `#FFBF0B` (accent / brand yellow)
       - `malt`: `#292411` (surface / cards)
       - `malt-dark`: `#1C190C` (page background)
       - `malt-raised`: `#342E16` (inputs, elevated cards)
       - `imperial`: `#FB3640` (danger / errors)
       - `emerald`: `#4ADE80` (success)
       - `ghost`: `#F7F7FF` (main text)
       - `muted`: `#B8B29A` (subdued text)
       - `border-turmeric`: `rgba(255, 191, 11, 0.16)`
       - font families: `font-display` (Fraunces), `font-sans` (Inter), `font-mono` (JetBrains Mono).
    5. In `client/src/styles/theme.css`, define root CSS custom properties.
  </action>
  <verify>
    npm run --prefix client build
  </verify>
  <done>
    Client builds without errors and font/color tokens are registered.
  </done>
</task>

<task type="auto">
  <name>Implement Postal Navigation Sidebar and Page Layout Shell</name>
  <files>
    client/src/components/Sidebar.tsx
    client/src/components/Layout.tsx
    client/src/pages/Dashboard.tsx
    client/src/pages/Campaigns.tsx
    client/src/pages/Templates.tsx
    client/src/pages/Subjects.tsx
    client/src/pages/Resumes.tsx
    client/src/pages/DataLists.tsx
    client/src/pages/Queue.tsx
    client/src/pages/History.tsx
    client/src/pages/Settings.tsx
  </files>
  <action>
    1. Create `client/src/components/Sidebar.tsx` with Dakiya branding (Fraunces logo with Turmeric postal accent), navigation links with active yellow bar indicator, and status badge for queue state (Idle/Running).
    2. Navigation items: Dashboard, Campaigns, Templates, Subjects, Resumes, Data Lists, Queue, History, Settings.
    3. Create `client/src/components/Layout.tsx` providing dark theme wrapper, top bar with quick status (Today's count, daily limit), and main view area.
    4. Implement placeholder page components for each route with page headers styled in Fraunces serif font.
    5. Connect routes in `client/src/App.tsx` using `react-router-dom`.
  </action>
  <verify>
    npm run --prefix client build
  </verify>
  <done>
    Vite build succeeds and the entire frontend layout compiles cleanly.
  </done>
</task>

## Must-Haves
After all tasks complete, verify:
- [ ] Visual color palette reflects `ref/WhatsApp Image 2026-11-04 at 20.37.53.jpeg` (#FFBF0B Turmeric and #292411 Malt).
- [ ] Heading font uses Fraunces and body font uses Inter.
- [ ] Navigation sidebar renders all 9 app sections and switching routes functions properly.

## Success Criteria
- [ ] All tasks verified passing.
- [ ] Atomic commits per task following `feat(phase-1): ...`.

