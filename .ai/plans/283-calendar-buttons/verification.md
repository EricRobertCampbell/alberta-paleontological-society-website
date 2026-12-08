# Verification: 283 calendar buttons

## Commands

- `npx vitest run src/utility/eventCalendarExport.test.ts` — 19 passed (TDD: failed before module existed, then passed).
- `npx vitest run src/utility/eventCalendarExport.test.ts src/utility/registrationDeadline.test.ts` — 39 passed.
- `npm run build` — succeeded (2026-12-07).
- `npm run dev -- --host 127.0.0.1 --port 4321` — used for HTML spot-checks.

## Browser / HTML spot-checks (dev server)

- `/events/stable/2026-12-11-monthlymeeting`: shows location “Calgary, Alberta”, snapshot note, “Add to Google Calendar” (`target="_blank"` `rel="noopener noreferrer"`), “Add to iCal” with `download="…ics"` and `data:text/calendar` href.
- `/events/stable/2026-02-17-rtmp-job-applications` (timed `start`, no `end`): no calendar action links.
- `/events/` and `/events/calendar`: exportable cards include Google/iCal controls; locations render when set.
- ICS download uses Blob-free server-rendered `data:` URI; UID pattern `aps-event-{slug}@albertapaleo.org`.

## Not verified in headed browser

Keyboard focus order and actual Google Calendar save / Apple Calendar import were not exercised in a GUI browser in this environment; markup and unit tests cover the contracts.
