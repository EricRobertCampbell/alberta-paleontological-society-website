# Checklist — 147 pictures slideshow

## Tests

- [x] Add failing Vitest coverage in `src/utility/picturesSlideshow.test.ts` for `loop`, `stop`, and `reverse` index advance (including reverse flipping at both ends)
- [x] Add failing tests for empty and single-picture guards
- [x] Add failing tests for reduced-motion autoplay interval policy (off when reduce is set)

## Utilities

- [x] Implement `src/utility/picturesSlideshow.ts` until the adjacent tests pass

## Content

- [x] Add `fieldTripPictures` schema and collection in `src/content/config.ts`
- [x] Create `src/content/fieldTripPictures/sets.json` migrating the four 2021 trips (full-size `src`, required `alt`, captions from today’s strings)

## UI

- [x] Add `src/components/PicturesSlideshow.astro` with static fallback figures, interactive chrome, synced slide/dot transitions, pause/play, keyboard, reduced-motion handling, multi-instance init via data attributes, transition locking so rapid clicks cannot desync dots, and hide/disable next/prev with no autoplay when `pictures.length < 2`
- [x] Rewire `src/pages/events/fieldtrippictures.astro` to load the collection and render one slideshow per trip under existing headings

## Verification

- [x] Run `npm run test` (includes reverse end-mode coverage; live page has single-slide trips today)
- [x] Run `npm run build`
- [x] Spot-check field-trip page: per-trip players, contain-fit, dots, controls; confirm static figures remain in HTML for JS-off

## Delivery

- [x] Commit on `cursor/iss-147-pictures-slideshow-017d` and update PR #305 into `main` (or open a PR if needed). Do not merge it.
