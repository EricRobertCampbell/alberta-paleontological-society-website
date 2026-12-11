# Findings — #294 Talk Recordings

Research for implementing talk recordings. Requirements: `.ai/requirements/294-talk-recordings.md`. Issue: [#294](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/294).

This file is research for the planner. It is not `plan.md`.

---

## 1. Relevant files

### Display surfaces

| Path                                     | Role                                                                                                                                                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/Talk.astro`              | Renders one talk: title, speaker, optional abstract PDF, optional YouTube iframe via `getYouTubeEmbedUrl`, markdown body slot, remote-speaker note. **No APS YouTube channel link today.**                                            |
| `src/components/Event.astro`             | Resolves `frontmatter.talks` with `extractReferenceId` + `getEntry('talks', …)` + `talk.render()`, then maps each into `<Talk>`. Used on home, `/events/`, monthly meetings, stable permalink, calendar, field trips, fossil sorting. |
| `src/pages/events/monthlymeetings.astro` | Upcoming APS monthly meetings only. No channel link, no recordings link.                                                                                                                                                              |
| `src/pages/events/stable/[slug].astro`   | Permalink `/events/stable/{slug}`; renders one `Event` (and thus any Talks). Not prerendered (no `export const prerender`).                                                                                                           |
| `src/utility/navLinks.ts`                | Events subnav: Monthly Meetings, Field Trips, Fossil Sorting, Calendar, Field Trip Pictures, AGM, Symposium. **No Talk Recordings item.**                                                                                             |
| `src/utility/constants.ts`               | `APS_YOUTUBE_LINK = 'https://www.youtube.com/@AlbertaPaleo'`; also in `SOCIAL_MEDIA_LINKS.youtube`.                                                                                                                                   |
| `src/components/SocialsLinks.astro`      | Footer/chrome already links the channel via `SOCIAL_MEDIA_LINKS.youtube`.                                                                                                                                                             |

### YouTube helpers

| Path                                    | Role                                                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `src/utility/youtube.ts`                | `extractYouTubeVideoId`, `getYouTubeEmbedUrl`. Supports watch / youtu.be / embed URLs; returns `null` for invalid. |
| `src/utility/__tests__/youtube.test.ts` | Thorough Vitest coverage for ID extraction and embed URL conversion (valid + invalid + null/undefined).            |

### Content schema

| Path                                    | Role                                                                                                                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/content/config.ts`                 | `eventSchema.talks`: optional `z.array(reference('talk'))`. `talkSchema`: optional `title`, `speaker`, `youtubeLink`, `abstractPdf`, `presentingRemotely`. Collection key is `talks`. |
| `src/content/talks/*.md`                | Seven talk files (see §6).                                                                                                                                                            |
| `src/content/events/*monthlyMeeting.md` | Thirty-seven monthly meeting events (see §5).                                                                                                                                         |

Note: the schema writes `reference('talk')` (singular) while runtime resolution uses `getEntry('talks', …)` and files live under `src/content/talks/`. That mismatch is pre-existing and currently works for listed refs; do not “fix” it casually without verifying Astro reference behaviour.

### Filter / URL query patterns

| Path                                          | Role                                                                               |
| --------------------------------------------- | ---------------------------------------------------------------------------------- |
| `src/pages/events/fossilsorting/images.astro` | Hybrid SSR + client `q` filter (see §3). Closest free-text + URL-query UX.         |
| `src/pages/api/fossil-sorting-images.ts`      | API: `q`, `afterId`.                                                               |
| `src/utility/fossilSorting.ts`                | `filterSpecimensByQuery` — case-insensitive substring over multiple string fields. |
| `src/pages/events/calendar.astro`             | SSR-only `year` / `month` / `partial` from `Astro.url.search`.                     |
| `src/pages/api/events.ts`                     | API date range: required `start_date` + `end_date` as `YYYY-MM-DD`.                |
| `src/pages/api/README.md`                     | Documents those API params.                                                        |

### Cards / interactive UI

| Path                                          | Role                                                                                                                                                      |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/Card.astro`                   | Minimal bordered wrapper (1px black border, padding, radius). Imported on `src/pages/index.astro` but not meaningfully used as a talk/event card pattern. |
| `src/pages/events/fossilsorting/images.astro` | Rich interactive `gallery-card` articles (button opens dialog); page-local CSS.                                                                           |
| `src/components/WhosWhoPersonCard.astro`      | Bordered card-like person block; not video-related.                                                                                                       |
| `src/components/Button.astro`                 | Shared styled `<button>` (could back click-to-load).                                                                                                      |

### Date / reference helpers

| Path                          | Role                                                                                                |
| ----------------------------- | --------------------------------------------------------------------------------------------------- |
| `src/utility/eventSorting.ts` | `getStartDate`, `getEndDate`, `sortEventsByDate`, `sortEventsAsc` / `Desc`.                         |
| `src/utility/dates.ts`        | `isDateBetween`, `splitIsoString`, `formatDateString` (timezone-safe YYYY-MM-DD → “Month D, YYYY”). |
| `src/utility/functions.ts`    | `extractReferenceId`, `generateEventDateTimeString`, `getTodayString`, `formatDate`.                |
| `src/utility/index.ts`        | Re-exports constants, nav links, event sorting helpers, `extractReferenceId`.                       |

### Existing tests (youtube / talks / events adjacency)

| Path                                               | Covers                                                         |
| -------------------------------------------------- | -------------------------------------------------------------- |
| `src/utility/__tests__/youtube.test.ts`            | YouTube URL parsing / embed.                                   |
| `src/utility/__tests__/extractReferenceId.test.ts` | Talk/event ref ID extraction (uses talk slug examples).        |
| `src/utility/__tests__/isDateBetween.test.ts`      | Inclusive YYYY-MM-DD range checks.                             |
| `src/utility/registrationDeadline.test.ts`         | Event listing / deadline helpers (adjacent to event surfaces). |
| `src/utility/functions.test.ts`                    | Event datetime display / Edmonton offset.                      |

There is **no** Vitest suite for `Talk.astro`, `Event.astro` talk resolution, talk schema, or a recordings page. No page-level test for monthly meetings.

### Architecture / ADRs that apply

| Path                                              | Relevance                                                                                                                                                            |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `README.md` — Content Collections + Date Handling | Events/talks live in content collections; `start` ISO with timezone; prod America/Edmonton vs dev UTC.                                                               |
| `readme/architecture/README.md`                   | Placeholder only — no topic docs yet for content collections or pages.                                                                                               |
| `readme/adr/0001-release-please.md`               | `content` commits cut patch releases after merge to `main`.                                                                                                          |
| `src/pages/api/README.md`                         | Existing `start_date` / `end_date` and `q` naming precedents.                                                                                                        |
| Prior plan findings                               | `.ai/plans/upcoming-meeting-talk-images/findings.md`, `.ai/plans/266-event-registration-deadline/findings.md` — Event/Talk rendering surfaces and listing behaviour. |

---

## 2. Collecting talks with `youtubeLink` + parent event date/slug

Talks have **no** date field and **no** back-reference to an event. Parentage is only `event.data.talks → talk slug`.

Practical collection algorithm:

1. `getCollection('events')` and `getCollection('talks')`.
2. Index talks by slug/id.
3. Walk every event’s `talks` array; for each ref, `extractReferenceId`, look up the talk.
4. Keep rows where `talk.data.youtubeLink` is truthy **and** `getYouTubeEmbedUrl(youtubeLink)` is non-null if the page should fail closed for bad URLs (Talk already fails closed by omitting the iframe).
5. Attach `eventSlug: event.slug`, `eventDate: getStartDate(event.data)`, optionally `eventType`, `eventTitle`.
6. Sort by `eventDate` descending (`localeCompare` on `YYYY-MM-DD`, same as `sortEventsDesc`).
7. For free-text search haystack, include `title`, `speaker`, and **raw markdown body** (`talk.body` on the collection entry — not the rendered HTML component). Do not open PDFs.

Sketch:

```ts
// Conceptual — for a new utility under src/utility/
for (const event of events) {
    for (const ref of event.data.talks ?? []) {
        const id = extractReferenceId(ref)
        const talk = id ? talkBySlug.get(id) : undefined
        if (!talk?.data.youtubeLink) continue
        recordings.push({
            talkSlug: talk.slug,
            title: talk.data.title,
            speaker: talk.data.speaker,
            youtubeLink: talk.data.youtubeLink,
            body: talk.body ?? '',
            eventSlug: event.slug,
            eventDate: getStartDate(event.data),
        })
    }
}
recordings.sort((a, b) => b.eventDate.localeCompare(a.eventDate))
```

Implications:

- A Talk with `youtubeLink` but **not** referenced by any event never appears (orphan). Today every talk file is referenced by exactly one monthly meeting.
- Multi-event reuse of one talk is not present; if it appeared later, the walk would emit one card per parent event unless deduped.
- Requirements say list **all** Talks with recordings across event types, not only Monthly Meetings — so do **not** filter `type === 'Monthly Meeting'` when building the recordings list. The URL still lives under `/events/monthlymeetings/recordings`.

Today only **one** talk has `youtubeLink` (`2025-10-17-tako-koning-joggins`). January 2026 has a shared recording in **event body prose**, not Talk refs (§5–6).

---

## 3. Client-side vs SSR URL query filters

### Fossil-sorting images (hybrid) — `/events/fossilsorting/images`

SSR reads `q` from the request URL and filters the first paint:

```10:13:src/pages/events/fossilsorting/images.astro
// Get query parameter from URL
const { url } = Astro;
const searchParams = new URLSearchParams(url.search);
const searchQuery = searchParams.get("q")?.trim() || "";
```

Client then `history.pushState`s `q` and fetches `/api/fossil-sorting-images?q=…` for subsequent search/reset without full navigation. On load, if `q` is already present, client **does not** re-fetch (SSR already rendered results).

Param name: **`q`**. Empty/whitespace → no text filter (`filterSpecimensByQuery` early-returns).

### Calendar (SSR-only) — `/events/calendar`

```67:74:src/pages/events/calendar.astro
const {url} = Astro
const searchParams = new URLSearchParams(url.search);
// ...
const rawYear = searchParams.get('year')
const rawMonth = searchParams.get('month')
const partial = searchParams.get('partial') === 'true'
```

Navigation changes the URL and re-requests the page. No client filter state.

### Events API (server) — `GET /api/events`

Params: **`start_date`**, **`end_date`** (both required, `YYYY-MM-DD`, start ≤ end). Good naming precedent for date filters; recordings requirements allow one-sided ranges and empty-on-inverted-range, which differs from the API’s 400 on inverted/missing.

### Fit for recordings

Corpus will stay small (dozens of Talks at most after content conversion). Prefer **SSR (or soft navigation) filtering of content-collection data** over a new public API:

- Read `start_date`, `end_date`, `q` from `Astro.url.search` on `src/pages/events/monthlymeetings/recordings.astro`.
- Apply filters in a pure utility (unit-testable).
- Sync URL via form `method="get"` and/or `history.pushState` + `location.assign` / fetch-less re-filter of SSR-embedded JSON.

Fossil-sorting’s API+pushState pattern is heavier than needed unless the planner wants live filtering without reload; the important reuse is **param names** (`q`, `start_date`, `end_date`) and **bookmarkable URL state**.

Suggested filter semantics (from requirements + existing helpers):

| Param          | Behaviour                                                                           |
| -------------- | ----------------------------------------------------------------------------------- |
| `q`            | Trim; empty → no text filter; case-insensitive substring over title, speaker, body. |
| `start_date`   | Optional `YYYY-MM-DD`; keep `eventDate >= start_date`.                              |
| `end_date`     | Optional `YYYY-MM-DD`; keep `eventDate <= end_date`.                                |
| both, inverted | Empty result set (requirements assumption), not HTTP 400.                           |

`isDateBetween` today requires both ends; for optional ends, compose with `getStartDate`-style string compares or a thin wrapper.

---

## 4. Existing CSS / card patterns for interactive cards

- **`Card.astro`**: generic border + radius; not used as a media/list pattern.
- **Fossil gallery cards**: `article.gallery-card` with button, image, details; interactive container justified by opening a dialog. Local styles in `images.astro`.
- **Talk embed layout** (reuse for recordings iframe chrome):

```111:118:src/components/Talk.astro
    .talk-video-wrapper {
        width: 100%;
        aspect-ratio: 16 / 9;
    }
    .talk-video {
        width: 100%;
        height: 100%;
        border: none;
    }
```

- Requirements **explicitly request cards** on the recordings list (exception to the site’s usual “cards only for interaction” preference). A page-local card (or a small `TalkRecordingCard` component) with title/date/speaker + click-to-load / lazy embed is appropriate. Interaction justification: play control / expand embed, plus links to the parent event.

- Current Talk iframe `title` is `title || "YouTube video player"` — **speaker is not included**. Requirements for recordings (and consistency) want an accessible name from **title and speaker**.

---

## 5. Monthly meeting events: talks refs and YouTube in body

**37** files matching `src/content/events/*monthlyMeeting*`.

### With `talks:` refs (7)

| Event file                     | Talk slug(s)                                     | Notes                                                                                                    |
| ------------------------------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `2025-10-17-monthlyMeeting.md` | `2025-10-17-tako-koning-joggins`                 | Only meeting whose Talk already has `youtubeLink`. Event body still duplicates abstract/bio in markdown. |
| `2026-09-18-monthlyMeeting.md` | `2026-09-18-luke-nelson-enchodus`                | Future; no recording yet.                                                                                |
| `2026-10-16-monthlyMeeting.md` | `2026-10-16-christiana-garros-morrin-bridge`     | Future; no recording yet.                                                                                |
| `2026-11-20-monthlyMeeting.md` | `2026-11-20-tako-koning-driftwood`               | Future; no recording yet.                                                                                |
| `2027-01-15-monthlyMeeting.md` | `2027-01-15-ilaria-paparella-marine-reptiles`    | Future; no recording yet.                                                                                |
| `2027-02-19-monthlyMeeting.md` | `2027-02-19-christina-barron-ortiz-lockhart-pit` | Future; no recording yet.                                                                                |
| `2027-04-16-monthlyMeeting.md` | `2027-04-16-don-brinkman-central-asia`           | Future; no recording yet.                                                                                |

No non–monthly-meeting events currently set `talks:`.

### YouTube link in event **body** (1 monthly meeting)

| Event file                     | Link                                          | Speakers in body                                                                          |
| ------------------------------ | --------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `2026-01-16-monthlyMeeting.md` | `https://www.youtube.com/watch?v=buYbvmKUaq8` | Katie Kreutzer, Andre Mueller, Ben Egan — shared evening recording; **no** `talks:` refs. |

This is the requirements edge case: convert to **three Talk entries**, each with the same `youtubeLink`, each with that speaker’s title/abstract/bio from the event body; set `talks:` on the event; remove or slim the prose duplicate as appropriate.

### Other YouTube in content (out of Talk model / often out of scope)

- Symposium / announcements link playlists or channel (e.g. `2023-03-18-symposium.md`, `2024-03-16-paleoSymposium1.md`, Paleo 2023/2024 announcement playlists). Requirements leave redesigning those surfaces out of scope, but **Assumption 4** still expects checking APS YouTube for posted recordings that match existing events/talks and converting those into Talks where applicable.

### Full monthly meeting file list

```
2023-04-21, 2023-09-15, 2023-10-20, 2023-11-17, 2023-12-08,
2024-01-19, 2024-02-16, 2024-04-19, 2024-05-10, 2024-09-20,
2024-10-18, 2024-11-15, 2024-12-13,
2025-01-17, 2025-02-21, 2025-04-11, 2025-05-09, 2025-09-19,
2025-10-17*, 2025-11-21, 2025-12-12,
2026-01-16†, 2026-02-20, 2026-04-17, 2026-05-08, 2026-09-18*,
2026-10-16*, 2026-11-20*, 2026-12-11, 2027-01-15*, 2027-02-19*,
2027-04-16*, 2027-05-14, 2027-09-17, 2027-10-15, 2027-11-19, 2027-12-10
```

`*` = has `talks:` · `†` = YouTube in body only

Most historical meetings keep speaker/title/abstract only in event markdown. Per business rules, convert **only** when a matching APS YouTube recording exists—not every historical meeting.

---

## 6. All talk files and `youtubeLink` status

| Talk file                                           | title / speaker (frontmatter)          | `youtubeLink`                          | Body                                                                   |
| --------------------------------------------------- | -------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------- |
| `2025-10-17-tako-koning-joggins.md`                 | Joggins, Nova Scotia / Tako Koning…    | **Yes** `https://youtu.be/mHm55ItFQ8U` | **Empty** (abstract/bio live on parent event body + PDF link on event) |
| `2026-09-18-luke-nelson-enchodus.md`                | Enchodus talk / Luke Nelson…           | No                                     | Bio + Abstract markdown; has `abstractPdf`, `presentingRemotely`       |
| `2026-10-16-christiana-garros-morrin-bridge.md`     | Morrin Bridge / Christiana Garros…     | No                                     | Bio + Abstract; `abstractPdf`                                          |
| `2026-11-20-tako-koning-driftwood.md`               | Driftwood Canyon / Tako Koning…        | No                                     | Bio + Abstract + figures; `abstractPdf`                                |
| `2027-01-15-ilaria-paparella-marine-reptiles.md`    | Mosasaurs… / Ilaria Paparella…         | No                                     | Bio + Abstract; `abstractPdf`                                          |
| `2027-02-19-christina-barron-ortiz-lockhart-pit.md` | Lockhart Pit / Christina Barron-Ortiz… | No                                     | Bio + Abstract; no PDF                                                 |
| `2027-04-16-don-brinkman-central-asia.md`           | Central Asia… / Don Brinkman…          | No                                     | **Empty** body                                                         |

**Recordings page today (before content work):** only the October 2025 Tako Koning talk would appear.

**Search gap for that talk:** free-text over talk title/speaker/body would **not** search the abstract/bio sitting only on the event markdown or only in a PDF. Requirements say search talk abstract/bio where those fields exist as markdown/body; PDF binary is out of scope. Content conversion should move searchable prose onto the Talk body when converting recorded evenings (and optionally backfill October 2025).

---

## 7. Architecture docs / ADRs

- No dedicated architecture topic docs under `readme/architecture/` (only README + TEMPLATE).
- Rely on root `README.md` (content collections, date/timezone), `src/pages/api/README.md` (query param conventions), ADR `0001-release-please` (content commits → patch release).
- Site is Astro `output: 'server'` (from prior plan findings). Monthly meetings / events listings are request-time SSR; several static brochure pages set `prerender = true`. A recordings page with query filters should stay **SSR (no prerender)** so bookmarks with `?q=&start_date=` work on the server first paint—same idea as calendar and fossil-sorting images.

---

## 8. Reusable helpers for event dates

From `src/utility/eventSorting.ts`:

```40:47:src/utility/eventSorting.ts
export const getStartDate = (frontmatter: any): string => {
    if (frontmatter.startDate) {
        return frontmatter.startDate
    }
    if (frontmatter.start) {
        return frontmatter.start.split('T')[0]
    }
    return ''
}
```

- Prefer `getStartDate(event.data)` for the recordings card date and sort key (calendar date in America/Edmonton as encoded in the ISO offset, not `new Date()` parsing of date-only strings).
- Display with `formatDateString` from `src/utility/dates.ts` (avoids UTC shift on `YYYY-MM-DD`).
- Range checks: `isDateBetween` when both bounds exist; otherwise compare strings for open-ended ranges.
- `extractReferenceId` for talk refs (already tested with talk slug examples).
- `getYouTubeEmbedUrl` / `extractYouTubeVideoId` for iframes and fail-closed embeds.
- `APS_YOUTUBE_LINK` for channel CTAs.
- Fossil-sorting’s `filterSpecimensByQuery` is a good **pattern** for multi-field substring search; recordings should get a dedicated `filterTalkRecordings` (or similar) rather than overloading specimen types.

---

## 9. Potential problems

1. **Timezone / calendar date**  
   Event `start` values include `-06:00` / `-07:00`. `getStartDate` takes the date part before `T`, which matches how the rest of the site treats “event day.” Do not use `new Date(iso).toISOString().slice(0,10)` (UTC drift). Dev is UTC; prod is America/Edmonton (`README.md`) — listings already live with that; recordings sorting should use the same string date helpers.

2. **Multi-talk / shared video evenings**  
   January 2026: one video, three speakers → three Talks, three cards, same `youtubeLink`. Lazy/click-to-load must be **per card** so three iframes are not all mounted until requested. Same pattern if two talks ever share a video later.

3. **Search across rendered markdown**  
   Do **not** search rendered HTML from `talk.render()`. Use `talk.body` (raw markdown) plus frontmatter title/speaker. Searching only rendered output would be fragile (HTML tags) and harder to unit test. PDFs (`abstractPdf`) are not searched. Empty-body talks (Oct 2025, Apr 2027 Brinkman) are only findable by title/speaker until body text is filled.

4. **Duplicate content**  
   Several meetings keep talk prose on the **event** body even when a Talk ref exists (Oct 2025). Recordings search will miss that prose unless it is moved onto the Talk.

5. **Orphan / missing parent**  
   List is built from event→talk edges. A Talk with `youtubeLink` but no parent event is invisible. Conversely, body-only YouTube links never appear until converted to Talks.

6. **Invalid embed URLs**  
   Follow `getYouTubeEmbedUrl` → omit iframe (Talk behaviour). Card should still show title/date/speaker/links.

7. **Nav / IA**  
   Adding “Talk Recordings” under Events in `navLinks.ts` is straightforward; monthly meetings page needs explicit links to channel + recordings (requirements).

8. **Channel link placement on Talk**  
   “Wherever a Talk is displayed” includes `Talk.astro` on event pages **and** recordings cards. Prefer adding the channel link once in `Talk.astro` so every Event surface inherits it; recordings cards either reuse Talk (maybe without auto-iframe) or duplicate a small channel link for consistency.

9. **Iframe performance / a11y**  
   Talk today mounts iframes eagerly. Recordings must not. Click-to-load (poster + button → then iframe) is easier to reason about for keyboard focus than dozens of lazy iframes; `loading="lazy"` alone still creates many browsing contexts. Accessible name must include title + speaker. Avoid focus traps (native iframe is OK if not covered by inert overlays).

10. **Content discovery on YouTube**  
    Assumption 4: checking the channel for additional posted recordings and wiring Talks is in scope for implementation. Repo currently encodes only two known video URLs (Oct 2025 talk + Jan 2026 event body). Symposium playlists are separate and mostly out of UI scope.

11. **Schema reference name**  
    `reference('talk')` vs collection `talks` — pre-existing; verify before changing.

---

## 10. Technical approach sketch (for the planner — not final `plan.md`)

### Page structure

- New route: `src/pages/events/monthlymeetings/recordings.astro` → `/events/monthlymeetings/recordings`.
- Layout: `Layout` + `HeadingWithBackground` (same family as monthly meetings).
- Intro: short copy + links to `APS_YOUTUBE_LINK` and back to `/events/monthlymeetings`.
- Filter form (`method="get"`): `start_date`, `end_date` (`<input type="date">`), `q` text field, submit + clear.
- Result meta: “Showing N recordings” or empty-state message.
- List: newest-first cards.

### Utilities (proposed)

- `src/utility/talkRecordings.ts` (name flexible):
    - `getTalkRecordings(events, talks)` → rows with parent `eventDate` / `eventSlug`.
    - `filterTalkRecordings(rows, { q, startDate, endDate })`.
    - Search haystack: title, speaker, body; skip missing fields.
- Reuse `getStartDate`, `formatDateString`, `getYouTubeEmbedUrl`, `extractReferenceId`, `APS_YOUTUBE_LINK`.
- Vitest adjacent: `src/utility/__tests__/talkRecordings.test.ts` (or `talkRecordings.test.ts` beside the module—match nearby convention).

### Filter param names

Align with existing site/API:

- `q` — free text (fossil-sorting images).
- `start_date` / `end_date` — `YYYY-MM-DD` (events API).

Example: `/events/monthlymeetings/recordings?start_date=2025-01-01&end_date=2026-12-31&q=amber`

### Embed strategy: click-to-load vs lazy iframe

**Prefer click-to-load per card** for the recordings list:

- Initial paint: title, date, speaker, event link(s), channel link, and a button (“Play recording”) or thumbnail placeholder.
- On activation: inject iframe with `src={embedUrl}`, `title` like `${title} — ${speaker}` (handle missing parts).
- Keeps N large lists from mounting N YouTube players; satisfies “lazy-loaded or click-to-load.”
- Optional enhancement: `loading="lazy"` only if a card’s iframe is already open.

Keep **eager embed** on `Talk.astro` for single-event pages (current behaviour; requirements imply event pages still show the recording).

### Channel link on Talk component

Add a visible text link in `Talk.astro` (e.g. after header or near the video): “APS YouTube channel” → `APS_YOUTUBE_LINK`, `rel` as appropriate for external. That covers every Event surface automatically.

On recordings cards, either:

- render a slim variant / shared fragment that includes the same channel link, or
- rely on page-level channel link **plus** per-card link if the card does not use `Talk.astro`.

Requirements: channel link wherever a content-collection Talk is displayed — safest to put it in `Talk.astro` and reuse or mirror on recordings cards.

### Other UI / nav / content

- `navLinks.ts`: add Events subheading → `/events/monthlymeetings/recordings` (“Talk Recordings”).
- `monthlymeetings.astro`: paragraph/links to channel + recordings page.
- Content: convert Jan 2026 into three Talks + `talks:` refs; audit APS YouTube for other posted recordings and convert matching events; optionally move Oct 2025 abstract/bio onto the Talk body for search.
- Do **not** change `/add-event` skill (out of scope / rejected).

### Testing strategy (planner hint)

1. Failing unit tests for collection/filter/sort helpers first.
2. Extend youtube tests only if embed title helpers or new wrappers appear.
3. Manual/accessibility pass on recordings filters, empty state, keyboard click-to-load, iframe name.
4. `npm run test` / `npm run build`.

### Delivery

Branch naming for implementation: `cursor/iss-294-talk-recordings` (already in use as base `cursor/iss-294-talk-recordings-12a7`). PR into `main` with `Closes #294`; do not merge.

---

## Quick inventory snapshot

| Metric                                | Count            |
| ------------------------------------- | ---------------- |
| Monthly meeting event files           | 37               |
| Monthly meetings with `talks:`        | 7                |
| Monthly meetings with YouTube in body | 1 (`2026-01-16`) |
| Talk collection files                 | 7                |
| Talks with `youtubeLink` set          | 1                |
| Non-monthly events with `talks:`      | 0                |
| Existing recordings-list page         | None             |

---

## 11. YouTube channel inventory (2026-12-07 audit)

Source: `yt-dlp --flat-playlist` on `https://www.youtube.com/@AlbertaPaleo/videos`.

High-confidence monthly-meeting matches for backfill (confirm during implementation):

| Video ID      | Title (short)                               | Likely event                           |
| ------------- | ------------------------------------------- | -------------------------------------- |
| `mHm55ItFQ8U` | Joggins — Tako Koning                       | 2025-10-17 (already Talk + link)       |
| `buYbvmKUaq8` | Palaeoentomology — Egan & Kreutzer          | 2026-01-16 (body link; three speakers) |
| `p_jebWmsrHs` | Evolution of Birds — Ashley Hall            | 2025-05-09                             |
| `GG_QgRIkMQ8` | What really killed the dinosaurs — Therrien | 2025-04-11                             |
| `sNSQecSp40o` | Eggs, Nests… — Kirkland                     | 2025-02-21                             |
| `KHfxiDR6wjI` | ROM Early Life — Mona Trick                 | 2025-01-17                             |
| `zkiARmh5PEA` | Dinosaurs on Stamps — Jon Noad              | 2025-01-17                             |
| `rHgp9AbGpXQ` | Human-Fossil Interactions — Sally Hurst     | 2024-11-15                             |
| `fSZgxKM2DIM` | Great Sand Hills — Koning & Leckie          | 2024-11-15                             |
| `HX-wnGdXqYQ` | North American Buffalo — Cory Gross         | 2024-10-18                             |
| `fqW0DWKxAQk` | Pipestone Creek — Bamforth                  | 2024-09-20                             |
| `WK5pCw0NLUM` | Last Primate… — Kathleen Rust               | 2024-01-19                             |
| `N9fx_-_wZww` | Mesozoic marine reptiles — Hallie Street    | 2023-11-17                             |

Other channel videos include Paleo 2025 symposium titles, tutorials, and talks without an obvious content-collection match (e.g. Divay microvertebrates, Messel Pit, Springbank, Placoderms). Treat those as skip-unless-matched during implementation.
