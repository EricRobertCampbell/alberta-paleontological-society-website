# Checklist

## Tests

- [ ] Add failing `src/utility/eventSorting.test.ts` for `eventOverlapsDate` and `filterEventsOverlappingDate`
- [ ] Run that test and confirm it fails before the helpers exist

## Content / utilities

- [ ] Add `eventOverlapsDate` and `filterEventsOverlappingDate` in `src/utility/eventSorting.ts`
- [ ] Export them from `src/utility/index.ts`
- [ ] Point `sortEventsByDate` at `getTodayString()` while editing that file
- [ ] Re-run the utility tests and confirm they pass

## UI

- [ ] Rewrite `TodaysEvents.astro` as a server-rendered section (no client DOM moves)
- [ ] Use the shared component on `/events/` (replace inline today block; keep Upcoming duplicates)
- [ ] Use the shared component on the home page before **Next Event**, with APS + deadlines list
- [ ] Use the shared component on monthly meetings, field trips, and fossil sorting with each page’s filtered list

## Verification

- [ ] Run `npm run test`
- [ ] Run `npm run build`
- [ ] Browser-check home and at least one listing page for the today section structure (empty vs present depending on fixture dates)

## Delivery

- [ ] Commit on `cursor/iss-248-todays-events-7804` and update the pull request into `main`. Do not merge it.
