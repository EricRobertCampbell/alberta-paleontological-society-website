Status: Done

Approved 2026-12-07 (America/Edmonton) via `/runthrough-feature` after non-blocking `/review-plan`. Implementing 2026-12-07. Done 2026-12-07 after code-review triage fixes. Follow-up 2026-12-07: shared `/recordings` page with kind + date filters; monthly and symposium wrapper routes; symposium Talk backfill.

# Plan

## Objective

Ship talk recordings for [#294](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/294): channel discovery wherever Talks render, a filterable `/events/monthlymeetings/recordings` page (newest first, click-to-load embeds), nav/monthly-meetings links, and content backfill so existing APS YouTube recordings are Talks with `youtubeLink`.

Requirements: `.ai/requirements/294-talk-recordings.md`.

## Scope

- Channel link on every content-collection Talk display (`Talk.astro`) and on recordings cards.
- Links from `/events/monthlymeetings` to the channel and recordings page.
- Events nav item “Talk Recordings”.
- New SSR page `/events/monthlymeetings/recordings` with cards (title, date, speaker, click-to-load iframe), parent-event link, URL params `q` / `start_date` / `end_date`, result count and empty state.
- Pure utilities to collect Talks with recordings from event→talk edges and filter/sort them; adjacent Vitest first.
- Content: convert January 2026 multi-speaker evening into three Talks sharing one video; audit `https://www.youtube.com/@AlbertaPaleo` and backfill matching monthly-meeting talks (and any other event types that already use Talks) with `youtubeLink`; move searchable abstract/bio onto Talk bodies when converting so free-text search works.
- Accessible iframe names (title + speaker).

## Out of scope

- `/add-event` skill updates (rejected in requirements).
- Redesigning symposium playlist pages or converting symposium-only videos that have no matching event Talk content into Talks solely for playlists.
- Uploading/editing YouTube videos.
- Searching PDF binary text.
- New public recordings API (page filters content collections in SSR).

## Architectural approach

Keep Talks as the source of truth for recordings (`youtubeLink`). Build the recordings list by walking `event.talks` → talk, keeping rows with a usable YouTube link, attaching `getStartDate(event)` and `event.slug`, sorting newest first. Do not filter by Monthly Meeting type when collecting (requirements: all Talks with recordings).

Filtering is SSR: read query params on the Astro page, apply a pure `filterTalkRecordings` helper, render. Prefer a GET form for bookmarkable URLs (same spirit as calendar/fossil-sorting). Corpus is small; no new API.

Embeds on the recordings list are **click-to-load** per card so N shared videos do not mount N players on first paint. `Talk.astro` on event pages keeps today’s eager embed when a link is present, and gains the channel link.

Content backfill is part of delivery: match channel videos to existing monthly meetings by speaker and topic; create Talk files + `talks:` refs where missing; set `youtubeLink`. Multi-speaker shared video → one Talk per speaker, same URL.

## Affected areas

- Components: `Talk.astro`; new recordings card component (or page-local card).
- Pages: new `monthlymeetings/recordings.astro`; `monthlymeetings.astro`.
- Nav: `navLinks.ts`.
- Utilities: new `talkRecordings.ts` (+ tests); reuse `youtube.ts`, `eventSorting`, `dates`, `extractReferenceId`, `APS_YOUTUBE_LINK`.
- Content: talks + monthly meeting events for recorded evenings.

## Affected files and modules

- `src/utility/talkRecordings.ts` (new)
- `src/utility/__tests__/talkRecordings.test.ts` (new) — or colocated `talkRecordings.test.ts` matching nearby convention
- `src/pages/events/monthlymeetings/recordings.astro` (new)
- `src/components/TalkRecordingCard.astro` (new, preferred) or equivalent
- `src/components/Talk.astro`
- `src/pages/events/monthlymeetings.astro`
- `src/utility/navLinks.ts`
- `src/content/talks/*` and matched `src/content/events/*monthlyMeeting.md`
- Possibly tiny helper on `youtube.ts` only if iframe title formatting needs shared logic

## Content / schema changes

No schema changes. `youtubeLink` and `talks` already exist.

Backfill (implementation will confirm each match against the channel):

- January 2026: three Talks (Kreutzer, Mueller, Egan), shared `https://www.youtube.com/watch?v=buYbvmKUaq8`.
- October 2025: already linked; optionally copy abstract/bio onto Talk body for search.
- Other monthly meetings with clear channel matches (e.g. Hall birds May 2025, Therrien Apr 2025, Kirkland Feb 2025, Jan 2025 Trick/Noad, Nov 2024 Hurst + Koning/Leckie, Oct 2024 Gross, Sept 2024 Bamforth, Jan 2024 Rust, Nov 2023 Street, and further high-confidence matches found during audit).
- Skip symposium-labeled Paleo playlist videos unless they correspond to a content-collection Talk/event we are converting under requirements.
- Skip videos with no matching event in the content collection.

## API changes

None.

## UI changes

- `Talk.astro`: APS YouTube channel link (`APS_YOUTUBE_LINK`); improve iframe `title` to include speaker when present.
- Recordings page: heading, intro, filters, count/empty state, newest-first cards with click-to-load embed and link to `/events/stable/{slug}`.
- Monthly meetings page: links to channel + recordings.
- Nav: Talk Recordings under Events.

## Utility changes

`talkRecordings.ts`:

- `TalkRecording` row type (talk fields + `eventDate`, `eventSlug`, searchable body).
- `getTalkRecordings(events, talks)`.
- `filterTalkRecordings(rows, { q?, startDate?, endDate? })` — trim `q`; case-insensitive substring over title, speaker, body; open-ended date bounds; inverted range → empty list.
- Sort newest-first by `eventDate` string.

## Testing strategy

TDD: write failing Vitest for `talkRecordings` first (collect, sort, filter `q`, one-sided and two-sided dates, inverted empty, missing fields, shared video rows). Then implement utility, page, UI, content. Existing `youtube.test.ts` stays unless a shared title helper is extracted. Manual check of recordings page filters, click-to-load keyboard use, and a stable event with embeds.

## Migration and backwards compatibility

Existing Talks without `youtubeLink` unchanged. Event pages keep working. Body-only YouTube links migrate into Talks so the recordings page can see them. Content commits are patch releases per ADR 0001.

## Security considerations

Only embed URLs from `getYouTubeEmbedUrl` (fail closed). External channel links use normal anchors (`rel` as elsewhere). Do not inject raw user HTML from query params into the page beyond escaped text content.

## Deployment considerations

SSR page (no prerender) so query-param first paint works. Timezone: use `getStartDate` date-part and `formatDateString`, never UTC `Date` slicing of date-only strings.

## Relevant ADRs and architecture docs

- Root `README.md` content collections + date handling.
- `readme/adr/0001-release-please.md` (content → patch).
- `src/pages/api/README.md` param naming precedents (`q`, `start_date`, `end_date`).

## Open questions

None blocking. During backfill, ambiguous video↔event matches are skipped and listed in verification notes / decisions rather than forced.

## Assumptions

- Param names: `q`, `start_date`, `end_date` (`YYYY-MM-DD`).
- Click-to-load (not only `loading="lazy"`) on the recordings list.
- Orphan Talks with `youtubeLink` but no parent event do not appear (walk event→talk only).
- Symposium playlist videos without a matching monthly-meeting (or other Talk-bearing) event are not converted solely to populate the recordings page.
