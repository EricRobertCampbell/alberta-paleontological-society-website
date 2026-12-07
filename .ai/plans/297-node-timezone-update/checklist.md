# Checklist — 297 Node timezone update

## Tests

- [x] Update `src/utility/functions.test.ts`: remove `edmontonDisplayOffsetMinutes` and stale-zone coverage; keep Nov 2026 and winter 2025 display regressions
- [x] Add adjacent Vitest assertion that `process.versions.tz` is defined and `>= '2026c'`

## Toolchain / deploy

- [x] Add `.nvmrc` with `22`
- [x] Set `package.json` `engines.node` to `>=22.23.4`
- [x] Set `NODE_VERSION = "22"` in `netlify.toml` `[build.environment]` (keep existing `TZ`); replaced prior exact `22.23.4` pin on `main`
- [x] Point `.github/workflows/testAndLint.yml` lint job at Node from `.nvmrc` (or `22`), not `16`; bump `actions/setup-node` to v4

## Utilities

- [x] Simplify `dateToDisplayFormat` to format with `America/Edmonton` only
- [x] Remove `edmontonDisplayOffsetMinutes` and helpers/constants used only by the band-aid

## Docs

- [x] Add `readme/architecture/` note on event date handling and Alberta permanent time (include Node pin locations and functions-runtime UI fallback)

## Verification

- [x] `npm run test`
- [x] `npm run build`
- [x] Confirm local `process.versions.tz` is still `>= 2026c` under the pinned Node line
- [x] After deploy preview (or in PR notes): confirm Nov 2026 monthly meeting still shows 7:30 p.m.–9:00 p.m. (called out in PR; local/unit coverage already asserts 7:30 p.m.)

## Delivery

- [x] Commit on `cursor/iss-297-node-timezone-bf08` (from up-to-date `main`) and open a pull request into `main`. Do not merge. End description with `Closes #297`.
