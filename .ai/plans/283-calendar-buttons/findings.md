# Findings: 283 calendar buttons

Requirements: `.ai/requirements/283-calendar-buttons.md`.

## Relevant files

- `src/components/Event.astro` — shared event card; slot for body; renders `detailsLink`; does not show `location`; accepts `isRegistrationDeadline`.
- `src/components/EventCalendar/EventCalendarDayCell.astro` — day-grid chips only; no `Event.astro`; out of scope for buttons.
- `src/content/config.ts` — `EventFrontmatter` includes optional `location`, `detailsLink`, timed/`startDate` fields.
- `src/utility/dates.ts` — `splitIsoString`, `formatDateString` (date-only without `Date` UTC pitfalls).
- `src/utility/functions.ts` — `generateEventDateTimeString` for display only; America/Edmonton display helpers.
- `src/utility/eventSorting.ts` — `getStartDate` / `getEndDate` for calendar dates.
- `src/utility/registrationDeadline.ts` — `withRegistrationDeadlines`; synthetic deadline cards omit `location` / `detailsLink` / body.
- Pages that render `<Event>`: `src/pages/index.astro`, `src/pages/events/index.astro`, `src/pages/events/calendar.astro`, `src/pages/events/monthlymeetings.astro`, `src/pages/events/fieldtrips.astro`, `src/pages/events/fossilsorting/index.astro`, `src/pages/events/stable/[slug].astro`.
- `src/components/TodaysEvents.astro` — imports `Event` but does not currently render it; home has it commented out.

## Body text availability

`Event.astro` only receives the body via the default slot (`<Content />`). Collection entries from `getCollection('events')` expose `event.body` (raw markdown). Current page mappers do `const rendered = await event.render(); return { ...rendered, slug, id }` and drop `body`. Export needs that string (or a plain-text conversion) passed in as a prop.

Deadline cards from `withRegistrationDeadlines` do not carry the underlying markdown body on the synthetic list item; buttons are hidden on those cards anyway.

Talk bodies rendered under `Talk.astro` are separate from the event markdown file and are not part of the export description.

## Dates and exportability

- Timed exportable: both `start` and `end` present.
- Timed not exportable: `start` without `end` (example: `src/content/events/2026-02-17-rtmp-job-applications.md`).
- Date-only exportable: `startDate` present; missing `endDate` means a single all-day day (same as display helpers).
- Timed ISO strings already include America/Edmonton offsets; preserve them in Google/`ICS` without reinterpreting via process `TZ`.
- Date-only values must stay on the written `YYYY-MM-DD` (use string date math, not `new Date('YYYY-MM-DD')`).
- iCal all-day `DTEND` is exclusive: day after inclusive end (or after sole `startDate`).

Dev uses `TZ=UTC`; Netlify sets `TZ=America/Edmonton`. Export helpers must not depend on process timezone for date-only fields.

## Existing calendar export code

None. No Google TEMPLATE builders, no `.ics` generators, no webcal routes.

## Location and detailsLink

- `location`: in schema and many content files; never rendered on the card today.
- `detailsLink`: rendered after the slot as “For more details, see {url}.” Keep that behaviour; also append the URL to the exported description when set.

## Tests

Vitest colocated next to utilities (`src/utility/*.test.ts` and some `src/utility/__tests__/`). Prefer `src/utility/eventCalendarExport.test.ts` beside a new module.

## Architecture / ADRs

- `readme/architecture/` has no topic docs yet.
- ADR 0001 is release-please only; no calendar ADR needed.
- `astro.config.mjs` has no `site` property. Requirements reject requiring a stable URL in the description.

## UI patterns to reuse

- Permalink control on `Event.astro` (`.permalink-button`) for secondary visual weight.
- Open external links with `rel="noopener noreferrer"`; Google opens in a new tab (`target="_blank"`).

## Potential problems

1. Full body in a Google Calendar TEMPLATE query string can hit browser URL length limits on long events. Prefer still putting the full text; record the risk. ICS via `data:` URL has the same class of limit — prefer a downloadable `href` built from a Blob in a tiny script, or a same-origin `data:` URI for typical bodies.
2. Wiring `event.body` through every listing page is repetitive; a small mapper helper reduces drift.
3. Markdown → plain text has no existing helper; links should remain readable (include the URL).
4. Registration-deadline synthetic frontmatter can look “timed” with both `start` and `end` set to the deadline; the `isRegistrationDeadline` prop must remain the gate that hides buttons.
