# Findings — 297 Node timezone update

Requirements: `.ai/requirements/297-node-timezone-update.md`

## Problem

Alberta stays on permanent UTC-6. IANA tzdata 2026c models `America/Edmonton` accordingly (temporary model: change at 2026-11-01 02:00 local). Node embeds ICU/tzdata. Hosts with older data still fall back to UTC-7 after that instant, so a stored `19:30-06:00` meeting displays as 6:30 p.m.

## Band-aid in tree

- `src/utility/functions.ts`: `dateToDisplayFormat` reads the IANA Edmonton offset, then `edmontonDisplayOffsetMinutes` forces UTC-6 when the host still reports UTC-7 for post-change instants. Helpers: `readEdmontonOffsetMinutes`, `formatAtOffset`, `formatZonedParts`, `joinDisplayParts`.
- `src/utility/functions.test.ts`: unit tests for `edmontonDisplayOffsetMinutes`; `generateEventDateTimeString` regression for Nov 2026 and winter 2025; `withStaleEdmontonZoneData` stubs `America/Edmonton` as `America/Phoenix` to simulate stale data.
- Exported from `functions.ts` only (`edmontonDisplayOffsetMinutes`); not re-exported from `src/utility/index.ts`.
- Call sites of `generateEventDateTimeString`: `Event.astro`, `Announcement.astro`.

## Node / deploy today

- `netlify.toml` on current `main`: `TZ='America/Edmonton'` and `NODE_VERSION = '22.23.4'` (partial upgrade already landed; band-aid still present).
- No `.nvmrc`, `.node-version`, or `package.json` `engines` on `main` before this work.
- Local agent Node: `22.23.5`, `process.versions.tz` = `2026e` (already correct without the band-aid).
- `.github/workflows/testAndLint.yml` on `main`: lint job uses `setup-node@v1` with `node-version: "22.23.4"`. Test job is commented out.
- Production Netlify Node / tz unknown (stakeholder). Issue #297 asserted Netlify lacked Alberta rules; exact pin on `main` may already fix build Node, but the band-aid and full alignment (repo/CI/guard/docs) were incomplete.

## Netlify Node pinning (docs, Oct 2026)

Build version precedence: `.nvmrc` / `.node-version` / `NODE_VERSION` env / UI. Files override UI.

Functions runtime: typically inherits the build Node version when that version is a valid, non-soon-deprecated AWS Lambda Node runtime. Override via `AWS_LAMBDA_JS_RUNTIME` (e.g. `nodejs22.x`) **only** through Netlify UI / CLI / API — **not** `netlify.toml`.

Default build image Node is currently 24 in Netlify docs; sites may still be pinned to an older image default.

## Target Node choice (for decisions.md)

Node **22** LTS is enough: official builds from ~22.23.4 ship tzdata 2026e; 2026c+ is the Edmonton bar. Pin major `22` via `.nvmrc` so Netlify nvm installs current 22.x. `engines.node` = `>=22.23.4` guards local/CI against older 22 patches that lack Alberta rules. Node 24 also works; 22 matches the agent env and remains a valid Lambda runtime (`nodejs22.x`).

## Architecture docs

- `readme/architecture/` has only README + TEMPLATE; no event-date topic yet (requirements ask for one).
- ADR index mentions timezone strategy as an example topic; no timezone ADR exists.
- `netlify.toml` TZ and `npm run dev` with `TZ=UTC` remain relevant for “today” calendar-date behaviour vs display formatting.

## Related history

- PR #284: introduced the band-aid.
- Issue #297: upgrade Node, remove band-aid.
- Issue #51: broader “sort out time display” — out of scope.

## Tests to keep vs remove

Keep: `generateEventDateTimeString` shows Nov 2026 meeting at 7:30–9:00 p.m.; winter 2025 meeting at 7:30–9:00 p.m.

Remove with band-aid: `edmontonDisplayOffsetMinutes` suite; stale-zone wrapper test.

Add: assert runtime `process.versions.tz` is defined and `>= '2026c'` (IANA letter ordering within the same year works for a/b/c/d/e).

## Risks

- If Netlify functions do not inherit build Node 22 (invalid/deprecated runtime path), SSR could stay on a fallback with stale tzdata even after `.nvmrc`. Mitigation: document verifying deploy Node/tz; note UI `AWS_LAMBDA_JS_RUNTIME=nodejs22.x` if inheritance fails. Cannot set that variable from the repo.
- Lexicographic `tz >= '2026c'` fails for a future `2027a` vs `2026c`? `'2027a' > '2026c'` is true — OK. Year rollover is fine. Undefined `tz` must fail the check.
