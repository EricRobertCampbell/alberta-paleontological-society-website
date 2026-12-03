# Requirements

## Objective

Visitors see events happening today, presented the same way, on the home page, the main events page, and the type-specific event listing pages. Each type page shows only today’s events of that type.

## Background

Public visitors look for “what is on today” when deciding whether to attend a meeting, field trip, or fossil-sorting session. The surfaces involved today are:

- The home page (`/`) shows announcements, Fossil Friday, and a single **Next Event** (APS only; external hosts omitted). `TodaysEvents` is imported and commented out. That component does not render events on its own: client script looks for other `section[data-type="event"]` nodes on the same page and moves ones it thinks are today into a hidden “Today’s Events” section. On the home page there is no such list to move, so enabling the comment alone would not show today’s events.
- `/events/` already has a server-rendered **Today’s Events** section for APS events whose date range includes today. The same events also remain under **Upcoming Events**. External events are omitted.
- `/events/monthlymeetings`, `/events/fieldtrips`, and `/events/fossilsorting` list upcoming (and for field trips and fossil sorting, past) events of that type. None of them has a today’s-events section.
- `/events/calendar` marks the current calendar day in the grid. It does not use a “Today’s Events” listing like the pages above.
- Symposium and AGM pages are year-specific programme pages, not the same upcoming/past listing pattern.

“Today” elsewhere on the site is the process local calendar date via `getTodayString()`: `America/Edmonton` in production (`netlify.toml`) and `UTC` in development (`package.json` `dev` script). `/events/` currently builds that string the same way in its frontmatter. The unused `TodaysEvents` client script instead uses the visitor’s browser timezone and a different date comparison (`startDate >= today && endDate <= today`), which only matches single-day events that fall exactly on today and misses multi-day events that span today. `/events/` correctly treats an event as today when `today` is between start and end inclusive.

Event types in the collection include Monthly Meeting, Field Trip, Fossil Sorting, Symposium, External, and a special joint-meeting type. Type listings already filter by `type` and APS/external host rules.

Issue: [#248](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/248).

## Functional Requirements

1. **Requested.** Events happening today are shown on the home page, the main events page, and the type-specific event listing pages, in a consistent fashion.
2. **Requested.** A type-specific page shows only today’s events that belong on that page (for example, the monthly meetings page shows only monthly meetings happening today).
3. **Implied.** “Happening today” means the site’s local calendar date falls on or between the event’s start and end calendar dates, inclusive. Multi-day events that include today count as today’s events.
4. **Implied.** “Today” uses the same local calendar date the rest of the event listings already use: America/Edmonton in production and UTC in development. It does not use the visitor’s browser timezone.
5. **Implied.** Consistency means the same section purpose and heading sense (“Today’s Events” or an equivalent clear today label), the same event-card presentation visitors already see for events on those pages, and the same empty behaviour: when there are no matching events today, the today section is not shown.
6. **Implied.** Host and type visibility follow each page’s existing rules. The home page and `/events/` omit external events. A type page applies its existing type filter and host rules to today’s events as well as to its other lists.
7. **Implied.** `/events/` keeps a today’s section; it is brought in line with the shared consistent behaviour rather than left as a one-off.
8. **Implied.** The monthly meetings, field trips, and fossil-sorting listing pages are in scope for the type-filtered today section. They are the existing type listing pages that match the issue’s monthly-meetings example and “&c.”

## Non-functional Requirements

1. Which events count as today must not change between development and production solely because of how a date string is parsed; a date-only range stays on its written calendar dates.
2. Today’s section must not depend on client-side moving of event markup from elsewhere on the page.

## Business Rules

1. An event is “today” when the local calendar today string is greater than or equal to the event’s start calendar date and less than or equal to its end calendar date. A missing end date is treated as the start date.
2. Pages that already hide external events continue to hide them in the today section.
3. A type page’s today section only includes events that page would already be allowed to list by type and host.
4. When there are no matching events today, visitors do not see an empty today section.

## Acceptance Criteria

1. On a day when at least one APS event’s date range includes today, the home page shows that event (or those events) under a today heading, using the same event-card presentation used for events elsewhere on these pages.
2. On a day when no APS event includes today, the home page does not show a today section.
3. On `/events/`, APS events whose range includes today appear under Today’s Events; external events do not.
4. On `/events/monthlymeetings`, only monthly meetings whose range includes today appear in that page’s today section.
5. On `/events/fieldtrips`, only field trips (under that page’s existing host rules) whose range includes today appear in that page’s today section.
6. On `/events/fossilsorting`, only fossil-sorting events (under that page’s existing host rules) whose range includes today appear in that page’s today section.
7. A multi-day APS event that started before today and ends on or after today appears in the today section on the pages where it is eligible.
8. A single-day event on another calendar day does not appear in any today section.
9. Enabling today’s events does not require other event cards to already be rendered on the same page for client script to relocate.

## Edge Cases

1. Several eligible events fall on today. All of them appear in the today section, in a stable order consistent with how that page orders other event lists.
2. An event has only a start date and no end date. It counts as today only on that start date.
3. An event uses `start`/`end` datetimes rather than `startDate`/`endDate`. The calendar dates used for the today check are the date portions already used for listing and sorting elsewhere.
4. Today falls on the first day, a middle day, or the last day of a multi-day event. The event appears in the today section in each of those cases.
5. A type page has upcoming events of that type, but none of them is today. The today section is absent; the upcoming (and past, where present) lists are unchanged in purpose.

## Out of Scope

- Changing how `/events/calendar` marks the current day in the grid, unless needed only to stay consistent with the same “today” date definition.
- Symposium programme pages and AGM pages.
- Redesigning the home page’s **Next Event** section beyond whatever is required so today’s events appear as specified (see Open Questions).
- Changing which hosts or types each page lists outside the today section.
- The weekly SVG generator and `GET /api/events` contract, except insofar as a today listing reuses data already available to pages.
- Visitor-timezone personalization of “today.”

## Suggested Improvements

1. **Technical.** Replace the commented-out client-side `TodaysEvents` DOM-moving approach with one shared server-rendered today listing used by the home page and the event listing pages. The current component cannot populate the home page and uses a different today rule than `/events/`.
2. **Technical.** Share one “event overlaps this calendar date” helper with the today sections and any page that currently inlines the same comparison, so the inverted client filter cannot return.
3. **User experience.** On `/events/`, stop repeating an event under both Today’s Events and Upcoming Events once it is shown as today, so visitors are not shown the same card twice.
4. **User experience.** On the home page, when at least one event is today, make the relationship between the today section and **Next Event** obvious (for example, prefer today when something is on, or clearly separate “happening now” from “next up”) so two competing event blocks do not confuse visitors.
5. **User experience.** If a registration-deadline derived event falls on today, decide explicitly whether it appears in today’s listings the same way it appears in other event lists, so deadline days are not silently omitted or surprising.

## Open Questions

1. **Home page and Next Event.** When something is happening today, should the home page show Today’s Events in addition to Next Event, replace Next Event for that day, or only show Next Event when nothing is today?
2. **Duplicate listing on `/events/`.** Should an event that appears under Today’s Events still also appear under Upcoming Events (current behaviour), or only under Today’s?
3. **Registration deadline events.** When today is a registration deadline day for an event, should the synthetic “Registration Deadline for …” entry appear in today’s sections wherever deadline events already appear in that page’s other lists?
4. **Narrower “&c.”.** Confirm that field trips and fossil-sorting listing pages are in scope, and that symposium/AGM/calendar listing changes are out of scope as above.

## Assumptions

1. The issue’s “filter prop” is a non-binding suggestion for how type filtering is exposed on a shared component. The requirement is that type pages only show today’s events that belong on that page, not a particular prop API.
2. “All of these” in the issue means the home page, `/events/`, monthly meetings, and the other analogous type listing pages (field trips and fossil sorting).
3. “Consistent fashion” means shared behaviour and presentation as in the implied requirements, not pixel-identical CSS if a page’s existing layout already wraps event cards differently.
4. External events remain omitted on the home page and `/events/`, matching those pages today.
5. No change is required to event content files for this feature; it is listing behaviour only.
