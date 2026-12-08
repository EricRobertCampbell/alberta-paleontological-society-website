# Requirements

## Objective

Site pictures load faster for visitors: a very small blurred stand-in appears first, then a reasonably sized larger picture replaces it once it has loaded. The build produces stand-ins and display derivatives so the behaviour does not depend on hand-made tiny copies. The same approach applies to every image surface on the site.

## Background

Public visitors see pictures across the site, including:

- The home page hero (`/assets/warner_1_low.jpg`)
- Event hero images on the home page, `/events/`, type listings, the calendar event cards, and `/events/stable/{slug}`
- Announcement body images on the home page and announcement content
- Fossil Friday images on the home page (client-rendered) and `/resources/fossilfriday/{date}`
- Fossil sorting gallery thumbnails and detail views under `/events/fossilsorting/images`
- Field trip posters under `/events/fieldtrips` and related event pages
- Field trip picture thumbnails on `/events/fieldtrippictures` (each thumbnail links to a larger file)
- Heading photo strips behind page titles (desktop only)
- Store, interstitial, logo, partner logo, social icon, QR code, and other static pages

Almost all of those use plain `<img src="…">` (or equivalent) pointing at files under `public/`. There is no progressive “tiny stand-in, then full picture” behaviour today.

`public/` currently holds on the order of 390 image files totaling roughly 335 MB. More than 100 files are over 500 KB; many event, Fossil Friday, field-trip, announcement, and fossil-sorting files are several megabytes each. Examples still served as the on-page picture include multi-megabyte event heroes and Fossil Friday specimen photos.

Typical on-page display widths today are far smaller than those files: content columns often cap around 1000 CSS pixels, event heroes at about 60% of that column, and Fossil Friday figures often under about 800 CSS pixels. Serving multi-megabyte intrinsics into those slots wastes bytes ([web.dev: serve images with correct dimensions](https://web.dev/articles/serve-images-with-correct-dimensions); [Lighthouse oversized-images guidance](https://developer.chrome.com/docs/lighthouse/performance/uses-responsive-images)).

Partial size work already exists in places, but it is not the requested progressive pattern:

- Heading backgrounds are generated into cropped WebP and JPEG strips by `npm run generate-heading-backgrounds` and selected with `<picture>`. Mobile does not download those photos.
- Fossil sorting has `npm run generate-thumbnails`, which writes `-thumbnail` files used as gallery tiles. Opening a specimen still uses the larger source.
- `/events/fieldtrippictures` uses hand-authored Small / Big pairs; the page shows the small file and links to the large one.
- The home page uses `warner_1_low.jpg` (~1 MB) instead of `warner_1.jpg` (~4 MB). That is a smaller full image, not a tiny stand-in that upgrades in place.
- Some interstitial and announcement assets are manually named `-small`.

`astro build` does not run the thumbnail or heading-background scripts. `sharp` is available as a development dependency and is used by those scripts.

Issue: [#25](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/25).

Stakeholder decisions (3 December 2026): every image surface is in scope; a reusable approach must cover all of them; stand-in style is locked to blurred; display/stand-in size bounds below were accepted; all suggested improvements were accepted into requirements.

## Functional Requirements

1. **Requested.** Every site image surface uses the same progressive-loading approach: a very small, quickly loading blurred stand-in first, then the larger display picture in the same place once it has loaded.
2. **Requested.** That approach applies to all current surfaces: home page hero, event heroes, announcement and other body images, Fossil Friday (including the client-rendered home block), fossil-sorting gallery and detail images, field-trip posters, field-trip picture gallery images, heading backgrounds, store and interstitial photos, partner logos, social icons, QR codes, and other static-page images.
3. **Requested.** The stand-in style is blurred.
4. **Requested.** After the larger picture has loaded, it replaces the stand-in in the same place so the visitor sees the full display picture.
5. **Requested.** The build process generates the stand-in files from the source pictures. Authors do not have to create the stand-ins by hand for the progressive behaviour to work.
6. **Requested.** The build also compresses or resizes oversized full-size pictures into reasonably sized display derivatives. Visitors must not be left downloading multi-megabyte originals as the “larger” picture after the stand-in upgrades.
7. **Requested.** A display derivative’s long edge is at most 1600 px. Sources already smaller than that are not upscaled.
8. **Requested.** A photographic or poster display derivative is at most 200 KB as WebP, and at most 250 KB as the JPEG fallback.
9. **Requested.** Lossy display derivatives stay at or below 0.5 bytes per pixel (plus a small fixed overhead). Prefer tighter when WebP allows without obvious artifacts.
10. **Requested.** A blurred stand-in is at most 5 KB, typically on the order of 20–40 px on the long edge.
11. **Requested.** Where browsers allow it, the larger on-page pictures are served in a modern format such as WebP (with a suitable fallback), similar in spirit to the heading-background strips.
12. **Requested.** Below-the-fold pictures are lazy-loaded so off-screen large files are not requested until needed.
13. **Requested.** Delivery order prioritizes the heaviest public surfaces first—event heroes, Fossil Friday, field-trip posters, announcement media, and the home page hero—while the reusable approach remains applicable to every image surface.
14. **Requested.** The build fails when an in-scope picture is missing its generated stand-in (or other required generated derivative), so deploy cannot ship a broken progressive image.
15. **Requested.** The home page hero uses a true tiny stand-in instead of serving `warner_1_low.jpg` (~1 MB) as the first paint.
16. **Requested.** Content-author documentation and `/add-event` state where originals live and that stand-ins (and display derivatives) are generated, so new large uploads keep working without hand-made `-small` files.
17. **Implied.** Until the larger picture has loaded, the layout still reserves space for the picture so the page does not jump when the larger file appears.
18. **Implied.** A picture that fails to load the larger file still leaves the stand-in (or an equivalent fallback) visible; the stand-in is not removed before a usable larger picture is available.
19. **Implied.** Text alternatives and captions that already describe the picture continue to describe it after the upgrade; the stand-in does not invent a different meaning.
20. **Implied.** Pictures that already use a deliberate small/large pair for a different interaction (for example field-trip thumbnails that link to a separate large file, or fossil-sorting gallery tiles that open a detail view) keep that interaction. Progressive stand-ins apply to the on-page picture itself.
21. **Implied.** Already-optimized paths (heading-background strips, fossil-sorting `-thumbnail` tiles, hand-made field-trip Small/Big pairs, ad hoc `-small` / `_low` files) are brought under the same progressive approach rather than left as permanent exceptions.
22. **Implied.** Client-rendered Fossil Friday images on the home page still show a stand-in before the display file loads after the fetch.
23. **Implied.** Logos and icons that are already small keep their intrinsic size. QR codes prioritize scannability over the photographic 200 KB target.

## Non-functional Requirements

1. The stand-in is at most 5 KB so it appears quickly on a typical visitor connection.
2. Generating stand-ins and display derivatives is part of the process that produces a deployable site build, so a fresh build does not ship pictures that expect those files without having them.
3. Existing page content that already shows pictures continues to show those same pictures; only the loading presentation and served file sizes/formats change.
4. The reusable approach can be applied uniformly as remaining surfaces are wired, including surfaces adopted after the heaviest ones.
5. Display derivatives meet the 1600 px, 200 KB WebP / 250 KB JPEG, and 0.5 bytes-per-pixel bounds above so “reasonably sized” is checkable in the build and in review.

## Business Rules

1. The larger display picture remains the authoritative visual. The stand-in is temporary presentation, not a replacement asset authors edit separately as content.
2. Stand-ins are derived from the pictures they represent. They are not unrelated placeholders or stock images.
3. Scope is every visitor-facing site image surface listed above, including non-photographic raster assets such as partner logos, social icons, and QR codes.
4. The stand-in style is blurred.
5. Oversized originals are not an acceptable long-term “larger” picture for the upgrade step; a compressed or resized display derivative is required.
6. Display and stand-in size bounds are: long edge ≤ 1600 px (no upscaling); WebP ≤ 200 KB and JPEG fallback ≤ 250 KB for photographic/poster display files; lossy density ≤ 0.5 bytes per pixel; blurred stand-in ≤ 5 KB. Logos/icons are not upscaled when already small; QR codes stay scannable.

## Acceptance Criteria

1. For every in-scope picture surface, the first paint of that picture slot shows the tiny blurred stand-in, not a multi-megabyte source file alone.
2. Once the larger display file has loaded, the visitor sees that picture in the same slot.
3. Running the site build creates the stand-in and display-derivative files for pictures that need them.
4. Removing a hand-made tiny copy is not required for the progressive behaviour when the build generates the stand-in.
5. An in-scope picture keeps its existing alt text (and caption when it has one) after the larger file appears.
6. Surfaces that already open a separate larger file from a thumbnail still do so; progressive loading does not remove that link or detail view.
7. Below-the-fold pictures are not requested until they are needed (lazy-loaded).
8. Where the browser supports it, the larger on-page picture is available in a modern format such as WebP, with a working fallback.
9. A build that is missing a required stand-in or display derivative for an in-scope picture fails.
10. The home page hero’s first paint is a true tiny stand-in, not `warner_1_low.jpg` as the only served file.
11. `/add-event` and author-facing docs describe originals versus generated stand-ins/display derivatives.
12. Event heroes, Fossil Friday, field-trip posters, announcement media, and the home page hero are covered no later than other surfaces in the delivery order.
13. A generated photographic or poster display derivative is at most 1600 px on the long edge, at most 200 KB as WebP (250 KB as JPEG fallback), and at most 0.5 bytes per pixel when lossy.
14. A generated blurred stand-in is at most 5 KB.

## Edge Cases

1. A picture that is already very small may still receive a stand-in, or may skip a useless stand-in if the stand-in would not improve loading; either is fine as long as the reusable approach decides consistently.
2. SVG logos and other vector assets are not raster images; they stay outside the stand-in/display-derivative pipeline unless later brought in explicitly.
3. Heading backgrounds already use a different optimization path; they must still fit the same progressive approach (or an equivalent that meets the same visitor-facing rules) rather than remain a permanent exception.
4. Markdown or HTML body images inside event and announcement content are in scope and use the same approach.
5. Client-rendered Fossil Friday images on the home page load after a fetch; progressive behaviour there still shows a stand-in before the display file.
6. Partner logos, social icons, and QR codes stay sharp enough for recognition and scanning; they are not upscaled, and QR codes are not degraded past usability by aggressive lossy compression.

## Out of Scope

1. Redesigning page layouts, galleries, or lightbox behaviour beyond wiring progressive loading, display derivatives, lazy-loading, and format fallbacks for site images.
2. Changing which pictures authors attach to events, Fossil Friday entries, or announcements.
3. Non-image media (PDF abstracts, videos) and SVG assets, unless a later change brings them in.

## Suggested Improvements

None currently. The display/stand-in size bounds proposed on 3 December 2026 were accepted and moved into Functional Requirements.

## Open Questions

None currently. The specification is ready for `/plan-feature`.

## Assumptions

1. “Blurred versions … display super quick and then display the larger version onload” is the core visitor-facing behaviour requested in the issue checklist.
2. “Add something to the build process to ensure that this actually works” means stand-in generation is automated and tied to producing the site, not a one-off manual script authors may forget.
3. **Suggestion (non-binding):** the issue mentions “makefile or something” as an example of how to wire generation. A Makefile is not required; any reliable build-integrated generation satisfies the request.
4. **Suggestion (non-binding):** stakeholder guidance is to create a reusable component or plan that can be applied to all images, rather than one-off per-page behaviour. That shapes planning; it is not a mandate for a specific component API.
5. Existing partial optimizations (heading strips, fossil-sorting thumbnails, ad hoc `-small` / `_low` files) do not close the issue; they must be folded into or replaced by the site-wide progressive approach.
6. “All” surfaces means every visitor-facing raster image use on the site, including logos, icons, and QR codes, delivered with heaviest surfaces first.
7. Locking “blurred” means the stand-in is a soft/blurred preview of the same picture, not a solid colour block or unrelated placeholder.
8. The accepted size bounds (1600 px; 200 KB WebP / 250 KB JPEG; 0.5 bytes/pixel; 5 KB stand-in) come from web.dev / Lighthouse practice applied to this site’s ~1000 CSS px content widths.

## Change log

- **3 December 2026:** Initial specification from issue #25.
- **3 December 2026:** Stakeholder answers: scope is all image surfaces with a reusable approach; blurred stand-in preferred, confirm before locking another style; accepted all suggested improvements (display compression/resize, modern formats, lazy-load, heaviest-first delivery, build failure on missing derivatives, home hero tiny stand-in, author/`/add-event` docs). Moved those into Functional Requirements. Resolved prior scope, migration, display-derivative, and non-photographic open questions. Left stand-in-style confirmation and display size/quality bounds open.
- **3 December 2026:** Locked stand-in style to blurred. Proposed checkable display/stand-in bounds from web.dev / Lighthouse practice and this site’s ~1000 CSS px content widths (1600 px long edge; ≤200 KB WebP / ≤250 KB JPEG; ≤0.5 bytes/pixel; ≤5 KB stand-in). Left acceptance of those bounds as the remaining High open question.
- **3 December 2026:** Stakeholder accepted the display/stand-in size bounds. Moved them into Functional Requirements, Business Rules, Non-functional Requirements, and Acceptance Criteria. Cleared Suggested Improvements and Open Questions. Spec ready for `/plan-feature`.
