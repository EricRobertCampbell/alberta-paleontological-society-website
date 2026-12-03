# Requirements

## Objective

Visitors can discover APS’s YouTube channel from the events area, find past monthly-meeting talks that have recordings, watch those recordings on a dedicated recordings page, and filter that list by date range and free text. Existing event content that has a posted recording is represented as structured Talks with YouTube links.

## Background

Public visitors already encounter APS events in these places:

- `/events/` lists today’s, upcoming, and past APS events, and links to the monthly meetings page.
- `/events/monthlymeetings` describes monthly meetings and lists upcoming Monthly Meeting events.
- `/events/stable/{slug}` is the permalink for one event.
- The Events nav includes Monthly Meetings, Field Trips, Fossil Sorting, Calendar, Field Trip Pictures, AGM, and Symposium. There is no Recordings item.
- Site chrome already links to the APS YouTube channel (`https://www.youtube.com/@AlbertaPaleo`) via social links. That same URL is the site constant `APS_YOUTUBE_LINK`. Symposium pages and some announcements link to playlists or the channel, but `/events/` and `/events/monthlymeetings` do not.

Talks are already a separate content collection, not an event type. An event may optionally reference one or more talks. A talk may have a title, speaker, optional `youtubeLink`, optional abstract PDF path, and a markdown body that typically holds Bio and Abstract sections. When an event page renders a talk with a `youtubeLink`, the existing Talk display embeds that video.

Today only a minority of monthly meetings use Talk refs. Most older monthly meetings keep speaker, title, abstract, and bio only in the event markdown body. One monthly meeting (January 2026) already has a YouTube recording link in the event body for a multi-speaker evening, without Talk refs. One Talk already has a `youtubeLink` (October 2025, Tako Koning). Several future monthly meetings already use Talk refs but have no recording yet.

There is no `/events/monthlymeetings/recordings` page. No existing list page combines start/end date filters with free-text search over talk title, speaker, abstract, and bio. Closest patterns elsewhere: fossil-sorting images free-text `q` stored in the URL, and the events API’s `start_date` / `end_date` range filters.

Issue: [#294](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/294).

## Functional Requirements

1. **Requested.** `/events/` links directly to the APS YouTube channel at `https://www.youtube.com/@AlbertaPaleo`.
2. **Requested.** For existing events and talks that already have a recording posted on APS’s YouTube channel, the talk portion of that event is represented as a Talk in the content model, and that Talk includes the YouTube link for the recording.
3. **Requested.** A new public page exists at `/events/monthlymeetings/recordings`.
4. **Requested.** That page lists talks that have recordings, in chronological order.
5. **Requested.** Each listed talk is shown in a card with the talk title, date, speaker, and an iframe for the recording.
6. **Requested.** The page lets visitors filter by start date and end date.
7. **Requested.** The page lets visitors run a free-text query that searches the talk title, author/speaker, abstract, and author bios where those fields exist.
8. **Requested.** The start date, end date, and free-text query are stored in the URL as query parameters.
9. **Implied.** Only talks that have a YouTube recording appear on the recordings page. Talks without a recording do not appear there.
10. **Implied.** The date shown for a recording is the date of the parent monthly meeting (or other parent event) that presented the talk. Talks have no independent date field today.
11. **Implied.** Chronological order uses that parent-event date.
12. **Implied.** A free-text query with no matches, or a date range with no matches, shows an empty result state rather than unrelated talks.
13. **Implied.** Clearing or omitting the filters shows the full chronological list of talks that have recordings.
14. **Implied.** Existing Talk rendering on event stable pages continues to embed a recording when `youtubeLink` is set.
15. **Implied.** Content that today only has a YouTube link in event-body prose, and that has a matching recording, is moved into the Talk model with that link so the recordings page and filters can use it.
16. **Implied.** “Author” in the free-text search means the talk’s speaker (and speaker bio text where present). The content model uses `speaker`, not `author`.

## Non-functional Requirements

1. Recordings embeds remain usable on common desktop and mobile widths used by the rest of the site.
2. Filter state in the URL can be shared or bookmarked and restores the same filtered view.
3. Free-text search covers title, speaker, abstract, and bio only when those values exist for the talk; missing fields do not exclude a talk from matching other searchable fields.

## Business Rules

1. A talk appears on the recordings page only when it has a YouTube recording link.
2. Converting event-body talk content into Talk entries is done for existing content that has a posted recording on YouTube, not for every historical monthly meeting.
3. Future or past talks without a posted recording stay without a YouTube link and stay off the recordings page.
4. The channel link target is the APS channel `https://www.youtube.com/@AlbertaPaleo`.
5. The recordings page path is `/events/monthlymeetings/recordings`.
6. Filter parameters live in the page URL.

## Acceptance Criteria

1. `/events/` contains a working link to `https://www.youtube.com/@AlbertaPaleo`.
2. Visiting `/events/monthlymeetings/recordings` shows a chronological list of talks that have recordings.
3. Each listed item shows the talk title, the parent event’s date, the speaker, and a playable YouTube iframe for that talk’s recording.
4. A talk without a YouTube recording does not appear on the recordings page.
5. Setting start and/or end date query parameters limits the list to talks whose parent-event date falls in that range.
6. Setting a free-text query parameter limits the list to talks whose title, speaker, abstract, or bio match that query when those fields exist.
7. Changing filters updates the URL query parameters; loading a URL that already has those parameters shows the matching filtered list.
8. Existing events/talks that have a posted APS YouTube recording for that talk are represented as Talk content with the YouTube link set, including cases that previously only linked YouTube in event-body prose.
9. Opening a parent event’s stable page for a talk that has a recording still shows that recording with the talk.

## Edge Cases

1. A monthly meeting has multiple speakers and one shared recording for the evening (for example January 2026). How many Talk cards and iframes appear, and which speaker/title/abstract/bio each card uses, depends on Open Questions.
2. A monthly meeting has multiple speakers and separate recordings per talk. Each talk with its own link appears as its own card.
3. A talk has a recording but no abstract or bio. It still appears on the recordings page and remains findable by title, speaker, and date filters. Free-text search simply has fewer fields to match.
4. A talk has abstract/bio only as a PDF link and not as markdown body text. Free-text search covers markdown abstract/bio “where possible”; PDF-only text is not assumed searchable unless Open Questions decide otherwise.
5. Date filters with only a start date, only an end date, or both, all work. An inverted range (start after end) yields no results or is rejected consistently—see Open Questions.
6. Free-text query is empty or whitespace-only: treated as no text filter.
7. A recording URL is present but invalid for embedding: behaviour should fail closed for that embed without breaking the rest of the list—exact fallback is an Open Question if not already covered by existing Talk embed helpers.

## Out of Scope

1. Uploading or editing videos on YouTube itself.
2. Redesigning symposium playlist pages or other non-monthly-meeting YouTube surfaces.
3. Converting every historical monthly meeting into Talk entries when no recording exists.
4. Adding a full-text search API for all site content.
5. Changing social-footer or interstitial YouTube links (they already point at the channel).

## Suggested Improvements

1. **User experience.** Also link the YouTube channel and/or the new recordings page from `/events/monthlymeetings`, since that page is where visitors already read about meeting talks. Improves discovery for people who skip `/events/`.
2. **User experience.** Add a nav item under Events (for example “Talk Recordings”) pointing at `/events/monthlymeetings/recordings`, so the page is findable without knowing the URL.
3. **User experience.** On each recordings card, link the talk title or date through to the parent event’s stable page for full context.
4. **Technical.** Prefer lazy-loading or click-to-load embeds on the recordings list so a long chronological page does not mount every iframe at once. Improves load performance and reduces third-party requests.
5. **Technical / User experience.** Give each iframe an accessible name derived from talk title and speaker, consistent with the existing Talk embed, and ensure keyboard focus is not trapped by the embed layout.
6. **User experience.** Show a short empty-state message when filters match nothing, and a count or “showing N recordings” when they do.
7. **User experience.** Default chronological order to newest-first for browsing recent talks, with oldest-first available if stakeholders prefer archive order—confirm in Open Questions before treating either as required.
8. **Technical.** When accepting suggested improvements into scope later, document `/add-event` guidance so new monthly-meeting recordings are added as Talk `youtubeLink` values rather than prose-only links.

## Open Questions

1. **Which page is “the events page” for the channel link?** The issue says the events page; `/events/` is the literal Events index. Should `/events/monthlymeetings` also get the channel link, or only `/events/`?
2. **Chronological direction.** Should the default list be newest-first or oldest-first?
3. **Scope of “existing events & talk” conversion.** Monthly meetings only, or also symposium sessions and other event types that have APS recordings?
4. **Multi-speaker, single recording.** For evenings like January 2026 with one YouTube recording and several speakers in the body: one card for the shared recording, or one Talk/card per speaker all pointing at the same video?
5. **Nav discovery.** Should the recordings page be linked from the Events submenu, only from in-page copy, or both?
6. **Query parameter names and date format.** Any preferred names (for example `q`, `start`, `end` vs `start_date`, `end_date`) and calendar-date format (`YYYY-MM-DD`)?
7. **Inverted or invalid date ranges.** Show empty results, ignore the invalid bound, or show a validation message?
8. **PDF-only abstracts/bios.** Must free-text search attempt to include PDF text, or is markdown/body text enough for “where possible”?
9. **Non-monthly-meeting Talks.** If a Symposium or other event gains a Talk with `youtubeLink`, does it appear on `/events/monthlymeetings/recordings`, or is that page monthly-meeting recordings only?

## Assumptions

1. **Assumption.** “Author” in the issue means the talk speaker and that speaker’s bio text.
2. **Assumption.** “Convert a portion of the event to a Talk (in the schema)” means using the existing Talk content collection and `event.talks` references, not inventing a new event type named Talk.
3. **Assumption.** The recordings page is limited to talks that have recordings and that belong to Monthly Meeting events, unless Open Question 3 or 9 expands that.
4. **Assumption.** Checking YouTube for posted recordings and wiring matching links is part of this work’s content outcome, not a separate ops-only task left for later.
5. **Assumption.** Cards on the recordings page are explicitly requested; this is an intentional exception to the site’s usual “cards only for interaction containers” preference for that page’s list UI.
6. **Non-binding suggestion (from stakeholder wording).** Use iframes on the recordings cards; the existing Talk embed path already does this for single-event pages.
   )
