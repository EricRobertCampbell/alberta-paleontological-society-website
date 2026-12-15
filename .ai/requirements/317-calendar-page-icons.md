# Requirements

## Objective

Host logos inside the month-grid day cells on the calendar page are small marks beside the event title, as they were before the progressive-image change. They stay inside the coloured chip and do not crowd the day or hide the title. Square seals use the previous `1rem` box. Wide wordmarks stay that small and remain recognizable.

## Background

Issue: [#317](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/317).

Public visitors open `/events/calendar` to see a month grid of palaeontological events, a colour legend, and the matching event cards under the grid. Back and Next replace the grid and the cards without a full page load. The attached screenshot is the December 2026 grid.

Each day cell (`EventCalendarDayCell`) lists the events that fall on that day. A chip is a link to the card below when the event has an id. The chip shows the event title on a colour for the event type (monthly meeting, fossil sorting, external, and so on). When `getHostLogoLocation` returns a path, the chip also shows that host’s logo. Alberta Palaeontological Society events, including events with no `host`, use `/logos/aps-logo.gif`. Other mapped hosts use their own file, for example the Philip J. Currie Dinosaur Museum wordmark at `/logos/pjcdm-logo.svg`. A host with no mapped logo gets no image.

Those logos are rendered by `ProgressiveImage`. Paths under `/logos/` are classified as logos, so the component emits a plain `<img>` rather than a progressive photo wrapper. The day-cell stylesheet still describes the intended mark: floated at the start of the title, `1rem` by `1rem`, `object-fit: contain`.

The same page’s event cards show host logos at a separate, larger size (`5rem` by `5rem` on `.event-host-logo`). The legend uses coloured circles, not image files. The site header and social icons are separate images.

December 2026 chips that show a logo on the live calendar include:

- 5 December — Santa-saurus (Currie wordmark)
- 6 December — Search for Microfossils (APS seal)
- 11 December — Monthly Meeting (APS seal)
- 12 December — Dino-mite Christmas Photos (Currie wordmark)
- 31 December — Noon Years Eve (Currie wordmark)

`main` also lists Night at the Museum (Currie) from 18 December 2026 through the morning of 19 December 2026. That listing was not on the live page fetched for this spec. Once it is, the same logo appears on both days.

Intrinsic sizes of the logo files, which is what the browser uses when the `1rem` rule does not apply:

| Logo                                           | Intrinsic size   |
| ---------------------------------------------- | ---------------- |
| APS seal (`aps-logo.gif`)                      | 120 × 120        |
| Currie wordmark (`pjcdm-logo.svg`)             | 420.823 × 80.014 |
| University of Alberta Palaeontological Society | 600 × 533        |
| University of Saskatchewan Palaeobiology Club  | 500 × 500        |
| Royal Tyrrell Museum                           | 768 × 525        |
| Royal Alberta Museum                           | 1473 × 536       |
| Devil’s Coulee Dinosaur Heritage Museum        | 536 × 108        |
| Tumbler Ridge Museum                           | 185 × 160        |

The content column is at most 1000px wide, so a day cell is on the order of 140px on a wide layout and much narrower on a phone. A 120px seal fills a desktop cell. A 421px or 1473px logo overflows it. That matches the December 2026 screenshot: the APS seal fills the microfossil and monthly-meeting cells, and the Currie wordmark runs out of the 12 December and 31 December cells.

## Root Cause

The day-cell size rule never matches the logo image, so each logo paints at its intrinsic size.

Reproduced on the live calendar, `https://albertapaleo.org/events/calendar?year=2026&month=12`, fetched Sunday, 13 December 2026, 3:17 p.m. America/Edmonton (response `Last-Modified: Sun, 13 Dec 2026 21:17:43 GMT`):

- The built stylesheet contains `.event-calendar-logo[data-astro-cid-fek7oovz]` with `width: 1rem` and `height: 1rem`.
- The five day-cell logos are `<img class="event-calendar-logo" …>` for `aps-logo.gif` and `pjcdm-logo.svg`. None of them carry `data-astro-cid-fek7oovz`, so the size rule does not apply.
- Event-card logos on the same page use an unscoped `.event-host-logo` rule (`width: 5rem; height: 5rem`) and stay at that card size, but they use the same square-icon treatment as the day cells for wordmark logos (see requirement 10).

Astro scopes a component `<style>` to elements that component renders. `EventCalendarDayCell` passes `class="event-calendar-logo"` into `ProgressiveImage`, and `ProgressiveImage` renders the `<img>`. The scope attribute stays on the day cell; the image only receives the class name. The selector requires both, so it matches nothing.

This started when the in-component `<img class="event-calendar-logo">` was replaced by `ProgressiveImage` in commit `2f48974` (`feat: progressive optimized images site-wide`, Monday, 7 December 2026, 7:40 p.m. America/Edmonton). Before that, the image was rendered by the day cell and received the scope attribute. Event cards and the picture slideshow already style `ProgressiveImage` with `:global(...)`. The day cell was not updated the same way.

The logo files and the host map are not the cause. The `1rem` rule is still in the stylesheet. It does not reach the element.

## Functional Requirements

1. **Requested.** On the calendar month grid, a host logo inside a day-cell chip is a small mark beside that chip’s title. It stays inside the chip and does not cover the title or spill into neighbouring days.
2. **Requested.** Square host marks display as they did before the progressive-image change. That is the size the day-cell stylesheet already declares: `1rem` by `1rem`, floated at the start of the title, with the artwork contained in the box. The APS seal is the reference. Other roughly square host logos in the map (University of Alberta Palaeontological Society, University of Saskatchewan Palaeobiology Club, Tumbler Ridge Museum) use that same box. The Royal Tyrrell Museum logo is landscape and still recognizable in that box, so it uses the same previous display.
3. **Requested.** Wide wordmarks stay small enough to sit inside the chip beside the title, and a visitor can still recognize the host from the mark. They do not paint at intrinsic size, and they are not squeezed into an illegible sliver inside the `1rem` square. This applies to the Philip J. Currie Dinosaur Museum wordmark, the Devil’s Coulee Dinosaur Heritage Museum logo, and the Royal Alberta Museum logo.
4. **Requested.** Every class passed into `ProgressiveImage` to size or place that image applies to the rendered element. A stylesheet rule for that class that does not match the element is a defect. The classes passed today are `event-calendar-logo` (the day cell; the rule does not match), `event-host-logo` and `event-hero-image` (event cards; the rules already match), and `pictures-slideshow__image` (the slideshow; the rule already matches). The three that already match keep matching. `event-calendar-logo` must match as well.
5. **Implied.** Every day-cell chip that shows a host logo gets the treatment in requirements 1–3, including APS events, external events, and registration-deadline chips that copy a host. Chips on every day of a multi-day event get it too.
6. **Implied.** Back and Next, including the partial calendar update, keep the same logo treatment on the month they load.
7. **Implied.** The event title remains visible in the chip and remains the name of the chip link.
8. **Implied.** A chip that has no mapped host logo still shows no logo image.
9. **Implied.** Host logos on the event cards under the grid stay at their `5rem` card size. Legend colour swatches stay as they are. Event hero images and slideshow images keep the sizes their existing rules already declare.
10. **Requested (follow-up).** Host logos on the event cards use the same square marks as the day cells: Currie and Devil’s Coulee show their square icon (cropped, not the wide wordmark) in the `5rem` box. Royal Alberta Museum, whose only mark is a wide lettermark, is shown whole in that box.

## Non-functional Requirements

1. Day-cell logos stay inside the chip on a wide calendar (content column up to 1000px) and on a narrow calendar (weekday names already switch to short labels below a 40rem container).
2. Shrinking the day-cell logos does not change the month grid’s columns, the legend, or the event cards aside from the logos no longer overflowing the cells and the event-card logo change in requirement 10.
3. The logo remains decorative. The chip’s accessible name stays the event title.

## Business Rules

1. A day cell shows a host logo only when `getHostLogoLocation` returns a path. No host, or the Alberta Palaeontological Society host, uses the APS seal. A host that is not in the logo map shows title only.
2. Registration-deadline chips that carry `host` use the same day-cell logo as a normal chip for that host.
3. One chip shows one logo. A day with several events shows one logo per chip. A multi-day event repeats the chip, and its logo, on each day the grid already shows that event.
4. Square host marks use the previous `1rem` box. Wide wordmarks (Currie, Devil’s Coulee, Royal Alberta Museum) stay small and recognizable. They do not use an illegible sliver inside that square, and they do not use their intrinsic size.
5. Event-card host logos, event heroes, slideshow images, and legend colour swatches are separate from the day-cell mark. Their existing size rules must still apply to the rendered image.

## Acceptance Criteria

1. On `/events/calendar?year=2026&month=12`, the APS seal on 6 and 11 December is a `1rem` by `1rem` mark at the start of the title, inside the coloured chip, and does not extend outside that chip. The title text of each of those chips is visible.
2. On that same month, the Currie wordmark on 5, 12, and 31 December is a small mark inside the chip beside the title. It does not extend outside the chip, it is not about 421px wide, and a visitor can recognize it as that museum’s wordmark rather than a thin unreadable strip. The title text stays visible.
3. When Night at the Museum (18–19 December 2026) is on the calendar, its Currie logo on both days meets criterion 2.
4. On `/events/calendar?year=2026&month=07`, the Devil’s Coulee wordmark (Night at the Museum, 9 July) meets criterion 2 for a wide wordmark. On `/events/calendar?year=2026&month=03`, the Royal Alberta Museum logo (Dino Dentist, 26 March) does too.
5. Event cards under the December grid still show host logos in a `5rem` by `5rem` box. They are not intrinsic size, and they are not shrunk to the day-cell size. The Currie card shows the square icon, not the wide wordmark. Event hero images still follow the existing `.event-hero-image` size. A picture slideshow still follows the existing `.pictures-slideshow__image` size. The rendered element for each of `event-calendar-logo`, `event-host-logo`, `event-hero-image`, and `pictures-slideshow__image` matches that class’s size rule.
6. The legend’s colour swatches are the same size and colours as before.
7. After Back or Next, day-cell logos on the loaded month keep the same treatment. On November 2026, the Tumbler Ridge registration-deadline chip on 29 November (Living Dinos Camp) shows that museum’s logo at `1rem` by `1rem`, not at 185 × 160.
8. With the calendar narrower than 40rem, those same logos still sit inside their chips, and the Currie wordmark on the December grid is still recognizable.
9. A day-cell chip whose host has no mapped logo still contains no logo image.

## Edge Cases

- Square seals (APS, 120 × 120; University of Alberta, 600 × 533; University of Saskatchewan, 500 × 500; Tumbler Ridge, 185 × 160) use the previous `1rem` box. The Tyrrell logo (768 × 525) uses that box too, because the whole mark stays recognizable there.
- Wide wordmarks (Currie, about 421 × 80; Devil’s Coulee, 536 × 108; Royal Alberta Museum, 1473 × 536) stay inside the chip and remain recognizable. A `1rem` square with `object-fit: contain` makes the Currie and Devil’s Coulee marks a short sliver; that result does not meet the requirement.
- Several events on one day each bring their own logo. Those marks must not stack into a column that pushes every title out of the cell.
- An overnight event whose end falls on the next calendar date repeats the chip on both days (Night at the Museum, 18–19 December 2026).
- A registration-deadline chip is synthetic and can carry the source event’s host, so it can show a logo on a day that is not the event’s start day (Tumbler Ridge, 29 November 2026).
- Hosts with no logo file stay text-only.
- The “today” outline on a day cell is independent of the logo size.

## Out of Scope

- Legend colour swatches.
- The `5rem` size of host logos on event cards, and host logos anywhere other than calendar day cells and event cards (header, social icons, interstitials).
- Adding, removing, or redrawing host logo files, and changing which hosts have a logo.
- The progressive-image pipeline, blur stand-ins, and photo derivatives.
- How multi-day or cross-month events are chosen for a cell, aside from sizing the logo on chips the grid already shows.
- Chip colours, titles, and the link to the card below.

## Suggested Improvements

None. Both proposals below were accepted on Sunday, 13 December 2026, and moved into Functional Requirements as **Requested**.

1. **Technical.** Every class passed into `ProgressiveImage` must size the rendered element. Accepted as requirement 4.
2. **User experience.** Wide wordmarks stay small and recognizable, instead of becoming a sliver inside the `1rem` square. Accepted as requirement 3.

## Open Questions

None. The earlier question — whether the target is the previous `1rem` square — was answered yes on Sunday, 13 December 2026. That answer is requirement 2. Wide wordmarks are the accepted exception in requirement 3.

## Assumptions

- “Icons” and “logos” in the issue mean the host marks inside day-cell chips, which is what the attached screenshot shows.
- The `5rem` event-card box is intentional. The reporter confirmed after the fix that event cards should also show the square logo, not the wide wordmark.
- Legend swatches are not the oversized icons.
- Empty `alt` on these logos stays, so the title remains the chip’s accessible name.
- “Recognizable” for a wide wordmark means a visitor can tell which host it is. It does not require the mark to be as large as the event-card logo.

## Changes

- Sunday, 13 December 2026: confirmed the previous `1rem` square for square host marks (requirement 2, formerly implied and an open question). Accepted both suggested improvements and moved them into Functional Requirements as requirements 3 and 4. Acceptance criteria, business rules, and edge cases updated to match. No earlier requirement was removed.
- Sunday, 13 December 2026 (after implementation): the reporter clarified that the event-card host logos should also use the square marks, not the wide wordmarks. Added requirement 10 and adjusted requirement 9, acceptance criterion 5, the out-of-scope list, and the assumptions to match.
