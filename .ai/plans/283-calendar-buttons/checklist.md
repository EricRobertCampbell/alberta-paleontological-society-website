# Checklist: 283 calendar buttons

## Tests

- [x] Add failing Vitest coverage in `src/utility/eventCalendarExport.test.ts` for exportability, description assembly, Google URL fields, ICS timed and all-day (exclusive end), and markdown→plain text with links.

## Utilities

- [x] Implement `src/utility/eventCalendarExport.ts` until the new tests pass.

## UI

- [x] Update `Event.astro` to show `location` when set, snapshot note, Google (new tab) and iCal actions when exportable and not a registration-deadline card; style actions like the permalink control.
- [x] Forward `bodyMarkdown` / `event.body` from home, events index, calendar, monthly meetings, field trips, fossil sorting, and stable event pages into `Event.astro`.

## Verification

- [x] Run `npm run test` (via `npx vitest run` on relevant suites; Vitest watch avoided)
- [x] Run `npm run build`
- [x] Spot-check in the browser when available: exportable card shows controls; deadline card and timed-without-end hide them; Google opens in a new tab; iCal downloads. (HTML via curl on dev server; no headed GUI)

## Delivery

- [x] Commit on `cursor/iss-283-calendar-buttons-522e` (or continuation of that issue branch) and update the pull request into `main`. Do not merge it.
