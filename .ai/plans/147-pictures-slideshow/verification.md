# Verification — 147 pictures slideshow

## Commands

```text
npm run test -- --run
# 9 files, 106 tests passed (including 13 in picturesSlideshow.test.ts)

npm run build
# Astro build completed successfully; /events/fieldtrippictures/ prerendered
```

## Manual / browser

Served `dist/` at `http://127.0.0.1:4321/events/fieldtrippictures/`.

- Four trip headings with one enhanced slideshow each
- Full-size images (`tyndallBig`, `manyberriesLarge`, `dryIslandLarge`, `stanleyLarge`) with captions
- Single-picture players: prev/next/play hidden+disabled; one active dot
- `object-fit: contain`; no horizontal overflow on desktop or ~390px width
- Static figures present in HTML for JS-off (`data-static`)

Artifacts: `/opt/cursor/artifacts/fieldtrippictures-desktop-1280-full.png`, `fieldtrippictures-mobile-390-full.png`, `fieldtrippictures-scroll-four-slideshows.webm`

## Notes

- Reverse end-mode covered by Vitest (no multi-slide trip on the live page yet)
- Reduced fade `min-height` after browser check showed large empty gaps under captions
- Post-review fixes: vertical track viewport height, dots as `role="group"` + `aria-current`, play/pause hidden when autoplay disallowed, inactive `aria-hidden`, required `year`, site-root `src` validation, track-index unit tests

## Follow-up (deferred)

- Optional polite live region for slide changes
- Dedicated multi-slide visual smoke for `slide-up` / `reverse` beyond unit tests
