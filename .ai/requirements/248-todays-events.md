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

Event types in the collection include Monthly Meeting, Field Trip, Fossil Sorting, Symposium, External, and a special joint-meeting type. Type listings already filter by `type` and APS/external host rules. Registration-deadline derived events already appear in those listings where `withRegistrationDeadlines` is applied.

Issue: [#248](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/248).

## Functional Requirements

1. **Requested.** Events happening today are shown on the home page, the main events page, and the type-specific event listing pages, in a consistent fashion.
2. **Requested.** A type-specific page shows only today’s events that belong on that page (for example, the monthly meetings page shows only monthly meetings happening today).
3. **Requested.** The home page, `/events/`, and the type listing pages use one shared server-rendered today listing. The commented-out client-side `TodaysEvents` DOM-moving approach is not used.
4. **Requested.** One shared helper decides whether an event’s date range overlaps a given calendar date. Today sections and any page that currently inlines that comparison use that helper.
5. **Requested.** On the home page, Today’s Events appears in addition to **Next Event**. **Next Event** keeps its current selection rules. The two sections stay clearly separate so “happening today” and “next up” are not confused.
6. **Requested.** On `/events/`, an event that appears under Today’s Events also still appears under Upcoming Events, matching current behaviour.
7. **Requested.** When today is a registration-deadline day, the synthetic “Registration Deadline for …” entry appears in today’s sections wherever deadline events already appear in that page’s other lists.
8. **Implied.** “Happening today” means the site’s local calendar date falls on or between the event’s start and end calendar dates, inclusive. Multi-day events that include today count as today’s events. A registration-deadline derived event uses the deadline’s calendar date the same way other listings already do.
9. **Implied.** “Today” uses the same local calendar date the rest of the event listings already use: America/Edmonton in production and UTC in development. It does not use the visitor’s browser timezone.
10. **Implied.** Consistency means the same section purpose and heading sense (“Today’s Events” or an equivalent clear today label), the same event-card presentation visitors already see for events on those pages, and the same empty behaviour: when there are no matching events today, the today section is not shown.
11. **Implied.** Host and type visibility follow each page’s existing rules. The home page and `/events/` omit external events. A type page applies its existing type filter and host rules to today’s events as well as to its other lists.
12. **Implied.** `/events/` keeps a today’s section; it is brought in line with the shared consistent behaviour rather than left as a one-off.
13. **Implied.** The monthly meetings, field trips, and fossil-sorting listing pages are in scope for the type-filtered today section. They are the existing type listing pages that match the issue’s monthly-meetings example and “&c.”

## Non-functional Requirements

1. Which events count as today must not change between development and production solely because of how a date string is parsed; a date-only range stays on its written calendar dates.
2. Today’s section must not depend on client-side moving of event markup from elsewhere on the page.

## Business Rules

1. An event is “today” when the local calendar today string is greater than or equal to the event’s start calendar date and less than or equal to its end calendar date. A missing end date is treated as the start date.
2. Pages that already hide external events continue to hide them in the today section.
3. A type page’s today section only includes events that page would already be allowed to list by type and host.
4. When there are no matching events today, visitors do not see an empty today section.
5. On `/events/`, appearing under Today’s Events does not remove the event from Upcoming Events.
6. On the home page, showing Today’s Events does not change how **Next Event** is chosen.
7. A registration-deadline derived event is eligible for a today section on the same pages and under the same host/type rules as in that page’s other event lists.

## Acceptance Criteria

1. On a day when at least one APS event’s date range includes today, the home page shows that event (or those events) under a today heading, using the same event-card presentation used for events elsewhere on these pages, and still shows **Next Event** under its own heading with unchanged selection rules.
2. On a day when no APS event includes today, the home page does not show a today section; **Next Event** still follows current behaviour.
3. On `/events/`, APS events whose range includes today appear under Today’s Events and also under Upcoming Events; external events do not appear in either for this page’s APS-only rules.
4. On `/events/monthlymeetings`, only monthly meetings whose range includes today appear in that page’s today section.
5. On `/events/fieldtrips`, only field trips (under that page’s existing host rules) whose range includes today appear in that page’s today section.
6. On `/events/fossilsorting`, only fossil-sorting events (under that page’s existing host rules) whose range includes today appear in that page’s today section.
7. A multi-day APS event that started before today and ends on or after today appears in the today section on the pages where it is eligible.
8. A single-day event on another calendar day does not appear in any today section.
9. Enabling today’s events does not require other event cards to already be rendered on the same page for client script to relocate.
10. The today overlap check and the shared today listing are not reimplemented with a different rule on each page.
11. On a day that is only a registration deadline for an eligible event, the “Registration Deadline for …” entry appears in the today section on pages that already show deadline events in their other lists.

## Edge Cases

1. Several eligible events fall on today. All of them appear in the today section, in a stable order consistent with how that page orders other event lists.
2. An event has only a start date and no end date. It counts as today only on that start date.
3. An event uses `start`/`end` datetimes rather than `startDate`/`endDate`. The calendar dates used for the today check are the date portions already used for listing and sorting elsewhere.
4. Today falls on the first day, a middle day, or the last day of a multi-day event. The event appears in the today section in each of those cases.
5. A type page has upcoming events of that type, but none of them is today. The today section is absent; the upcoming (and past, where present) lists are unchanged in purpose.
6. Today is both an event day and a registration-deadline day for different events, or for the same underlying event. Each eligible entry appears in the today section under the same rules as the page’s other lists.
7. An event that is today is also the home page’s **Next Event**. Both sections show it; selection of **Next Event** is unchanged.

## Out of Scope

- Changing how `/events/calendar` marks the current day in the grid, unless needed only to stay consistent with the same “today” date definition.
- Symposium programme pages and AGM pages.
- Changing **Next Event** selection, replacing it with today’s events, or hiding it when something is today.
- Removing today’s events from **Upcoming Events** on `/events/`.
- Changing which hosts or types each page lists outside the today section.
- The weekly SVG generator and `GET /api/events` contract, except insofar as a today listing reuses data already available to pages.
- Visitor-timezone personalization of “today.”

## Suggested Improvements

None remain.

## Open Questions

None.

## Assumptions

1. The issue’s “filter prop” is a non-binding suggestion for how type filtering is exposed on a shared component. The requirement is that type pages only show today’s events that belong on that page, not a particular prop API.
2. “All of these” in the issue means the home page, `/events/`, monthly meetings, field trips, and fossil sorting. Symposium, AGM, and calendar listing changes stay out of scope as above.
3. “Consistent fashion” means shared behaviour and presentation as in the implied requirements, not pixel-identical CSS if a page’s existing layout already wraps event cards differently.
4. External events remain omitted on the home page and `/events/`, matching those pages today.
5. No change is required to event content files for this feature; it is listing behaviour only.
6. “Follow current behaviour” for the home page means keep **Next Event** as it works today and add Today’s Events beside it, with clear separation of the two sections.

## Update

3 December 2026. Open questions answered: home page keeps **Next Event** and adds Today’s Events (current behaviour); `/events/` keeps today entries in Upcoming as well; registration-deadline entries appear in today sections where those pages already list them; field trips and fossil sorting are in scope; symposium/AGM/calendar listing changes are not.

Accepted as requirements: shared server-rendered today listing; shared calendar-date overlap helper; clear separation of home page Today’s Events from **Next Event**; registration-deadline entries in today sections.

Not adopted: stopping the today/upcoming double listing on `/events/` (conflicts with keeping current duplicate behaviour). Not adopted: preferring or replacing **Next Event** when something is today (conflicts with following current **Next Event** behaviour).
