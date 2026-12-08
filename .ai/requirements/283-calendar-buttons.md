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

Optional frontmatter also includes `location` (set on roughly half of event files) and `detailsLink`. As of the first draft of this spec, `Event.astro` did not render `location` on the card; showing it when set is now in scope. The markdown body is the event description. The stable page for an event is `/events/stable/{slug}`. Some events already print `detailsLink` after the body as “For more details, see …”.

Registration deadlines (issue #266) can appear as synthetic cards via `withRegistrationDeadlines`. Those cards set `isRegistrationDeadline` on `Event.astro`, use a derived title such as “Registration Deadline for &lt;Event Name&gt;”, and link back to the underlying event. They are not standalone events in the content collection.

There is no Google Calendar export, iCal / `.ics` download, or calendar-subscription feed on the site today. `detailsLink` is an optional external “more details” URL on some events; it is not a personal-calendar export.

`/events/` and the type listings show past event cards as well as upcoming ones. The same “Add to …” labels would appear on both unless a different wording is chosen (see Open Questions).

## Functional Requirements

1. **Requested.** Every normal event block that uses the shared event card offers “Add to Google Calendar” and “Add to iCal”, except when timing is not exportable under the rules below.
2. **Requested.** Choosing “Add to Google Calendar” opens a Google Calendar event the visitor can save, already filled with that event’s title and timing, and with location and description when those are available from frontmatter and the export rules below. It opens in a new browsing context (new tab or window).
3. **Requested.** Choosing “Add to iCal” gives the visitor a usable `.ics` file for that event that Apple Calendar, Outlook, and similar apps can import as a standalone event.
4. **Requested.** The export is a one-time snapshot. Updates on the website after the visitor saves or imports do not sync into the visitor’s calendar.
5. **Requested.** The exported calendar event description includes a short warning that the entry is a one-time copy and will not update if the website event changes. The event card itself does not show that warning beside the buttons.
6. **Requested.** Timed events use the frontmatter `start` and `end` values for the exported times.
7. **Requested.** A timed event that has `start` and no `end` does not show either button.
8. **Requested.** Date-only events (`startDate` / `endDate`) export as all-day events. For iCal, the all-day end follows the exclusive-end convention for `VALUE=DATE`. A date-only event with only `startDate` (no `endDate`) is still exportable as a single all-day day; missing `endDate` is not treated like a missing timed `end`.
9. **Requested.** Clock times that exist only in the markdown body are not used for the export. Without timed frontmatter, the export stays all-day.
10. **Requested.** A multi-day event stored as one continuous timed span exports as one calendar block for that span, including overnight coverage. Splitting “hours each day” into separate calendar days is not part of this work.
11. **Requested.** When `location` is present on the event, the event card shows it, and the Google Calendar and iCal exports include it. When it is absent, the card does not invent a location, and export location is left empty. The body is not scraped for a venue.
12. **Requested.** The exported description uses the full event body as plain text. When the event has a `detailsLink`, that URL is included in the exported description. When it does not, no details link is added. The export does not require a stable event URL in the description.
13. **Requested.** Registration-deadline cards do not show these buttons.
14. **Requested.** Calendar day-grid chips do not show these buttons.
15. **Requested.** The two calendar actions stay visually secondary to the event title and time, at a similar weight to the existing permalink control, so the card does not read as a toolbar.
16. **Implied.** The buttons appear wherever `Event.astro` already renders a normal event with exportable timing, including the home page next event, `/events/`, type listings, calendar list cards, and stable pages. If `TodaysEvents` is shown again, it gets the same behaviour because it uses the same card.
17. **Implied.** External events that already appear through `Event.astro` get the same buttons when timing is exportable; the export uses the APS listing’s frontmatter and body, not a third-party calendar feed.
18. **Implied.** Past events that still appear as normal event cards also get the buttons when timing is exportable.
19. **Implied.** Adding these actions does not replace or remove the on-page `detailsLink` line, permalinks, registration-deadline text, or other existing event-card content.

## Non-functional Requirements

1. Adding an event to a personal calendar does not require the visitor to sign in to the APS site, and does not require the site to hold Google API keys or OAuth credentials for this feature.
2. Timed exports keep the clock times and calendar dates implied by the frontmatter offsets; they do not shift to a different local day solely because the build process runs in UTC.
3. Date-only all-day exports stay on the written calendar dates in development (UTC) and production (America/Edmonton).
4. The Google Calendar and iCal actions are usable with keyboard and screen-reader controls in the same way other event-card links are.

## Business Rules

1. Only normal event cards offer calendar actions. Synthetic registration-deadline cards do not.
2. Calendar day-grid chips are not event cards and do not offer calendar actions.
3. Export timing comes only from structured frontmatter (`start`/`end` or `startDate`/`endDate`), not from prose in the body.
4. A timed `start` without `end` is not exportable; both buttons are hidden.
5. Missing `location` stays empty on the card and in the export; the body is not mined for an address.
6. The exported description is the full body as plain text, plus `detailsLink` only when that field is set. No stable URL is required in the description.
7. The visitor’s calendar entry is independent of later website edits. There is no subscribed or live-updating calendar in this work.
8. One continuous timed span in frontmatter is one exported calendar block.

## Acceptance Criteria

1. On a normal event card with exportable timing on the home page, `/events/`, a type listing, the calendar list under the grid, and a stable page, the visitor sees both “Add to Google Calendar” and “Add to iCal”. The card does not show a snapshot warning beside those buttons; the warning appears in the exported event description instead.
2. “Add to Google Calendar” opens Google Calendar in a new tab or window with a prefilled event whose title matches the APS event and whose start and end match the frontmatter timing rules below; the visitor can save it.
3. “Add to iCal” downloads or otherwise provides a `.ics` file that imports as a single standalone event for that APS event.
4. A timed event with `start` and `end` exports those datetimes.
5. A timed event with `start` and no `end` shows neither button.
6. A date-only event with `startDate` (and optional `endDate`) exports as all-day for those calendar dates, with iCal using an exclusive all-day end. Missing `endDate` alone does not hide the buttons.
7. An event whose only clock times appear in markdown, and whose frontmatter is date-only, still exports as all-day.
8. When `location` is set, the card shows that location and both exports include it. When it is unset, the card shows no invented location and neither export invents one from the body.
9. The exported description contains the full event body as plain text, then `detailsLink` when that field is set, then a short warning that the entry is a one-time copy and will not update if the website event changes. If `detailsLink` is unset, the description does not add a details link or a required stable URL.
10. A registration-deadline card rendered with `isRegistrationDeadline` does not show either button.
11. A calendar day-grid chip does not show either button.
12. After the visitor saves or imports, changing the event on the website does not update that personal calendar entry through this feature.
13. No Google API key or OAuth flow is required for the visitor or for the site to offer these two actions.
14. The calendar actions are visually secondary to the title and time, comparable to the permalink control.

## Edge Cases

1. About half of events have no `location`. The card omits location; export location is empty; buttons still appear when timing is exportable.
2. Date-only single-day events (`startDate` only, or `startDate` equal to `endDate`) export as one all-day day.
3. Date-only multi-day events use `endDate`; iCal all-day end is exclusive.
4. Multi-day timed events that are one continuous span (for example a sleepover from evening to morning) export as one block covering that overnight span.
5. Events with clock times only in the body stay all-day unless frontmatter later gains `start`/`end`.
6. Timed events with `start` and no `end` hide both buttons (example in the collection: `2026-02-17-rtmp-job-applications.md`).
7. Registration-deadline cards never get buttons, even when they show a date or datetime.
8. External events and APS events both get buttons when shown as normal cards with exportable timing; omitted listings stay omitted.
9. Past event cards still offer the actions when timing is exportable (wording for past vs upcoming is still open).
10. Very long markdown bodies are still exported in full as plain text in the calendar description.
11. An event that already has `detailsLink` still shows the new buttons; the on-page `detailsLink` line is unchanged, and the same URL is included in the exported description.
12. An event with no `detailsLink` does not get a fabricated details link or a required stable URL in the export description.

## Out of Scope

- Live-updating or subscribed calendars (webcal feeds, Google Calendar API sync, push updates after site edits).
- Google Calendar API integration, service accounts, or OAuth for APS.
- Scraping start times, end times, or venues from markdown for v1.
- Splitting “hours each day” multi-day programmes into separate daily calendar events (content or schema work).
- Requiring a stable event URL in the exported description.
- Putting calendar actions on calendar day-grid chips.
- Putting calendar actions on registration-deadline cards.
- Changing which events appear on which listing pages.
- Backfilling or rewriting existing event frontmatter solely to improve export quality.
- Inventing a default duration for timed events that lack `end`.

## Suggested Improvements

None remain. Accepted suggestions were moved into Functional Requirements. The rejected suggestion (require an absolute stable event URL in the export description) was not adopted; the description uses the full body and includes `detailsLink` only when that field is present.

## Open Questions

1. **Low.** On past event cards, should the button labels stay “Add to Google Calendar” / “Add to iCal”, or use different wording?

    Clarification: `/events/` and some type pages list past events with the same card as upcoming ones. The question is only about the **visible label text**, not about whether the feature exists for past events (past cards still get the actions).

    - **Same labels** means a past monthly meeting still shows “Add to Google Calendar” and “Add to iCal”. That is simple and consistent. Some visitors may find “Add to …” odd for an event that already happened, though calendars often keep past entries for records.
    - **Different wording** would mean something softer for past events only, for example “Copy to Google Calendar” / “Download iCal”, while upcoming events keep “Add to …”. That is optional polish, not required for the feature to work.

    If unanswered, planning may assume the same labels on past and upcoming cards.

## Assumptions

1. “Normal event block” means an `Event.astro` card that is not a registration-deadline card (`isRegistrationDeadline` is false or unset).
2. The issue’s Approach (Google Calendar `calendar.google.com/calendar/render?action=TEMPLATE` links, and a downloaded `VCALENDAR` / `VEVENT` `.ics` file, without OAuth or API keys) is a **non-binding suggestion**. The requirement is the visitor-facing behaviour above, not a particular URL shape or file-generation mechanism.
3. “Add to iCal” means providing an `.ics` the visitor can import; it does not mean an always-on webcal subscription.
4. “Full body as plain text” means the markdown body converted to plain text for the calendar description (links and emphasis become readable text); exact markdown-to-text rules are left to planning.
5. Including `detailsLink` in the description when present does not require also including `/events/stable/{slug}`.
6. No change to the events API is required for this feature unless planning finds a shared helper that the API should also reuse; visitor-facing buttons on event cards are the requirement.
7. Until Open Question 1 is answered, the same “Add to …” labels on past and upcoming cards are acceptable.

## Update

3 December 2026. Stakeholder answers: hide buttons when timed `start` has no `end`; export description is the full body; Google Calendar opens in a new tab; past-event label wording left open with a clearer explanation. Accepted suggestions moved into requirements: show `location` on the card when set; snapshot note near the buttons; secondary visual weight for the actions. Rejected requiring an absolute stable URL in the description; include `detailsLink` in the export description only when that field is present.

7 December 2026. Snapshot warning moved out of the card UI and into the exported event description body instead.
