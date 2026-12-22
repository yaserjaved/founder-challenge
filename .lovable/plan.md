# Full Rebuild: "Would you launch it?" — Runloop Edition

## Summary
Replace the current multi-route experiment with a single-route 4-step survey at `/survey`, a redesigned landing page at `/`, a `/privacy` page, and a 404. Keep Supabase backend. Rebuild design system to spec (cream/forest green, Playfair + Inter, dot progress, no em dashes). All FixFirst → Runloop. New 6-archetype scheme. New DB schema with two flat tables.

## Scope of changes

### Routing (src/App.tsx)
- Routes: `/`, `/survey`, `/privacy`, `*` (404)
- Remove existing per-step routes (Profile, Brief, Measurement, Checks, Archetype, Done, Consent, Disqualified) and admin/share for now (admin kept but not redesigned in this pass — see Open question).

### Design system
- `src/index.css`: cream `#F5F2EE` background, forest `#2D5A4A` primary, Playfair Display headings, Inter body, 8px/24px radii, subtle shadows. HSL tokens.
- `tailwind.config.ts`: register Playfair + Inter, semantic tokens.
- `index.html`: load Playfair Display + Inter from Google Fonts.

### Pages
1. **Landing (`src/pages/Landing.tsx`)** — exact copy from spec, 3 stat cards, "How it works" 4 steps, footer with supervisor link + privacy link.
2. **Survey (`src/pages/Survey.tsx`)** — single page, React state machine for 4 steps, dot progress indicator, fade transitions.
   - **Step 1 — About you**: 8 question groups (age, background, experience, AI frequency, prior AI use, AI trust, ESE×4 in grouped panel, domain familiarity). Validation + scroll-to-error.
   - **Step 2 — The Opportunity**: framing box, full Runloop brief, AI Market Analysis Panel (only if `condition === "ai"`). Random condition assigned on Step 1 → 2 transition. Silent timer.
   - **Step 3 — Your Evaluation**: PU block (3 items, items 1&2 reverse-scored), embedded attention check ("select 2"), DC block (3 items), OA block (3 items), EI block (AI only, 3 items).
   - **Step 4 — Your Archetype**: manipulation check, AI helpfulness (AI only), Submit button → single Supabase insert → fade in archetype reveal with dimension bars, share buttons (LinkedIn, Web Share, Copy, Download PNG via html2canvas), optional email signup (separate table), debrief (condition-specific), withdraw code.
3. **Privacy (`src/pages/Privacy.tsx`)** — full text from spec.
4. **NotFound** — updated copy.

### Components (new, in `src/components/survey/`)
- `DotProgress.tsx` — 4 dots + step label
- `LikertButtons.tsx` — 7 numbered circle buttons, anchors below
- `RadioCard.tsx` — full-width radio cards with selected state
- `RunloopBrief.tsx` — the venture brief content
- `AIPanel.tsx` — the AI Market Analysis Panel
- `ArchetypeReveal.tsx` — result card + dimension bars + share + email + debrief
- `DimensionBar.tsx` — single horizontal bar row

### Logic (`src/experiment/`)
- `archetypes.ts` — rewrite with 6 new archetypes (Pragmatic Executor, Calculated Risk-Taker, Visionary Builder, Pattern Seeker, Cautious Analyst, Intuitive Founder), `classifyArchetype(dims)` first-match-wins.
- `compute.ts` (new) — composite calcs (PU with reverse-scoring of items 1&2, DC, OA, EI, ESE mean, dimensions).
- `submit.ts` (new) — single `submitResponse(data)` → inserts into new `participants` + optionally `giveaway_entries`. Returns gracefully on failure so archetype still shows.
- Remove `SessionProvider`, `persistence.ts`, old types — replace with one local `responseData` state in Survey.tsx.

### Database (Supabase migration)
- New table `participants` (flat, all 40+ columns per spec). RLS: anon INSERT only, no SELECT.
- New table `giveaway_entries` (id, created_at, email). RLS: anon INSERT only.
- Drop or ignore old tables (`covariates`, `responses`, `quality_flags`, old `participants`). I'll **rename** the existing `participants` to `participants_legacy_v1` rather than drop, to preserve any existing data.

### Files removed (no longer used)
- `src/pages/Profile.tsx`, `Brief.tsx`, `Measurement.tsx`, `Checks.tsx`, `Archetype.tsx`, `Done.tsx`, `Consent.tsx`, `Disqualified.tsx`
- `src/components/experiment/*` (replaced by new survey components)
- `src/components/ShareCard.tsx`, `src/experiment/SessionProvider.tsx`, `src/experiment/persistence.ts`

### Files kept
- `src/pages/Admin.tsx` + `supabase/functions/admin-data` — left in place but pointed at new schema in a follow-up (see Open question). For now Admin will read from new `participants` table with all new columns; CSV export updated.

### Dependencies
- Add `html2canvas` for PNG download.

## Open question
The spec doesn't mention `/admin`. Should I:
(a) keep Admin working against the new schema (CSV of new columns), or
(b) remove `/admin` entirely?

I'll proceed with **(a) keep Admin**, lightly updated to the new schema, unless you say otherwise.

## Order of execution
1. Run DB migration (rename old participants, create new tables + RLS).
2. Update design system (`index.css`, `tailwind.config.ts`, `index.html`).
3. Add `html2canvas`.
4. Build new components + pages.
5. Wire `App.tsx` to new routes; delete dead files.
6. Update Admin to new schema.
7. Verify build + smoke-test landing → survey → submit.
