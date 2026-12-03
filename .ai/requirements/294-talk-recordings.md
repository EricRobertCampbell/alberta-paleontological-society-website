# Requirements

## Objective

Visitors can discover APS’s YouTube channel wherever structured Talks are shown, find recorded talks on a dedicated recordings page (newest first), watch those recordings, and filter that list by date range and free text. Existing event content that has a posted recording is represented as structured Talks with YouTube links—one Talk per speaker even when several speakers share one video.

## Background

Public visitors already encounter APS events in these places:

- `/events/` lists today’s, upcoming, and past APS events, and links to the monthly meetings page.
- `/events/monthlymeetings` describes monthly meetings and lists upcoming Monthly Meeting events.
- `/events/stable/{slug}` is the permalink for one event. When an event references Talks, those Talks render there (and anywhere else `Event` / `Talk` are used).
- The Events nav includes Monthly Meetings, Field Trips, Fossil Sorting, Calendar, Field Trip Pictures, AGM, and Symposium. There is no Recordings item.
- Site chrome already links to the APS YouTube channel (`https://www.youtube.com/@AlbertaPaleo`) via social links. That same URL is the site constant `APS_YOUTUBE_LINK`. Symposium pages and some announcements link to playlists or the channel, but Talk display surfaces and `/events/monthlymeetings` do not systematically deep-link the channel for viewers of talks.

Talks are already a separate content collection, not an event type. An event may optionally reference one or more talks. A talk may have a title, speaker, optional `youtubeLink`, optional abstract PDF path, and a markdown body that typically holds Bio and Abstract sections. When an event page renders a talk with a `youtubeLink`, the existing Talk display embeds that video.

Today only a minority of monthly meetings use Talk refs. Most older monthly meetings keep speaker, title, abstract, and bio only in the event markdown body. One monthly meeting (January 2026) already has a YouTube recording link in the event body for a multi-speaker evening, without Talk refs. One Talk already has a `youtubeLink` (October 2025, Tako Koning). Several future monthly meetings already use Talk refs but have no recording yet.

There is no `/events/monthlymeetings/recordings` page. No existing list page combines start/end date filters with free-text search over talk title, speaker, abstract, and bio. Closest patterns elsewhere: fossil-sorting images free-text `q` stored in the URL, and the events API’s `start_date` / `end_date` range filters.

Issue: [#294](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/294).

## Functional Requirements

1. **Requested.** Wherever a Talk (content-collection Talk) is displayed, visitors can reach the APS YouTube channel at `https://www.youtube.com/@AlbertaPaleo`.
2. **Requested.** `/events/monthlymeetings` also links to the APS YouTube channel and to `/events/monthlymeetings/recordings`.
3. **Requested.** For existing events and talks that already have a recording posted on APS’s YouTube channel, the talk portion of that event is represented as a Talk in the content model, and that Talk includes the YouTube link for the recording. This applies to any event type that uses Talks (not only Monthly Meetings).
4. **Requested.** When one evening has multiple speakers and a single shared recording, each speaker is a separate Talk (and a separate recordings-page card), each with that same YouTube link, and with that speaker’s own title, abstract, and bio where available.
5. **Requested.** A new public page exists at `/events/monthlymeetings/recordings`.
6. **Requested.** That page lists talks that have recordings, newest first by parent-event date.
7. **Requested.** Each listed talk is shown in a card with the talk title, date, speaker, and an iframe for the recording.
8. **Requested.** Each recordings card links through to the parent event’s stable page (via the talk title and/or date).
9. **Requested.** The page lets visitors filter by start date and end date.
10. **Requested.** The page lets visitors run a free-text query that searches the talk title, author/speaker, abstract, and author bios where those fields exist.
11. **Requested.** The start date, end date, and free-text query are stored in the URL as query parameters.
12. **Requested.** The Events nav includes an item pointing at `/events/monthlymeetings/recordings` (for example “Talk Recordings”).
13. **Requested.** On the recordings list, embeds are lazy-loaded or click-to-load so the page does not mount every iframe up front.
14. **Requested.** Each recordings iframe has an accessible name derived from talk title and speaker, consistent with the existing Talk embed, and the embed layout does not trap keyboard focus.
15. **Requested.** The recordings page shows a short empty-state message when filters match nothing, and a count or “showing N recordings” when results are present.
16. **Implied.** Only talks that have a YouTube recording appear on the recordings page. Talks without a recording do not appear there.
17. **Implied.** A talk with a recording appears on the recordings page regardless of the parent event’s type (Monthly Meeting, Symposium, or other), as long as it is a Talk in the schema with a YouTube link.
18. **Implied.** The date shown for a recording is the date of the parent event that presented the talk. Talks have no independent date field today.
19. **Implied.** Chronological order uses that parent-event date, newest first.
20. **Implied.** A free-text query with no matches, or a date range with no matches, shows the empty result state rather than unrelated talks.
21. **Implied.** Clearing or omitting the filters shows the full newest-first list of talks that have recordings.
22. **Implied.** Existing Talk rendering on event pages continues to embed a recording when `youtubeLink` is set.
23. **Implied.** Content that today only has a YouTube link in event-body prose, and that has a matching recording, is moved into the Talk model with that link so the recordings page and filters can use it.
24. **Implied.** “Author” in the free-text search means the talk’s speaker (and speaker bio text where present). The content model uses `speaker`, not `author`.

## Non-functional Requirements

1. Recordings embeds remain usable on common desktop and mobile widths used by the rest of the site.
2. Filter state in the URL can be shared or bookmarked and restores the same filtered view.
3. Free-text search covers title, speaker, abstract, and bio only when those values exist for the talk; missing fields do not exclude a talk from matching other searchable fields.
4. The recordings list does not load every YouTube iframe at once on first paint (lazy-load or click-to-load).

## Business Rules

1. A talk appears on the recordings page only when it has a YouTube recording link.
2. Converting event-body talk content into Talk entries is done for existing content that has a posted recording on YouTube, not for every historical event without a recording.
3. Future or past talks without a posted recording stay without a YouTube link and stay off the recordings page.
4. The channel link target is the APS channel `https://www.youtube.com/@AlbertaPaleo`.
5. The recordings page path is `/events/monthlymeetings/recordings`.
6. Filter parameters live in the page URL.
7. Multi-speaker evenings with one shared video still produce one Talk and one card per speaker, each pointing at that video.
8. Default list order is newest parent-event date first.

## Acceptance Criteria

1. Every surface that displays a content-collection Talk includes a working link to `https://www.youtube.com/@AlbertaPaleo`.
2. `/events/monthlymeetings` links to that channel and to `/events/monthlymeetings/recordings`.
3. The Events nav includes a working link to `/events/monthlymeetings/recordings`.
4. Visiting `/events/monthlymeetings/recordings` shows talks that have recordings, newest first.
5. Each listed item shows the talk title, the parent event’s date, the speaker, and a playable YouTube iframe for that talk’s recording (after lazy-load or click-to-load as implemented).
6. Each card links to the parent event’s `/events/stable/{slug}` page.
7. A talk without a YouTube recording does not appear on the recordings page.
8. A talk with a YouTube recording appears on the recordings page even when its parent event is not a Monthly Meeting.
9. Setting start and/or end date query parameters limits the list to talks whose parent-event date falls in that range.
10. Setting a free-text query parameter limits the list to talks whose title, speaker, abstract, or bio match that query when those fields exist.
11. Changing filters updates the URL query parameters; loading a URL that already has those parameters shows the matching filtered list.
12. Existing events/talks that have a posted APS YouTube recording for that talk are represented as Talk content with the YouTube link set, including cases that previously only linked YouTube in event-body prose.
13. For a multi-speaker evening with one shared recording, the recordings page shows one card per speaker, each with that speaker’s identity and the shared video.
14. Opening a parent event’s page for a talk that has a recording still shows that recording with the talk.
15. With no filter matches, the page shows an empty-state message. With matches, it indicates how many recordings are shown.
16. Iframes used on the recordings page have accessible names derived from title and speaker.

## Edge Cases

1. A monthly meeting has multiple speakers and one shared recording for the evening (for example January 2026): one Talk and one card per speaker, each with the same YouTube link and that speaker’s title/abstract/bio where available.
2. A monthly meeting has multiple speakers and separate recordings per talk: each talk with its own link appears as its own card.
3. A talk has a recording but no abstract or bio: it still appears and remains findable by title, speaker, and date filters.
4. A talk has abstract/bio only as a PDF link and not as markdown body text: free-text search covers markdown/body text only; PDF binary text is not searched.
5. Date filters with only a start date, only an end date, or both, all work. An inverted range (start after end) yields no results.
6. Free-text query is empty or whitespace-only: treated as no text filter.
7. A recording URL is present but invalid for embedding: that card fails closed for the embed without breaking the rest of the list, following the same helpers used by the existing Talk embed where possible.
8. Several Talks share one video: each card still embeds (or click-to-loads) that video independently; lazy-load behaviour still applies per card.

## Out of Scope

1. Uploading or editing videos on YouTube itself.
2. Redesigning symposium playlist pages or other hand-written non-Talk YouTube surfaces (symposium pages that are not content-collection Talks).
3. Converting every historical event into Talk entries when no recording exists.
4. Adding a full-text search API for all site content.
5. Changing social-footer or interstitial YouTube links (they already point at the channel).
6. Updating the `/add-event` skill (see Suggested Improvements — pending decision after elaboration).

## Suggested Improvements

1. **Technical — `/add-event` skill guidance (not yet accepted; elaboration below).** Document agent guidance so new or updated events with recordings set Talk `youtubeLink` instead of prose-only YouTube links in the event body.

### Elaboration: `/add-event` skill guidance

**What `/add-event` is today.** `/add-event` is the agent skill for adding or updating content-collection events. It already knows Talks exist: it says to add a talk file when the event has a speaker abstract, bio, or YouTube link; Talk frontmatter may include optional `youtubeLink` (watch URL, not embed). It does **not** tell the agent to actively look for a recording URL in the source, to prefer `youtubeLink` over a markdown YouTube link in the event body, or to backfill `youtubeLink` when updating an event after a recording is posted.

**Problem this suggestion addresses.** Issue #294’s content work will convert existing prose-only links (and missing Talk refs) into structured Talks with `youtubeLink`. Without a skill update, the next `/add-event` run that finds a recording in an email, bulletin, or poster can recreate the old pattern: a `[YouTube recording](...)` line in the event body and nothing on the Talk. Those talks would then be invisible to the recordings page and its filters until someone notices and migrates them again.

**What accepting would change.** Docs-only edits to `.agents/skills/add-event/SKILL.md` (and related checks), for example:

- When the source states a recording URL, create or update a Talk and set `youtubeLink` to a watch URL.
- Do not rely on event-body markdown alone for the recording when a Talk is appropriate.
- When updating an existing event/talk and the new source adds a recording, set or update `youtubeLink` without inventing one when the source is silent.
- Multi-speaker + one video: one Talk per speaker, same `youtubeLink` on each (aligned with the accepted product rule).

That does not change public site behaviour by itself; it changes how future content agents write files so the recordings feature stays populated.

**What rejecting (or deferring) means.** This issue still migrates existing recorded talks once. Future recordings depend on whoever authors content remembering to use `youtubeLink`. Risk is process drift, not a gap in the #294 page itself.

**Effort / risk.** Small documentation change; low risk; no runtime dependency. It is orthogonal to building the recordings page and can ship in the same PR or a follow-up.

**Decision needed.** Accept into Functional Requirements for this issue, defer to a follow-up, or reject.

## Open Questions

1. **`/add-event` skill update.** Accept the elaborated suggestion into this issue’s scope, defer it, or reject it? (See Suggested Improvements.)

## Assumptions

1. **Assumption.** “Author” in the issue means the talk speaker and that speaker’s bio text.
2. **Assumption.** “Convert a portion of the event to a Talk (in the schema)” means using the existing Talk content collection and `event.talks` references, not inventing a new event type named Talk.
3. **Assumption.** The recordings page lists every content-collection Talk that has a YouTube recording, including non–Monthly Meeting parents. The URL stays `/events/monthlymeetings/recordings` as originally requested.
4. **Assumption.** Checking YouTube for posted recordings and wiring matching links is part of this work’s content outcome, not a separate ops-only task left for later.
5. **Assumption.** Cards on the recordings page are explicitly requested; this is an intentional exception to the site’s usual “cards only for interaction containers” preference for that page’s list UI.
6. **Assumption.** Query parameter names and calendar-date format may follow existing site patterns (for example `q` plus `YYYY-MM-DD` start/end names consistent with nearby APIs/pages). The stakeholder has no preference.
7. **Assumption.** An inverted date range yields an empty result set.
8. **Assumption.** Free-text search does not extract text from abstract PDF files; markdown/body abstract and bio are enough for “where possible.”
9. **Assumption.** “Wherever a Talk is displayed” means every UI that renders a content-collection Talk (including the existing Talk component on event pages and the new recordings cards), not unrelated free-text mentions of the word “talk.”
10. **Non-binding suggestion (from stakeholder wording).** Use iframes on the recordings cards; the existing Talk embed path already does this for single-event pages.

## Change log

- **2026-12-03 (America/Edmonton):** Incorporated stakeholder answers for issue #294 open questions: channel link wherever Talks display; newest-first; conversion/listing for Talks across event types; one card per speaker for shared recordings; Events nav item; no preference on query param names. Accepted suggested improvements for monthly-meetings links, nav, parent-event card links, lazy/click-to-load embeds, accessible iframe names, empty-state/count, and newest-first. Left `/add-event` skill guidance unaccepted and elaborated it for a decision. Resolved former open questions on PDF search and inverted ranges as assumptions.
