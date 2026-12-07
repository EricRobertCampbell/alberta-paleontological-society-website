Status: Done

Approved 2026-12-07 by `/runthrough-feature` after `/review-plan` (non-blocking). Implementing 2026-12-07. Done 2026-12-07.

# Plan

## Objective

Ship a reusable in-page pictures slideshow and use it on `/events/fieldtrippictures` (one player per trip, full-size images, JS-off static fallback). Meet `.ai/requirements/147-pictures-slideshow.md`. Open a pull request into `main`; do not merge it.

## Scope

- Pure utilities for index advance / end modes / reduced-motion autoplay policy, with Vitest coverage
- `PicturesSlideshow.astro` component (markup, styles, client init; no Reveal.js)
- Content collection + JSON for field-trip picture sets; migrate the four 2021 trips
- Rewire `fieldtrippictures.astro` to render one slideshow per trip
- Accessibility: labelled controls, keyboard left/right when focused, focus-visible, reduced motion

## Out of scope

- Fossil-sorting gallery/modal and Reveal interstitial decks
- Symposium photo sourcing or symposium placement
- Video / mixed media
- Transitions beyond slide L/R/U/D and fade
- CMS / upload UI
- Merging the pull request

## Architectural approach

1. **Behaviour in a utility.** `src/utility/picturesSlideshow.ts` owns pure functions: next/previous index under `loop` | `stop` | `reverse`, whether autoplay should continue, and autoplay interval when `prefers-reduced-motion` is set. Vitest covers these first (TDD).

2. **Reusable Astro component.** `src/components/PicturesSlideshow.astro` takes `pictures`, optional `transition`, `endMode` (default `loop`), and optional timing props. It server-renders:
    - A static figure list (full-size `src`, caption, credit) for JS-off
    - Interactive chrome (viewport, prev/next, pause/play, dots) that the client script activates
      Empty `pictures` → render nothing. One picture → hide/disable next/prev; one active-style dot.

3. **Client script.** One bundled script initializes every `[data-pictures-slideshow]` root via data attributes (`data-transition`, `data-end-mode`, `data-transition-ms`, `data-autoplay-ms`). CSS custom property `--pictures-slideshow-transition` drives both slide motion and dot size/colour transitions so durations stay in sync. Pause on control interaction; resume via play. Keyboard ArrowLeft/Right when the root is focused or contains focus.

4. **Content.** New JSON data collection `fieldTripPictures` (schema with required `alt`, optional `caption`/`credit`/`thumbnailSrc`, trip `title`/`year`/`order`). Page loads the collection, sorts, and mounts one component per trip under the existing year heading structure.

5. **Assets.** Keep files under `public/fieldTripPictures/`. Slides use full-size paths. Thumbnails may remain for optional static fallback use but are not shown in the interactive player.

## Affected areas

- Components: new slideshow
- Utilities: new pure helpers + tests
- Content: new collection + JSON; `config.ts`
- Pages: `fieldtrippictures.astro`
- Assets: existing public JPGs (paths only; no new photos required)
- Styling: component-scoped CSS using theme variables

## Affected files and modules

- `src/utility/picturesSlideshow.ts` (new)
- `src/utility/picturesSlideshow.test.ts` (new)
- `src/components/PicturesSlideshow.astro` (new)
- `src/content/config.ts` (register collection)
- `src/content/fieldTripPictures/sets.json` (new; migrate four trips)
- `src/pages/events/fieldtrippictures.astro` (use collection + component)
- `.ai/plans/147-pictures-slideshow/*` (this plan)
- Possibly export types from `config.ts` for the page

## Content / schema changes

```ts
const fieldTripPictureSlideSchema = z.object({
    src: z.string(),
    alt: z.string().min(1),
    caption: z.string().optional(),
    credit: z.string().optional(),
    thumbnailSrc: z.string().optional(),
})

const fieldTripPictureSetSchema = z.object({
    id: z.string(),
    title: z.string(),
    year: z.number().optional(),
    order: z.number().optional(),
    pictures: z.array(fieldTripPictureSlideSchema),
})
```

Loader: `file('src/content/fieldTripPictures/sets.json')`. Initial `alt`/`caption` copy today’s caption strings; `credit` omitted until known.

## API changes

None.

## UI changes

- Field-trip pictures page: replace thumbnail-link grid with per-trip slideshows under the same trip headings and 2021 section.
- Slideshow: contain-fit image frame; grey inactive dots / larger darker active dot; prev/next/pause; transitions as props.
- JS-off: static figures under each trip heading (same grouping).

## Utility changes

- `getNextIndex` / end-mode handling including reverse’s play direction
- Reduced-motion autoplay policy (`null` or slowed interval)
- Small helpers as needed for direction vectors; keep DOM out of the utility

## Testing strategy

1. Add failing Vitest tests for loop/stop/reverse (including reverse at both ends), single-item and empty guards, reduced-motion interval.
2. Implement utility until green.
3. Build component and page; manually verify transitions, dots, keyboard, static fallback (disable JS or read HTML).
4. Run `npm run test` and `npm run build`.

## Migration and backwards compatibility

- Remove inline array from the page; content lives in JSON.
- Public image URLs unchanged.
- Nav URL `/events/fieldtrippictures` unchanged.

## Security considerations

- Render caption, credit, and alt as text nodes / attributes — no `set:html` for user/content strings.
- `src` values are trusted site paths from the content collection, not free-form visitor input.

## Deployment considerations

- Static prerendered page (existing `prerender = true`).
- No timezone behaviour in this feature.
- Netlify preview via existing PR workflow.

## Relevant ADRs and architecture docs

- `readme/adr/0001-release-please.md` — use `feat:` commit for the implementation.
- No architecture docs beyond templates; follow existing Astro content + component patterns.

## Open questions

None from requirements. Implementation defaults recorded in `decisions.md`.

## Assumptions

- Default transition for the field-trip page: `fade` (calm for single- and multi-photo sets); other pages can pass slide directions.
- Default autoplay interval ~5s; transition duration = `--transition-speed-medium` (0.45s) unless overridden.
- Under `prefers-reduced-motion: reduce`, autoplay is off (not merely slowed); manual navigation still works with instant or near-instant swaps.
- Static fallback uses the full-size image (same as the player) so one file is enough per slide; `thumbnailSrc` may be stored but is optional.
- Continue delivery on branch `cursor/iss-147-pictures-slideshow-017d` (already holds requirements) and update PR #305, rather than opening a second PR.
