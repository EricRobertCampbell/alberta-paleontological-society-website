# Checklist

## Tests

- [x] Add failing `src/utility/eventSorting.test.ts` for `eventOverlapsDate` and `filterEventsOverlappingDate` (include a same-day start/end fixture like a deadline entry)
- [x] Run that test and confirm it fails before the helpers exist

## Content / utilities

- [x] Add `eventOverlapsDate` and `filterEventsOverlappingDate` in `src/utility/eventSorting.ts`
- [x] Export them from `src/utility/index.ts`
- [x] Point `sortEventsByDate` at `getTodayString()` while editing that file
- [x] Re-run the utility tests and confirm they pass

## UI

- [x] Rewrite `TodaysEvents.astro` as a server-rendered section (no client DOM moves); forward `anchorId`, `sourceSlug`, `sourceTitle`, `isRegistrationDeadline`, `remarkPluginFrontmatter`, and `Content` to `Event`
- [x] Use the shared component on `/events/` (replace inline today block; keep Upcoming duplicates)
- [x] On the home page, build APS + `withRegistrationDeadlines` for today separately from the Next Event candidate filter; render `TodaysEvents` immediately before **Next Event**
- [x] Use the shared component on monthly meetings, field trips, and fossil sorting with each page’s filtered list

## Verification

- [x] Run `npm run test`
- [x] Run `npm run build`
- [x] Browser-check home and at least one listing page for the today section structure (empty vs present depending on fixture dates)

## Delivery

- [x] Commit on `cursor/iss-248-todays-events-7804` and update the pull request into `main`. Do not merge it.
