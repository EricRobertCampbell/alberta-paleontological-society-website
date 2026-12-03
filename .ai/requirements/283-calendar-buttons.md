# Requirements

## Objective

Visitors looking at a normal event on the site can add that event to Google Calendar or download an iCal file for their own calendar. The copy is a one-time snapshot: later edits on the website do not update the visitor’s calendar. Registration-deadline cards and calendar day-grid chips do not offer these actions.

## Background

Issue: [#283](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/283).

Public visitors see events through `Event.astro` on:

- the home page’s next event
- `/events/` (today, upcoming, and past APS events)
- `/events/monthlymeetings`, `/events/fieldtrips`, and `/events/fossilsorting`
- `/events/calendar` (cards under the month grid)
- `/events/stable/{slug}`

`TodaysEvents` also uses `Event.astro` and is present in the source; it is commented out on the home page.

The calendar month grid (`EventCalendarDayCell`) shows title chips that link to the matching card under the grid. Those chips are not event cards.

Event dates come from frontmatter in two forms:

- Timed: `start` and usually `end`, ISO datetimes with an offset (America/Edmonton values such as `-06:00` / `-07:00`).
- Date-only: `startDate` and optional `endDate` (`YYYY-MM-DD`), used when there is no clock time in frontmatter.

Optional frontmatter also includes `location` (set on roughly half of event files) and `detailsLink`. `Event.astro` does not currently render `location` on the card; location exists only in frontmatter today. The markdown body is the event description. The stable page for an event is `/events/stable/{slug}`.

Registration deadlines (issue #266) can appear as synthetic cards via `withRegistrationDeadlines`. Those cards set `isRegistrationDeadline` on `Event.astro`, use a derived title such as “Registration Deadline for &lt;Event Name&gt;”, and link back to the underlying event. They are not standalone events in the content collection.

There is no Google Calendar export, iCal / `.ics` download, or calendar-subscription feed on the site today. Some events already have a `detailsLink` to an external page; that is unrelated to adding the APS listing to a personal calendar.

## Functional Requirements

1. **Requested.** Every normal event block that uses the shared event card offers “Add to Google Calendar” and “Add to iCal”.
2. **Requested.** Choosing “Add to Google Calendar” opens a Google Calendar event the visitor can save, already filled with that event’s title and timing, and with location and description when those are available from frontmatter and the export rules below.
3. **Requested.** Choosing “Add to iCal” gives the visitor a usable `.ics` file for that event that Apple Calendar, Outlook, and similar apps can import as a standalone event.
4. **Requested.** The export is a one-time snapshot. Updates on the website after the visitor saves or imports do not sync into the visitor’s calendar.
5. **Requested.** Timed events use the frontmatter `start` and `end` values for the exported times.
6. **Requested.** Date-only events (`startDate` / `endDate`) export as all-day events. For iCal, the all-day end follows the exclusive-end convention for `VALUE=DATE`.
7. **Requested.** Clock times that exist only in the markdown body are not used for the export. Without timed frontmatter, the export stays all-day.
8. **Requested.** A multi-day event stored as one continuous timed span exports as one calendar block for that span, including overnight coverage. Splitting “hours each day” into separate calendar days is not part of this work.
9. **Requested.** When `location` is present on the event, the Google Calendar and iCal exports include it. When it is absent, location is left empty. The body is not scraped for a venue.
10. **Requested.** The exported description includes useful context for the visitor, such as a summary of the event body and/or the stable event URL `/events/stable/{slug}`.
11. **Requested.** Registration-deadline cards do not show these buttons.
12. **Requested.** Calendar day-grid chips do not show these buttons.
13. **Implied.** The buttons appear wherever `Event.astro` already renders a normal event, including the home page next event, `/events/`, type listings, calendar list cards, and stable pages. If `TodaysEvents` is shown again, it gets the same behaviour because it uses the same card.
14. **Implied.** External events that already appear through `Event.astro` get the same buttons; the export uses the APS listing’s frontmatter and stable URL, not a third-party calendar feed.
15. **Implied.** Past events that still appear as normal event cards also get the buttons.
16. **Implied.** An event with timed `start` and no `end` either still produces a usable export under a single chosen fallback, or hides the buttons. The site must pick one behaviour for all such events (see Open Questions).
17. **Implied.** Adding these actions does not replace or remove `detailsLink`, permalinks, registration-deadline text, or other existing event-card content.

## Non-functional Requirements

1. Adding an event to a personal calendar does not require the visitor to sign in to the APS site, and does not require the site to hold Google API keys or OAuth credentials for this feature.
2. Timed exports keep the clock times and calendar dates implied by the frontmatter offsets; they do not shift to a different local day solely because the build process runs in UTC.
3. Date-only all-day exports stay on the written calendar dates in development (UTC) and production (America/Edmonton).
4. The Google Calendar and iCal actions are usable with keyboard and screen-reader controls in the same way other event-card links are.

## Business Rules

1. Only normal event cards offer calendar actions. Synthetic registration-deadline cards do not.
2. Calendar day-grid chips are not event cards and do not offer calendar actions.
3. Export timing comes only from structured frontmatter (`start`/`end` or `startDate`/`endDate`), not from prose in the body.
4. Missing `location` stays empty; the body is not mined for an address.
5. The visitor’s calendar entry is independent of later website edits. There is no subscribed or live-updating calendar in this work.
6. One continuous timed span in frontmatter is one exported calendar block.

## Acceptance Criteria

1. On a normal event card on the home page, `/events/`, a type listing, the calendar list under the grid, and a stable page, the visitor sees both “Add to Google Calendar” and “Add to iCal”.
2. “Add to Google Calendar” opens Google Calendar with a prefilled event whose title matches the APS event and whose start and end match the frontmatter timing rules below; the visitor can save it.
3. “Add to iCal” downloads or otherwise provides a `.ics` file that imports as a single standalone event for that APS event.
4. A timed event with `start` and `end` exports those datetimes.
5. A date-only event with `startDate` (and optional `endDate`) exports as all-day for those calendar dates, with iCal using an exclusive all-day end.
6. An event whose only clock times appear in markdown, and whose frontmatter is date-only, still exports as all-day.
7. When `location` is set, both exports include that location string. When it is unset, neither invents a location from the body.
8. The exported description contains useful context (body summary and/or the stable URL for that event).
9. A registration-deadline card rendered with `isRegistrationDeadline` does not show either button.
10. A calendar day-grid chip does not show either button.
11. After the visitor saves or imports, changing the event on the website does not update that personal calendar entry through this feature.
12. No Google API key or OAuth flow is required for the visitor or for the site to offer these two actions.

## Edge Cases

1. About half of events have no `location`. Export location is empty; buttons still appear when timing is exportable.
2. Date-only single-day events (`startDate` only, or `startDate` equal to `endDate`) export as one all-day day.
3. Date-only multi-day events use `endDate`; iCal all-day end is exclusive.
4. Multi-day timed events that are one continuous span (for example a sleepover from evening to morning) export as one block covering that overnight span.
5. Events with clock times only in the body stay all-day unless frontmatter later gains `start`/`end`.
6. Rare timed events with `start` and no `end` follow the single chosen fallback-or-hide rule (Open Questions).
7. Registration-deadline cards never get buttons, even when they show a date or datetime.
8. External events and APS events both get buttons when shown as normal cards; omitted listings stay omitted.
9. Past event cards still offer the actions.
10. Very long markdown bodies need a description that stays useful in Google Calendar and iCal without requiring the visitor to read the entire page in the calendar app; truncation or a short summary plus the stable URL is acceptable if the exact shape is decided in planning.
11. An event that already has `detailsLink` still shows the new buttons; `detailsLink` behaviour is unchanged.

## Out of Scope

- Live-updating or subscribed calendars (webcal feeds, Google Calendar API sync, push updates after site edits).
- Google Calendar API integration, service accounts, or OAuth for APS.
- Scraping start times, end times, or venues from markdown for v1.
- Splitting “hours each day” multi-day programmes into separate daily calendar events (content or schema work).
- Showing or editing `location` on the event card UI (except including it in the export when already present in frontmatter).
- Putting calendar actions on calendar day-grid chips.
- Putting calendar actions on registration-deadline cards.
- Changing which events appear on which listing pages.
- Backfilling or rewriting existing event frontmatter solely to improve export quality.

## Suggested Improvements

1. **User experience.** Show `location` on the event card when it is set. Roughly half of events already store it, and the export will include it, but visitors never see it on the card today. Showing it would make the calendar copy match what they read on the page.
2. **User experience.** Add a short note near the buttons that the calendar entry is a snapshot and will not update if the website event changes. The issue depends on that expectation; many visitors assume calendar links stay in sync.
3. **Technical.** Prefer an absolute stable event URL in the exported description (site origin + `/events/stable/{slug}`) so the link works inside Google Calendar and desktop calendar apps, not only while browsing the APS site.
4. **User experience.** Keep the two actions visually secondary to the event title and time (similar weight to the existing permalink control) so the card does not read as a toolbar. This matters because the same card appears in dense lists on `/events/` and the calendar page.

## Open Questions

1. **High.** For a timed event with `start` and no `end`, should the site hide both buttons, or export with a default duration (and if so, what duration)? The issue allows either; only one timed example without `end` was found in the collection (`2026-02-17-rtmp-job-applications.md`), plus date-only events that intentionally omit `endDate`.
2. **Medium.** What exact description content should both exports use: full body as plain text, a truncated summary, the stable URL only, or a short summary plus the stable URL?
3. **Low.** Should “Add to Google Calendar” open in a new browsing context, or in the same tab?
4. **Low.** Should past events keep the same button labels, or use softer wording? Current acceptance assumes the same labels.

## Assumptions

1. “Normal event block” means an `Event.astro` card that is not a registration-deadline card (`isRegistrationDeadline` is false or unset).
2. The issue’s Approach (Google Calendar `calendar.google.com/calendar/render?action=TEMPLATE` links, and a downloaded `VCALENDAR` / `VEVENT` `.ics` file, without OAuth or API keys) is a **non-binding suggestion**. The requirement is the visitor-facing behaviour above, not a particular URL shape or file-generation mechanism.
3. “Add to iCal” means providing an `.ics` the visitor can import; it does not mean an always-on webcal subscription.
4. “Body summary” may be derived from the markdown body; the exact truncation and plain-text rules are left to planning once Open Question 2 is answered.
5. Absolute versus relative stable URLs in the description are an implementation detail unless Suggested Improvement 3 is accepted.
6. No change to the events API is required for this feature unless planning finds a shared helper that the API should also reuse; visitor-facing buttons on event cards are the requirement.
