Status: Done

Reviewed 2026-12-07. Approved 2026-12-07 by `/runthrough-feature` (non-blocking plan review). Implementing 2026-12-07. Done 2026-12-07.

# Plan

## Objective

Pin Node.js 22 (tzdata 2026c+) for Netlify build and SSR/functions, the repo, and CI; remove the Alberta permanent-UTC-6 display band-aid; add a tzdata guard test and a short architecture note. Event clock times after 1 November 2026 stay correct without the workaround.

Requirements: `.ai/requirements/297-node-timezone-update.md`  
Issue: [#297](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/297)

## Scope

- Pin Node 22 via `.nvmrc`, `package.json` `engines`, and `NODE_VERSION` in `netlify.toml`
- Align GitHub Actions lint to that Node line (and bump `actions/setup-node` to v4 on the same job)
- Simplify `dateToDisplayFormat` to format with `America/Edmonton` only; delete `edmontonDisplayOffsetMinutes` and helpers used only by the band-aid
- Update adjacent Vitest tests: remove band-aid/stale-zone coverage; keep display regressions; add tzdata ≥ 2026c check
- Add `readme/architecture/` note on event dates / Alberta permanent time
- Implementation branch from `main`, PR into `main`, do not merge

## Out of scope

- Broader timezone cleanup (issue #51)
- Event content or authoring changes
- Client-only browser timezone fixes (e.g. Fossil Friday)
- Setting `AWS_LAMBDA_JS_RUNTIME` in Netlify UI (cannot be done from the repo; document as deploy verification / fallback)
- Merging the PR

## Architectural approach

1. **One Node line everywhere.** `.nvmrc` contains `22`. Netlify reads it for the build; functions typically inherit a valid Lambda Node 22 runtime. `netlify.toml` also sets `NODE_VERSION = "22"` next to existing `TZ`. `package.json` `"engines": { "node": ">=22.23.4" }` documents the minimum patch known to ship Alberta-capable tzdata on the 22 line. CI uses `node-version-file: '.nvmrc'` (or `22`).

2. **Trust ICU after the pin.** With current tzdata, `dateToDisplayFormat` returns `joinDisplayParts(formatZonedParts(parsedDate, locale, 'America/Edmonton'), ...)`. No offset rewrite. Delete `edmontonDisplayOffsetMinutes`, `readEdmontonOffsetMinutes`, `formatAtOffset`, and band-aid constants/comments.

3. **Guard.** Adjacent Vitest asserts `process.versions.tz` is present and `>= '2026c'` so a downgrade fails tests before wrong clock times ship.

4. **Document.** New architecture doc describes: stored offsets, `America/Edmonton` display, permanent UTC-6 / tzdata 2026c+, Node pin locations, `TZ` for process “today”, and that `AWS_LAMBDA_JS_RUNTIME` is UI-only if functions ever diverge.

## Affected areas

- Deploy / toolchain: Netlify, CI, package engines
- Utilities: event datetime display formatting
- Docs: architecture
- Tests: `functions.test.ts`

No content schema, API contract, or UI component structure changes.

## Affected files and modules

- `.nvmrc` (new)
- `package.json` (`engines`)
- `netlify.toml` (`NODE_VERSION`)
- `.github/workflows/testAndLint.yml`
- `src/utility/functions.ts`
- `src/utility/functions.test.ts`
- `readme/architecture/event-dates-and-timezones.md` (new; name may vary)
- Plan artifacts under `.ai/plans/297-node-timezone-update/`
- Requirements already at `.ai/requirements/297-node-timezone-update.md` (include on the implementation branch if not yet on `main`)

## Utility changes

Simplify `dateToDisplayFormat` to native `America/Edmonton` formatting. Keep `formatZonedParts` / `joinDisplayParts` if still used. Stop exporting `edmontonDisplayOffsetMinutes`.

## Testing strategy

TDD order:

1. Adjust `functions.test.ts`: drop `edmontonDisplayOffsetMinutes` and stale-zone tests; keep Nov 2026 and winter 2025 `generateEventDateTimeString` expectations; add failing/guard test for `process.versions.tz >= '2026c'` (passes on current agent Node; fails on stale runtimes).
2. Remove band-aid from `functions.ts`; re-run tests — display regressions stay green when tzdata is current.
3. `npm run test`; `npm run build` after Node pin files are in place.

## Migration and backwards compatibility

No content migration. Developers on Node &lt; 22.23.4 should upgrade (engines). Netlify redeploy picks up `.nvmrc` / `NODE_VERSION`.

## Security considerations

None material. No new user input, URLs, or secrets.

## Deployment considerations

- After merge, confirm deploy log Node version is 22.x and, if possible, that SSR still shows Nov 2026 meeting at 7:30 p.m.
- If functions runtime does not inherit build Node, set `AWS_LAMBDA_JS_RUNTIME=nodejs22.x` in the Netlify UI and redeploy (documented in architecture note; not automatable from `netlify.toml`).

## Relevant ADRs and architecture docs

- No existing timezone ADR. New architecture note under `readme/architecture/` (requirements).
- Keep `TZ=America/Edmonton` in `netlify.toml`; do not remove it as part of this work.

## Open questions

None blocking. Stakeholder: any Node with tzdata 2026c+; pin build + functions + repo + CI.

## Assumptions

- Node 22 LTS with `.nvmrc` `22` yields a Netlify build whose functions inherit Node 22 and ship tzdata ≥ 2026c on current official builds.
- Minimum `engines` patch `22.23.4` is sufficient documentation of the Alberta-capable floor on the 22 line.
- Lexicographic compare of IANA tz version strings (`'2026e' >= '2026c'`) is adequate for the guard test.
