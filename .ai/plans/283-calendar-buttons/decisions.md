# Decisions: 283 calendar buttons

## Decision: Same button labels on past and upcoming cards

**Type:** decision (runthrough assumption for the open requirements question)

**Choice:** Keep “Add to Google Calendar” and “Add to iCal” on past event cards.

**Alternatives:** Softer labels for past events only (“Copy to …”, “Download iCal”).

**Why:** Requirements allow same labels when unanswered; smallest reversible choice; avoids needing each page to know upcoming vs past when rendering `Event.astro`.

## Decision: Google Calendar TEMPLATE URL and client-side `.ics` download

**Type:** decision

**Choice:** Build a Google Calendar `action=TEMPLATE` URL in a shared utility. Build an iCalendar string in the same utility and offer it as a downloadable `.ics` from the event card (Blob/`download` attribute or equivalent), without OAuth, API keys, or a new API route.

**Alternatives:** Dedicated `/api/events/{slug}.ics` route; webcal subscription; Google Calendar API.

**Why:** Matches the issue’s suggested approach and the requirements (no keys, one-time snapshot, API not required). Keeps behaviour unit-testable in `src/utility/`.

## Decision: Pass event markdown body into `Event.astro` as a prop

**Type:** decision

**Choice:** Forward collection `event.body` from each page mapper (or a shared render helper) into `Event.astro` as `bodyMarkdown`. Convert to plain text inside the export helpers before building description.

**Alternatives:** Scrape slot HTML; duplicate export UI outside `Event.astro` on every page; put full HTML into calendars.

**Why:** The slot cannot yield a string for export. Collection `body` is already available at call sites. One card owns the buttons.

## Decision: Shared `src/utility/eventCalendarExport.ts` module

**Type:** decision

**Choice:** One utility module for exportability, description assembly, Google URL, ICS string, and markdown→plain text (or a tiny sibling if the markdown helper grows). Colocated Vitest file.

**Alternatives:** Logic only in `Event.astro`; split across many files before reuse appears.

**Why:** Behaviour is timezone-sensitive and must be tested without rendering Astro. Matches existing `src/utility/*.test.ts` patterns.

## Decision: ICS UID and download filename

**Type:** decision (from plan review)

**Choice:** `UID` is `aps-event-{slug}@albertapaleo.org` (or the content id if slug is missing). Download filename is `{slug}.ics`.

**Alternatives:** Random UID each render; generic `event.ics` for every download.

**Why:** Stable UID reduces duplicate imports when a visitor downloads twice; slug-based names are recognizable in the downloads folder.

## Decision: ICS download without a client island

**Type:** decision (from plan review)

**Choice:** Prefer a server-rendered `data:text/calendar` + `download` attribute on the iCal anchor. Fall back to a minimal inline click handler that builds a Blob only if data-URI length becomes a problem in verification.

**Alternatives:** Astro client island; new `.ics` API route.

**Why:** No new framework dependency; works with SSR; enough for typical APS bodies.

## Assumption: Full body in Google URL despite length risk

**Type:** assumption

**Choice:** Put the full plain-text body (plus optional `detailsLink`) into both exports, including the Google TEMPLATE `details` parameter.

**Risk:** Extremely long events may hit browser URL limits for Google links.

**Why:** Requirements explicitly ask for the full body. Truncation would invent a product rule. Typical APS event bodies are short enough; ICS download is not URL-bound the same way if served via Blob.
