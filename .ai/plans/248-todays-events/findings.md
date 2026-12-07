# Findings — 248 today’s events

Research notes for implementing `.ai/requirements/248-todays-events.md`.

## Requirements summary

Show events whose date range includes the site’s local “today” on:

- Home page (`/`), in addition to unchanged **Next Event**
- `/events/`
- `/events/monthlymeetings`
- `/events/fieldtrips`
- `/events/fossilsorting`

Use one shared server-rendered listing and one shared date-overlap helper. Keep today entries also under Upcoming on `/events/`. Include registration-deadline derived entries where those pages already list them. Empty today sections are omitted.

## Relevant files

| Area                     | Path                                          | Notes                                                                                                                                              |
| ------------------------ | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Requirements             | `.ai/requirements/248-todays-events.md`       | Resolved; no open questions                                                                                                                        |
| Broken / unused today UI | `src/components/TodaysEvents.astro`           | Client script moves DOM nodes; wrong overlap test; cannot populate home alone                                                                      |
| Working today section    | `src/pages/events/index.astro`                | Server-rendered; APS + `withRegistrationDeadlines`; inline today string and overlap filter; duplicates under Upcoming; has `.todays-events` styles |
| Home                     | `src/pages/index.astro`                       | `TodaysEvents` import commented out; `selectNextEvent` + APS filter + deadlines                                                                    |
| Monthly meetings         | `src/pages/events/monthlymeetings.astro`      | APS + `type === 'Monthly Meeting'` + deadlines; no today section                                                                                   |
| Field trips              | `src/pages/events/fieldtrips.astro`           | Non-external + `Field Trip` + deadlines; no today section                                                                                          |
| Fossil sorting           | `src/pages/events/fossilsorting/index.astro`  | Non-external + `Fossil Sorting` + deadlines; no today section                                                                                      |
| Event card               | `src/components/Event.astro`                  | Already renders deadline cards via props                                                                                                           |
| Date helpers             | `src/utility/eventSorting.ts`                 | `getStartDate`, `getEndDate`, `sortEventsByDate`, `sortEventsAsc`                                                                                  |
| Today string             | `src/utility/functions.ts` → `getTodayString` | Process TZ calendar date                                                                                                                           |
| Deadlines                | `src/utility/registrationDeadline.ts`         | `withRegistrationDeadlines` sets derived `startDate`/`endDate` to deadline calendar day                                                            |
| Host filters             | `src/utility/filters.ts`                      | `filterAPSEvents`, `filterExternalEvents`                                                                                                          |
| Barrel                   | `src/utility/index.ts`                        | Exports sorting helpers and `getTodayString`                                                                                                       |
| Adjacent test pattern    | `src/utility/registrationDeadline.test.ts`    | Colocated `.test.ts` next to module                                                                                                                |
| Prior plan (related)     | `.ai/plans/266-event-registration-deadline/`  | Explicitly left enabling `TodaysEvents` out of scope                                                                                               |

## How “today” works today

- Production: `TZ=America/Edmonton` (`netlify.toml`). Dev: `TZ=UTC` (`package.json` `dev`).
- `getTodayString()` and `sortEventsByDate` both build `YYYY-MM-DD` via `getTimezoneOffset` (same idea; duplicated).
- `/events/` overlap: `todayString >= startDate && todayString <= endDate` with start/end from `startDate`/`start` and `endDate`/`end`.
- `TodaysEvents` client filter is inverted for multi-day events: `startDate >= today && endDate <= today`.
- An event that is “today” also has `endDate >= today`, so it is already in `upcomingEvents` when that split is used.

## Registration deadlines

`withRegistrationDeadlines` appends a derived list item whose frontmatter start/end calendar dates are the deadline’s calendar day. Filtering with the same start/end overlap rule therefore includes deadline entries on the deadline day without special cases, as long as the page runs `withRegistrationDeadlines` before the today filter (all target pages already do, or home can).

Private `eventOverlapsRange` in `registrationDeadline.ts` is range-vs-range for the API. Do not reuse it for single-day “is this date inside the event”; add a dedicated helper on `eventSorting` using `getStartDate` / `getEndDate`.

## Page filter patterns to preserve

- Home / `/events/`: APS only (`!host || host === APS`).
- Monthly meetings: APS + `Monthly Meeting`.
- Field trips / fossil sorting: exclude external hosts + matching `type`.
- Pages already apply host/type filters, then `withRegistrationDeadlines`, then sort. Today listing should receive that same post-filter list (or equivalent), not re-fetch raw collection with different rules.

## UI patterns

- Heading: “Today’s Events” on `/events/`.
- Event cards: same `Event` props as other lists (`id`/`anchorId`, `frontmatter`, `last`, `showPermalink`, `slug`/`sourceSlug`, deadline flags, `Content` slot).
- Empty: conditional render when `length > 0` (no empty section).
- Visual: `/events/` uses bordered `.todays-events` box. Move that into the shared component so all pages match.
- Home: keep **Next Event** selection via `selectNextEvent` unchanged; place Today’s Events as its own section clearly separate (immediately before **Next Event** is the clearest pairing).

## Architecture / ADRs

- `readme/architecture/` has only README/TEMPLATE — no event-specific architecture doc.
- ADRs: only release-please; none constrain this change.
- Site is Astro SSR (`output: 'server'`). Listing pages are request-rendered; `getTodayString()` is correct at request time. No prerender concern for these pages.
- No API or content-schema change required.

## Tests

- No existing `eventSorting` tests.
- Colocate `src/utility/eventSorting.test.ts` (same pattern as `registrationDeadline.test.ts`).
- Cover overlap helper: single-day match/miss, multi-day first/middle/last, missing end (= start), datetime `start`/`end` date portion, empty start → false, filter helper returns only overlapping items.
- No Astro render harness; page wiring stays thin.

## Reusable code

- Prefer extending `eventSorting.ts` rather than a new utility module for the overlap check.
- Prefer rewriting `TodaysEvents.astro` in place over a new component name so the home import path stays meaningful.
- Type filtering: pages pass already-filtered events. A component `type` prop is unnecessary; the issue’s “filter prop” was recorded as non-binding in requirements.

## Constraints and risks

- Do not change Next Event selection.
- Do not remove today items from Upcoming on `/events/`.
- Do not use browser timezone.
- Removing client DOM mutation from `TodaysEvents` is required; leaving the old script would fail the home page.
- Home currently builds its APS+upcoming candidate list only for Next Event; today needs the APS+deadlines list filtered by overlap with today (not only `start >= now`), so multi-day events already in progress still show.

## Potential problems

1. Home Next Event filter uses `start >= now` for timed events, which drops an in-progress multi-day event from Next Event candidates — that is existing behaviour and out of scope. Today’s section must still include those events via calendar-date overlap.
2. `sortEventsByDate` duplicates `getTodayString` logic; while editing `eventSorting.ts`, switching it to `getTodayString()` avoids drift (small, in-scope cleanup).
3. Fossil-sorting page has debug `console.log` noise unrelated to this feature — leave alone unless it blocks verification.
