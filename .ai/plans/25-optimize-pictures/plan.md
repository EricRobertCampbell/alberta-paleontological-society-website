Status: Done

Approved 2026-12-03 by `/runthrough-feature` after `/review-plan` (non-blocking clarifications applied). Implementing 2026-12-03. Done 2026-12-03.

# Plan

## Objective

Make every visitor-facing raster image load a ≤5 KB blurred stand-in first, then a bounded WebP (JPEG fallback) display derivative, with generation wired into the site build and a reusable component/helpers applied across all surfaces.

Requirements: `.ai/requirements/25-optimize-pictures.md`.

## Scope

- Shared image optimization pipeline (sharp) producing blur + display derivatives with the accepted bounds.
- `ProgressiveImage` Astro component and shared path/HTML helpers.
- Build integration that generates derivatives and fails when required outputs are missing or out of bounds.
- Wire heaviest surfaces first, then remaining Astro pages/components, content-body HTML images, Fossil Friday client markup, and interstitials.
- Update `/add-event` and brief author-facing notes for originals vs generated derivatives.
- Tests adjacent to the new utilities/generator helpers.

## Out of scope

- Moving all historical originals into `originals/` (heading backgrounds keep their existing originals folder).
- Redesigning galleries, lightboxes, or interstitial layouts beyond progressive loading.
- PDF/video/SVG optimization.
- Enabling commented-out CI test workflow (still run tests locally in verification).
- An ADR (optional later if the asset layout becomes a lasting convention).

## Architectural approach

1. **Sources stay at their current public URLs** (and heading originals for strips). Authors keep writing `/events/…`, `/fossilfriday/…`, etc.
2. **Derivatives** are written under `public/_opt/<mirrored-path>/` as `blur.webp`, `display.webp`, and `display.jpg`, plus a small `meta.json` (width, height, bytes) used for verification and `width`/`height` attributes.
3. **`src/utility/optimizedImage.ts`** owns pure helpers for the CLI, Astro component, rehype plugin, and Fossil Friday HTML builder: path normalize, `_opt` URL resolve, bounds checks, logo/QR classification, progressive HTML string builder (escaped attributes), and safe path joins. Returns a clear miss when derivatives are absent (build should have failed first).
4. **`ProgressiveImage.astro`** renders a reserved-aspect wrapper, blurred stand-in as the initial visible image (or CSS background), and a `<picture>` with WebP + JPEG sources that replaces the stand-in on load. Supports `loading="lazy"` (default for below-fold) and `fetchpriority` for the home hero. Keeps `alt` and optional class/slot for captions owned by the parent.
5. **`scripts/generate-optimized-images.ts`** is a thin CLI over those helpers: walks allowed raster sources under `public/`, skips `public/_opt/`, SVGs, and non-images, generates/skips-fresh outputs, enforces bounds, applies logo/QR exceptions. Exits non-zero on failure so `dev`/`build` abort.
6. **`npm run build`** becomes `tsx scripts/generate-optimized-images.ts && astro build`. `dev` runs generate first (skip-fresh); a non-zero generate exit aborts. `public/_opt/` is gitignored.
7. **Content HTML `<img>`**: register a rehype plugin in `astro.config.mjs` (`markdown.rehypePlugins`) that rewrites only site-path raster `<img>` tags into progressive markup from the HTML builder. Leave other HTML untouched.
8. **Fossil Friday client HTML**: extract a shared `buildProgressiveImageHtml(...)` used by `FossilFriday.astro` and keep attribute escaping.
9. **Heading backgrounds**: keep strip cropping in `generate-heading-backgrounds` (geometry-specific). Feed the served strip files through the optimized-image generator for blur (+ re-encode if needed). Update `HeadingWithBackground` to show blur then strip, still skipping photo download on small viewports.
10. **Delivery order in the checklist**: Event heroes + home hero → Fossil Friday → field-trip posters/listings → announcements/body images → remaining components/pages → interstitials. One component throughout.

## Affected areas

- Scripts / package.json / netlify.toml / `.gitignore`
- `src/utility/optimizedImage.ts` (+ tests)
- `src/components/ProgressiveImage.astro`
- Event, Header, Socials, calendar day cell, HeadingWithBackground, FossilFriday, home, store, fossil sorting, field trip pictures, symposium/resources/members/trivia as needed
- Content markdown rendering (rehype)
- Interstitial pages
- `.agents/skills/add-event/SKILL.md`
- Optional short note in root README under public assets

## Affected files and modules

- `scripts/generate-optimized-images.ts` (new)
- `scripts/optimized-images.config.ts` (new; roots, skip globs, QR/logo path hints)
- `src/utility/optimizedImage.ts` (new)
- `src/utility/optimizedImage.test.ts` (new)
- `src/components/ProgressiveImage.astro` (new)
- `package.json`, `.gitignore`, `netlify.toml` (cache `/_opt/*`)
- `astro.config.mjs` and/or content markdown rehype wiring
- `src/components/Event.astro`, `HeadingWithBackground.astro`, `FossilFriday.astro`, `Header.astro`, `SocialsLinks.astro`, `EventCalendar/EventCalendarDayCell.astro`
- `src/pages/index.astro` and other pages with hardcoded `<img>`
- Interstitial Astro pages under `src/pages/interstitial/`
- `.agents/skills/add-event/SKILL.md`

## Content / schema changes

None to frontmatter schemas. Body HTML `<img src>` values stay pointing at source public paths; the rehype transform supplies progressive presentation.

## API changes

No required API contract change. Fossil Friday and fossil-sorting APIs may keep returning source `src` / `thumbnailSrc`; clients/components resolve optimized URLs via the shared helper. Optional later: include optimized URLs in JSON (not required).

## UI changes

- Progressive blur → display on all raster surfaces.
- Home hero uses true ≤5 KB blur instead of `warner_1_low.jpg` as first paint (source can be `warner_1.jpg` or `_low` as input; prefer the higher-quality source for display generation).
- Lazy-load below-the-fold; home hero not lazy, high fetch priority.
- Field-trip Small/Big and fossil-sorting gallery/detail keep their interactions; on-page images become progressive.
- Width/height (or aspect-ratio) reserved to avoid CLS.

## Utility changes

- Path normalize + resolve optimized URLs
- Bounds helpers for tests and generator
- HTML builder for client-rendered progressive images
- Safe join under `public/` / `public/_opt/` (reject `..`)

## Testing strategy

TDD adjacent to utilities and pure generator helpers:

1. Failing tests for path normalize, resolve URLs, bytes-per-pixel check, long-edge clamp, blur size gate, logo/QR exception flags, path traversal rejection.
2. Implement utilities until green.
3. Generator: unit-test pure functions (output paths, skip rules, bound checks) with fixtures under a temp dir where practical; full sharp smoke optional if fast.
4. No Astro render harness required; page wiring stays thin.

## Migration and backwards compatibility

- Old `_low` / `-small` / `-thumbnail` files may remain on disk; UI stops depending on them for progressive behaviour once ProgressiveImage is wired.
- Heading strip generator remains for crop geometry.
- Fossil-sorting `thumbnailSrc` can remain in JSON; gallery tiles may point ProgressiveImage at full `src` (CSS sizes the slot) or at thumbnail as source for that slot’s derivative — prefer full `src` with CSS sizing so one pipeline covers detail and tile.
- Existing bookmarks to full public originals still work (originals stay served).

## Security considerations

- Generator and resolver: no path escape outside `public/` and `public/_opt/`.
- Client HTML builder: continue escaping `src`, `alt`, etc.
- Do not introduce `javascript:` or remote unsanitized URLs in progressive markup; only site paths.

## Deployment considerations

- Netlify runs `npm run build` → generate then Astro. Ensure sharp’s platform binaries install on Netlify (existing heading script already assumes this for local; confirm Node 22 + sharp works in Netlify build).
- Cache-Control for `/_opt/*` similar to heading backgrounds.
- TZ unchanged (`America/Edmonton` on Netlify; UTC in `dev`).

## Relevant ADRs and architecture docs

- No image ADR or architecture doc exists. Follow existing heading-backgrounds dual-format + sharp precedent.
- Root README public-tree docs to update lightly.

## Open questions

None that block implementation. Runthrough decisions are recorded in `decisions.md`.

## Assumptions

- Generating into gitignored `public/_opt/` at build/dev time satisfies “build process generates stand-ins.”
- A single ProgressiveImage + rehype/HTML helper is the “reusable component or plan” stakeholders asked for.
- Re-encoding heading strips through the optimizer is enough to fold them into the progressive approach without rewriting crop math in the new script.
- Interstitial mechanical replacement is in scope for the same PR so “all surfaces” is met, after the heaviest surfaces.
