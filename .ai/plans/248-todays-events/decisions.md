# Decisions — 248 today’s events

## Decision: Overlap helpers live in `eventSorting.ts`

**Alternatives:** new `todaysEvents.ts`; put overlap next to private API range helper in `registrationDeadline.ts`.

**Choice:** extend `eventSorting.ts` beside `getStartDate` / `getEndDate`.

**Why:** single-day “date inside event range” is the same calendar-date vocabulary those helpers already own. API range overlap is a different problem and stays private to registration deadlines.

## Decision: Pages pass pre-filtered events; no type prop on `TodaysEvents`

**Alternatives:** component accepts `type` / `host` filter props as the issue suggested.

**Choice:** each page filters as it does today, then passes the list into the component.

**Why:** requirements mark the filter prop as non-binding; pages already own host/type rules. Duplicating those rules inside the component would drift.

## Decision: Rewrite `TodaysEvents.astro` in place

**Alternatives:** new component name; leave the client script and add a second component.

**Choice:** replace the existing file with the server-rendered implementation.

**Why:** requirements forbid the client DOM approach; keeping the name matches the home import and the issue language.

## Decision: Home today section sits immediately before **Next Event**

**Alternatives:** restore the old comment site (before announcements); place after Next Event.

**Choice:** render Today’s Events just above Next Event.

**Why:** requirements ask for clear separation of “happening today” vs “next up”; pairing the two event sections with distinct headings does that without changing Next Event selection.

## Decision: Sort today’s events with `sortEventsAsc`

**Alternatives:** preserve input order; sort descending.

**Choice:** ascending by start date.

**Why:** matches upcoming lists on the same pages so order feels consistent when an event appears in both Today and Upcoming.

## Decision: Use `getTodayString()` inside `sortEventsByDate` while touching the file

**Alternatives:** leave the duplicated offset logic alone.

**Choice:** call `getTodayString()`.

**Why:** small, same-file consistency; reduces the chance the two “today” strings diverge later.

## Assumption: Home today pool ignores the Next Event time filter

Home Next Event candidates require `start >= now` for timed events. Today’s section instead includes any APS (+ deadline) entry whose calendar range includes today, including an in-progress multi-day event. This matches the requirements’ calendar-date definition and is recorded so implementers do not reuse the Next Event filter for today.

## Decision: `/runthrough-feature` approved the plan after review

**Choice:** Treat the 2026-12-03 plan review recommendation of approve as approval; fold the two Important Issues into `plan.md` / `checklist.md` before coding.

**Why:** Runthrough autonomy override; issues were non-blocking documentation gaps, not product unknowns.
