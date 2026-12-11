# Decisions — #294 Talk Recordings

## Decision: Continue from existing requirements (no second `/requirements` pass)

**Alternatives:** Re-run `/requirements` before planning; proceed from `.ai/requirements/294-talk-recordings.md`.

**Choice:** Proceed. Requirements are complete with no open questions. Recorded under `/runthrough-feature`.

## Decision: SSR page filters without a new API

**Alternatives:** New `/api/talk-recordings`; client-only filter; hybrid fossil-sorting API pattern.

**Choice:** SSR + GET form using content collections. Corpus is small; bookmarkable URLs without a new public contract.

## Decision: Lazy iframes on the recordings list (revised)

**Alternatives:** Click-to-load per card; fully eager iframes (like `Talk.astro`); native `loading="lazy"` only.

**Original choice:** Click-to-load per card, to avoid mounting many YouTube players on first paint.

**Revised choice (2026-12-11, America/Edmonton):** Stakeholder rejected the black “Play recording” placeholder. Use real YouTube iframes in each card with `loading="lazy"` so off-screen embeds stay deferred while visible cards show the normal player chrome.

## Decision: Query param names `q`, `start_date`, `end_date`

**Alternatives:** `query` / `start` / `end`; custom names.

**Choice:** Match fossil-sorting (`q`) and events API (`start_date` / `end_date`). Stakeholder had no preference.

## Decision: Collect recordings via event→talk edges only

**Alternatives:** List all Talks with `youtubeLink` even if orphaned; filter to Monthly Meeting parents only.

**Choice:** Walk parents so each card has a date and stable link. Do not restrict to Monthly Meeting type (requirements). Orphans stay off the page.

## Decision: Backfill from channel with high-confidence matches only

**Alternatives:** Convert every historical monthly meeting; convert every channel video into a Talk.

**Choice:** Match by speaker + topic to existing events. Skip ambiguous and symposium-only playlist items without a Talk-bearing event. Per requirements business rules and user request to include backfill from `@AlbertaPaleo`.

## Assumption: January 2026 Andre Mueller uses the shared evening recording

**Alternatives:** Only Kreutzer + Egan (video title); omit Mueller; invent a separate URL.

**Choice:** Per requirements (one card per speaker for shared recording), Mueller also gets `buYbvmKUaq8`.

## Decision: Implement on `cursor/iss-294-talk-recordings-12a7`

**Alternatives:** New stacked branch off the requirements branch.

**Choice:** Same issue branch already holds requirements and PR #303 into `main`; extend that PR with implementation.
