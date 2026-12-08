# Checklist — 25 optimize pictures

## Tests

- [x] Add failing Vitest coverage in `src/utility/optimizedImage.test.ts` for path normalize, resolve URLs, long-edge/bpp/byte bounds helpers, and path-traversal rejection
- [x] Extend the same suite for output-path mapping, skip rules, logo/QR classification, and progressive HTML attribute escaping

## Utilities / scripts

- [x] Implement `src/utility/optimizedImage.ts` (resolve, bounds helpers, progressive HTML builder, safe paths, logo/QR classification)
- [x] Implement `scripts/optimized-images.config.ts` and thin `scripts/generate-optimized-images.ts` CLI (walk sources, write `public/_opt/…`, enforce bounds, exit non-zero on failure)
- [x] Wire `package.json`: `generate-optimized-images`; prepend generate on `build` and `dev` so a failed generate aborts
- [x] Gitignore `public/_opt/`; add Netlify Cache-Control for `/_opt/*`
- [x] Register rehype progressive `<img>` rewrite via Unified `markdown.processor` in `astro.config.mjs`

## UI — core + heaviest surfaces

- [x] Add `src/components/ProgressiveImage.astro`
- [x] Wire `Event.astro` hero (and host logos as progressive)
- [x] Wire home hero in `src/pages/index.astro` off a full source (not `_low` as first paint)
- [x] Wire Fossil Friday SSR page + client `FossilFriday.astro` via shared HTML builder
- [x] Wire field-trip poster images on event listings / fieldtrips surfaces that show posters
- [x] Wire announcement/body images via rehype progressive transform

## UI — remaining surfaces

- [x] Wire `HeadingWithBackground.astro` progressive blur + strip (keep mobile skip)
- [x] Wire Header, SocialsLinks, EventCalendarDayCell logos/icons
- [x] Wire fossil-sorting index/images on-page images; keep gallery/detail interactions
- [x] Wire fieldtrippictures on-page thumbnails (keep link to large file)
- [x] Wire `PicturesSlideshow` (field-trip pictures page) through ProgressiveImage after main’s slideshow merge
- [x] Wire store, resources, members, symposium, trivia, and other non-interstitial hardcoded `<img>`s
- [x] Wire interstitial pages to ProgressiveImage

## Docs

- [x] Update `.agents/skills/add-event/SKILL.md` for generated derivatives / no hand-made `-small` requirement
- [x] Brief root README note on `public/_opt/` and `npm run generate-optimized-images`

## Verification

- [x] Run `npm run test` / `npm run build`
- [x] Run `npm run generate-optimized-images` with failed 0
- [ ] Manual smoke in browser (home hero, event hero, Fossil Friday, announcement) — deferred to PR preview / walkthrough if available

## Delivery

- [x] Commit on `cursor/iss-25-optimize-pictures-f569` and update the pull request into `main`. Do not merge it.
