# Requirements

## Objective

Site pictures load faster for visitors: a very small stand-in appears first, then the larger picture replaces it once it has loaded. The build produces those stand-in files so the behaviour does not depend on hand-made tiny copies.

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
- Store, interstitial, logo, and other static pages

Almost all of those use plain `<img src="…">` (or equivalent) pointing at files under `public/`. There is no progressive “tiny stand-in, then full picture” behaviour today.

`public/` currently holds on the order of 390 image files totaling roughly 335 MB. More than 100 files are over 500 KB; many event, Fossil Friday, field-trip, announcement, and fossil-sorting files are several megabytes each. Examples still served as the on-page picture include multi-megabyte event heroes and Fossil Friday specimen photos.

Partial size work already exists in places, but it is not the requested progressive pattern:

- Heading backgrounds are generated into cropped WebP and JPEG strips by `npm run generate-heading-backgrounds` and selected with `<picture>`. Mobile does not download those photos.
- Fossil sorting has `npm run generate-thumbnails`, which writes `-thumbnail` files used as gallery tiles. Opening a specimen still uses the larger source.
- `/events/fieldtrippictures` uses hand-authored Small / Big pairs; the page shows the small file and links to the large one.
- The home page uses `warner_1_low.jpg` (~1 MB) instead of `warner_1.jpg` (~4 MB). That is a smaller full image, not a tiny stand-in that upgrades in place.
- Some interstitial and announcement assets are manually named `-small`.

`astro build` does not run the thumbnail or heading-background scripts. `sharp` is available as a development dependency and is used by those scripts.

Issue: [#25](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/25).

## Functional Requirements

1. **Requested.** Pictures that are in scope show a very small, quickly loading stand-in first. The stand-in is a blurred (or similarly soft) version of the picture.
2. **Requested.** After the larger picture has loaded, it replaces the stand-in in the same place so the visitor sees the full picture.
3. **Requested.** The build process generates those very small stand-in files from the larger pictures. Authors do not have to create the stand-ins by hand for the progressive behaviour to work.
4. **Implied.** Until the larger picture has loaded, the layout still reserves space for the picture so the page does not jump when the larger file appears.
5. **Implied.** A picture that fails to load the larger file still leaves the stand-in (or an equivalent fallback) visible; the stand-in is not removed before a usable larger picture is available.
6. **Implied.** Text alternatives and captions that already describe the picture continue to describe it after the upgrade; the stand-in does not invent a different meaning.
7. **Implied.** Pictures that already use a deliberate small/large pair for a different interaction (for example field-trip thumbnails that link to a separate large file, or fossil-sorting gallery tiles that open a detail view) keep that interaction. Progressive stand-ins apply to the on-page picture itself where this feature covers that surface.

## Non-functional Requirements

1. The stand-in is small enough to appear quickly on a typical visitor connection; the issue describes it as “super quick” and “super-small.”
2. Generating stand-ins is part of the process that produces a deployable site build, so a fresh build does not ship pictures that expect stand-ins without having them.
3. Existing page content that already shows pictures continues to show those same pictures; only the loading presentation changes for in-scope images.

## Business Rules

1. The larger picture remains the authoritative visual. The stand-in is temporary presentation, not a replacement asset authors edit separately as content.
2. Stand-ins are derived from the pictures they represent. They are not unrelated placeholders or stock images.
3. Scope of which picture sets must get this behaviour is not fixed by the issue beyond “most of them” being too large; see Open Questions.

## Acceptance Criteria

1. For an in-scope picture, the first paint of that picture slot shows the tiny stand-in, not the multi-megabyte source file alone.
2. Once the larger file has loaded, the visitor sees that larger picture in the same slot.
3. Running the site build (or the documented build step that generates stand-ins as part of producing the site) creates the stand-in files for in-scope pictures that need them.
4. Removing a hand-made tiny copy is not required for the progressive behaviour when the build generates the stand-in.
5. An in-scope picture keeps its existing alt text (and caption when it has one) after the larger file appears.
6. Surfaces that already open a separate larger file from a thumbnail still do so; progressive loading does not remove that link or detail view.

## Edge Cases

1. A picture that is already very small: it may still receive a stand-in, or it may be left as-is if the stand-in would not improve loading; behaviour for already-small files is unresolved (Open Questions).
2. Vector logos and decorative icons that are not photographic content may be out of scope (Open Questions).
3. Heading backgrounds already use a different optimization path and may be in or out of this progressive pattern (Open Questions).
4. Markdown or HTML body images inside event and announcement content use the same public paths as other pictures; whether they are in the first delivery of this feature is unresolved (Open Questions).
5. Client-rendered Fossil Friday images on the home page load after a fetch; progressive behaviour there must still show a stand-in before the large file if Fossil Friday is in scope.

## Out of Scope

1. Redesigning page layouts, galleries, or lightbox behaviour beyond wiring progressive loading for in-scope pictures.
2. Changing which pictures authors attach to events, Fossil Friday entries, or announcements.
3. Guaranteeing a specific maximum byte size for the full-resolution originals (the issue asks for tiny stand-ins and faster perceived loading; compressing or replacing every original is not stated as required).
4. Non-image media (PDF abstracts, videos, SVGs used as logos) unless later accepted under Suggested Improvements or Open Questions.

## Suggested Improvements

1. **Technical.** Compress or resize the full-size originals that remain several megabytes after progressive loading is added. Stand-ins fix perceived load; visitors still eventually download the large file. That keeps bandwidth and mobile data high on event, Fossil Friday, field-trip, and announcement pages.
2. **Technical.** Serve modern formats (for example WebP) for the larger on-page pictures where browsers allow it, similar to the heading-background strips. That reduces the eventual payload of the upgrade step.
3. **Technical.** Lazy-load below-the-fold pictures so off-screen large files are not requested until needed. Fossil sorting already lazy-loads some tiles; most other `<img>` tags do not.
4. **User experience.** Prioritize the heaviest public surfaces first: event heroes, Fossil Friday, field-trip posters, announcement media, and the home page hero. Those folders hold many of the multi-megabyte files visitors hit on common journeys.
5. **Technical.** Fail the build when an in-scope picture is missing its generated stand-in, so deploy cannot ship a broken progressive image.
6. **User experience.** Prefer a true tiny stand-in for the home page hero instead of `warner_1_low.jpg` (~1 MB), which is still large for a first paint.
7. **Technical.** Document for content authors (and `/add-event`) where originals live and that stand-ins are generated, so new large uploads keep working without hand-made `-small` files.

## Open Questions

1. **High.** Which picture sets are in scope for the first delivery? Candidates from current usage: event heroes, Fossil Friday, announcement/body images, field-trip posters, home page hero, fossil-sorting full images, field-trip picture gallery, store/interstitial photos, and heading backgrounds. The issue says “most of them” without listing surfaces.
2. **High.** Must every in-scope picture use a blurred stand-in, or is any super-small stand-in (blurred, pixelated, or solid low-detail) acceptable as long as it loads quickly and upgrades to the larger picture?
3. **Medium.** Should already-optimized paths (heading-background strips, fossil-sorting `-thumbnail` tiles, hand-made field-trip Small/Big pairs) be left alone, migrated into the same progressive system, or only partially included?
4. **Medium.** Should the build also produce a reasonably sized “display” derivative of huge originals, or only the tiny stand-in while continuing to serve today’s full files as the larger picture?
5. **Low.** Are non-photographic assets (partner logos, social icons, QR codes) explicitly excluded?

## Assumptions

1. “Blurred versions … display super quick and then display the larger version onload” is the core visitor-facing behaviour requested in the issue checklist.
2. “Add something to the build process to ensure that this actually works” means stand-in generation is automated and tied to producing the site, not a one-off manual script authors may forget.
3. **Suggestion (non-binding):** the issue mentions “makefile or something” as an example of how to wire generation. A Makefile is not required; any reliable build-integrated generation satisfies the request.
4. The problem statement “most of them are too big” refers primarily to photographic and poster images under `public/` that pages load for visitors, not to every binary in the repository.
5. Existing partial optimizations (heading strips, fossil-sorting thumbnails, ad hoc `-small` / `_low` files) do not close the issue, because they do not provide site-wide progressive stand-in → full image behaviour driven by the build.
   `)
