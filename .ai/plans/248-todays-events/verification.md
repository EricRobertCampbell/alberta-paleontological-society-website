# Verification — 248 today’s events

## Tests

- `npx vitest run src/utility/eventSorting.test.ts` — failed first (helpers missing), then passed (8 tests) after implementation.
- `npx vitest run` — 101 tests passed.

## Build

- `npm run build` — succeeded (2026-12-03).

## Browser / HTTP

- Dev server on `http://127.0.0.1:4321` (UTC today `2026-12-03`).
- Home, `/events/`, monthly meetings, field trips, fossil sorting: `TodaysEvents` styles present; no “Today’s Events” heading (no event overlaps today); home still shows **Next Event** (2026-12-06 microfossil sorting).
- Populated today section covered by unit tests; no content event falls on 2026-12-03, so a live filled section was not clicked.
