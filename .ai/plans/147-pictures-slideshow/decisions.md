# Decisions — 147 pictures slideshow

## decision: JSON data collection for field-trip sets

**Choice.** Store trips in `src/content/fieldTripPictures/sets.json` with a `file()` loader collection, not markdown content entries and not an inline page array.

**Alternatives.** Keep data only on the page; use a content collection of markdown files per trip; reuse `fossilSortingImages` shape without trip grouping.

**Why.** Requirements ask for structured content with required alt so editors do not edit component internals. Trips need titles and ordered picture lists; JSON + `file()` matches fossil-sorting images. Markdown bodies are unused here.

## decision: Pure utility owns end-mode and reduced-motion policy

**Choice.** Put index/end-mode/autoplay-interval logic in `src/utility/picturesSlideshow.ts` and test it with Vitest. Keep Astro markup and DOM wiring in the component.

**Alternatives.** All logic in the component script; a small client-only JS module under `public/scripts/`.

**Why.** Repo tests pure utilities only. End-mode behaviour is easy to get wrong (especially reverse) and must be regression-tested.

## decision: Default transition `fade`; default end mode `loop`

**Choice.** Field-trip page placements use `transition="fade"` unless a later edit changes it. Component default `endMode` is `loop` per requirements.

**Alternatives.** Default `slide-left` on the page; require every placement to pass transition explicitly.

**Why.** Current trips are mostly one photo; fade is the least directional default. Loop is required as the omitted-prop default.

## decision: Reduced motion turns autoplay off

**Choice.** When `prefers-reduced-motion: reduce`, do not autoplay (interval `null`). Manual next/prev remain. Visual transitions are near-instant.

**Alternatives.** Slow autoplay (e.g. 2× interval) per the “or much more slowly” wording in requirements.

**Why.** Smallest safe interpretation of the accessibility requirement; still satisfies “does not autoplay (or autoplays much more slowly)”.

## decision: Static fallback uses full-size images

**Choice.** JS-off figures use the same full-size `src` as the player. Optional `thumbnailSrc` may be stored but is not required for fallback.

**Alternatives.** Fallback uses thumbnails only; dual rendering of both sizes.

**Why.** Requirements leave thumbnail-vs-full for fallback as an implementation detail if grouping stays per-trip. One image path per slide is simpler and matches B1 (full-size in the player).

## decision: Progressive enhancement hides static list after init

**Choice.** Always render static figures in HTML. After the client script successfully initializes a root, mark it enhanced and hide the static list from the interactive view (CSS), leaving the interactive viewport visible. Without JS, only the static list shows.

**Alternatives.** `<noscript>` duplicate markup; interactive-only markup with no fallback (rejected by requirements).

**Why.** Meets the JS-off requirement with one content source and C1 grouping.

## decision: Deliver on existing issue branch / PR #305

**Choice.** Continue on `cursor/iss-147-pictures-slideshow-017d` and update PR #305 rather than stacking a second PR.

**Alternatives.** New branch off this one with a stacked PR into this branch or into `main`.

**Why.** Same issue, requirements already on the branch; one reviewable PR is the smallest delivery. Cloud base branch for this run is already this branch.

## decision: Requirements already written — skip re-running /requirements

**Choice.** Use `.ai/requirements/147-pictures-slideshow.md` as-is for planning.

**Why.** Open questions were cleared by the stakeholder before `/runthrough-feature`.

## decision: Approve plan under runthrough without a separate human gate

**Choice.** After `/review-plan` recommended approve (no blocking issues), set `Status: Approved` and continue to implementation.

**Why.** `/runthrough-feature` overrides the human approval stop between review and implement.
