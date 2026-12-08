Status: Done

Reviewed 2026-12-07. Approved 2026-12-07 by `/runthrough-feature` after a non-blocking plan review (`plan-review.md` recommendation: approve). Implementing 2026-12-07. Done 2026-12-07.

# Plan

## Objective

Let visitors add a normal APS event card to Google Calendar or download an iCal `.ics` snapshot from the shared event card, with location on the card when set, without syncing later website edits.

Requirements: `.ai/requirements/283-calendar-buttons.md`.

## Scope

- Shared export helpers (exportability, plain-text description, Google TEMPLATE URL, ICS text).
- `Event.astro`: location display, snapshot note, Google + iCal actions (hidden for deadline cards and non-exportable timing).
- Wire `event.body` into every page that renders `<Event>` so the export description can use the full body.
- Vitest coverage adjacent to the new utility module.

## Out of scope

- Live/subscribed calendars, Google API/OAuth, scraping times or venues from markdown.
- Buttons on calendar day-grid chips or registration-deadline cards.
- Requiring a stable event URL in the description.
- Default duration for timed `start` without `end` (buttons stay hidden).
- Enabling `TodaysEvents` on the home page.
- Events API contract changes.
- Backfilling frontmatter.

## Architectural approach

Keep all machine-readable export rules in `src/utility/eventCalendarExport.ts`. Pages keep rendering `<Content />` in the slot for on-page HTML, and additionally pass `bodyMarkdown={event.body}` (or the forwarded field on list items) into `Event.astro`. The card computes plain text, Google href, and ICS download only when `!isRegistrationDeadline` and timing is exportable.

Google opens in a new tab via `target="_blank"` and `rel="noopener noreferrer"`. iCal uses a same-card download of a generated `.ics` (Blob or equivalent), not a webcal subscription.

Do not overload `generateEventDateTimeString` for machine formats. Reuse `splitIsoString` / string `YYYY-MM-DD` arithmetic for exclusive all-day ends so date-only exports do not shift with process `TZ`.

## Affected areas

- Utilities and Vitest
- `Event.astro` UI
- Event listing / stable / home pages that map collection entries into `<Event>`

## Affected files and modules

- `src/utility/eventCalendarExport.ts` (new)
- `src/utility/eventCalendarExport.test.ts` (new)
- `src/components/Event.astro`
- `src/pages/index.astro`
- `src/pages/events/index.astro`
- `src/pages/events/calendar.astro`
- `src/pages/events/monthlymeetings.astro`
- `src/pages/events/fieldtrips.astro`
- `src/pages/events/fossilsorting/index.astro`
- `src/pages/events/stable/[slug].astro`
- Optional small shared mapper if it removes duplicated `{ ...rendered, slug, id, bodyMarkdown: event.body }` without over-abstracting

## Content / schema changes

None. `location` and `detailsLink` already exist on the schema.

## API changes

None.

## UI changes

On a normal exportable event card:

- Show `location` when frontmatter has it (near the time line).
- Show “Add to Google Calendar” and “Add to iCal” at permalink-like secondary weight.
- Show a short note that the calendar entry is a snapshot and will not update if the website event changes.
- Google opens in a new tab with a prefilled TEMPLATE event.
- iCal downloads a usable `.ics`.

Hide both actions and the snapshot note when `isRegistrationDeadline` is true, or when timed `start` exists without `end`. Date-only events without `endDate` still show the actions.

Do not change calendar day chips. Keep existing on-page `detailsLink` paragraph.

## Utility changes

`eventCalendarExport.ts` (names can vary; behaviour cannot):

- `isEventTimingExportable(frontmatter)` — timed needs `start`+`end`; date-only needs `startDate`.
- `markdownToPlainText(markdown)` — full body as readable plain text (keep link URLs).
- `buildCalendarDescription({ bodyMarkdown, detailsLink })` — plain body; append `detailsLink` only when set.
- `buildGoogleCalendarUrl(input)` — TEMPLATE URL with title, dates/times, location, details.
- `buildIcsCalendar(input)` — `VCALENDAR` / `VEVENT` with proper escaping, folding as needed, timed or all-day (`VALUE=DATE`, exclusive end).

## Testing strategy

TDD: write failing Vitest cases in `eventCalendarExport.test.ts` first for:

- Exportability matrix (timed with/without end; date-only with/without endDate).
- Description: full body; detailsLink included only when present; no invented stable URL.
- Timed Google/ICS preserve frontmatter offsets / local clock fields.
- Date-only all-day ICS exclusive end (+1 day) without timezone shift.
- Markdown links become plain text that still contains the URL.
- Registration-deadline-shaped frontmatter is irrelevant at the utility layer; UI gating is separate (document in checklist; optional light component check via build).

Then implement the utility, then wire `Event.astro` and pages. Run `npm run test` and `npm run build`.

## Migration and backwards compatibility

Additive UI only. Existing cards without `location` look as today aside from new actions when exportable. No content migration.

## Security considerations

- Google URL is `https://calendar.google.com/...` with encoded query params; do not inject unsanitized HTML into the page from markdown in the export controls.
- External Google link uses `rel="noopener noreferrer"`.
- ICS text must escape `TEXT` values (`\\`, `;`, `,`, newlines) so calendar apps parse safely.
- Do not introduce `atms.alberta.ca` links.

## Deployment considerations

Netlify `TZ=America/Edmonton` vs local `TZ=UTC` must not change date-only export calendar dates. Timed exports use the offset written in frontmatter.

## Relevant ADRs and architecture docs

None specific. Release-please ADR unaffected. No architecture topic doc exists for events yet; skip inventing one unless invariants need documenting after implementation (unlikely for this UI feature).

## Open questions

None that block implementation. Past-event label wording decided in `decisions.md` (same labels).

## Assumptions

See `decisions.md`. Requirements file assumptions about TEMPLATE/ICS remain non-binding on exact URL shape beyond visitor-facing behaviour.
