Status: Done

Approved 2026-12-03 by `/runthrough-feature` after plan review (non-blocking Important Issues folded into this plan). Implementing 2026-12-03. Done 2026-12-03.

# Plan

## Objective

Show events happening today in a consistent server-rendered section on the home page, `/events/`, monthly meetings, field trips, and fossil sorting, using one overlap helper and one listing component. Keep **Next Event** and today/upcoming duplication as specified in the requirements.

Requirements: `.ai/requirements/248-todays-events.md`.

## Scope

- Shared calendar-date overlap helper (and filter) on event date utilities.
- Rewrite `TodaysEvents.astro` as a server-rendered section that renders `Event` cards for overlapping items and hides itself when empty. Forward the `withRegistrationDeadlines` list-item fields to `Event`: `remarkPluginFrontmatter`, `Content`, `anchorId`, `sourceSlug`, `sourceTitle`, `isRegistrationDeadline`.
- Wire that component on home, `/events/`, monthly meetings, field trips, and fossil sorting, each passing its existing host/type-filtered list after `withRegistrationDeadlines`.
- On the home page, build an APS + `withRegistrationDeadlines` pool for today separately from the existing Next Event candidate filter (`start >= now` / `startDate >= today`); do not reuse the Next Event candidate list for today.
- Colocated Vitest coverage for the overlap helper.
- Remove the client-side DOM-moving today script.

## Out of scope

- Calendar day-cell behaviour beyond using the same notion of “today” if untouched.
- Symposium and AGM pages.
- Changing **Next Event** selection or hiding it when something is today.
- Removing today entries from Upcoming on `/events/`.
- API / schema / content file changes.
- Visitor browser timezone.

## Architectural approach

Keep host and type filtering on each page (existing pattern). After `withRegistrationDeadlines`, pass that list into `TodaysEvents`. The component calls `getTodayString()`, filters with the shared overlap helper, sorts with `sortEventsAsc` for stable order matching upcoming lists, and maps to `Event` cards. Empty lists render nothing.

Put `eventOverlapsDate` / `filterEventsOverlappingDate` in `src/utility/eventSorting.ts` next to `getStartDate` / `getEndDate`. Pages and the component must not inline a second overlap rule.

No new content schema or API surface.

## Affected areas

- Utilities (`eventSorting`)
- `TodaysEvents` component
- Home and four event listing pages
- Vitest next to `eventSorting`

## Affected files and modules

- `src/utility/eventSorting.ts`
- `src/utility/eventSorting.test.ts` (new)
- `src/utility/index.ts` (export new helpers)
- `src/components/TodaysEvents.astro`
- `src/pages/index.astro`
- `src/pages/events/index.astro`
- `src/pages/events/monthlymeetings.astro`
- `src/pages/events/fieldtrips.astro`
- `src/pages/events/fossilsorting/index.astro`

## Content / schema changes

None.

## API changes

None.

## UI changes

- Shared “Today’s Events” section (heading + bordered container matching current `/events/` styling) on the five pages when there is at least one eligible event today.
- Home: section immediately before **Next Event**, clearly separate headings.
- Type pages: section before the upcoming list.
- `/events/`: replace the inline today block with the shared component; keep today items in Upcoming.
- Same `Event` card behaviour including registration-deadline cards.

## Utility changes

- `eventOverlapsDate(frontmatter, dateString)` using `getStartDate` / `getEndDate`; missing start → false; missing end → start.
- `filterEventsOverlappingDate(events, dateString)`.
- Optionally point `sortEventsByDate` at `getTodayString()` while editing the file so today logic is not duplicated.

## Testing strategy

TDD: add failing `src/utility/eventSorting.test.ts` before implementing the helpers. Cover single-day hit/miss, multi-day first/middle/last day, datetime date portions, missing end, missing start, and the filter helper. Page wiring has no Astro harness; verify by build/tests and a browser check of the today section when feasible.

## Migration and backwards compatibility

No content migration. Behaviour on `/events/` today section should match the corrected overlap rule (already correct there). Home gains a section that was commented out. Type pages gain a new section only when something is today.

## Security considerations

Reuse `Event.astro`; no new HTML sinks or URL construction beyond existing permalinks.

## Deployment considerations

SSR pages already use process TZ. Production America/Edmonton and development UTC stay as today. No Netlify config change.

## Relevant ADRs and architecture docs

None applicable beyond general Astro SSR + content collections. No ADR required.

## Open questions

None — requirements are resolved.

## Assumptions

- Pages pass pre-filtered events; the component does not need a type/host prop (issue “filter prop” is non-binding).
- Home today pool is APS events after `withRegistrationDeadlines`, filtered by calendar overlap with today (not the Next Event time filter).
- Today section sort order is ascending by start date (`sortEventsAsc`), same as upcoming lists.
