# Requirements

## Objective

Provide a reusable pictures slideshow that pages can drop in, with autoplay, images scaled to fit the slideshow area, a remaining-picture indicator, and manual forward and backward controls. Use it first to show symposium pictures on the site.

## Background

Public visitors who want photos of society activities currently find:

- `/events/fieldtrippictures` — a static list of 2021 field-trip thumbnails. Each thumbnail links to a larger image. There is no in-page slideshow, autoplay, or counter.
- `/events/fossilsorting/images` — a searchable gallery of microfossil finds. Opening a specimen shows a modal with prev/next controls and a `current / total` counter. That modal does not autoplay and is not a shared component other pages can drop in.
- `/events/fossilsorting/slideshow` — a full-page Reveal.js deck that autoplays shuffled fossil-sorting images. It is a presentation-style page, not an embeddable page section.
- `/interstitial/` — Reveal.js decks played before meetings and the annual symposium. Those are agenda/trivia presentations, not photo galleries of symposium events.

Symposium pages today:

- `/events/symposium` covers Paleo 2027 planning (logo contest and links to prior years). It has no photo section.
- `/events/symposium/2025` and `/events/symposium/2026` are schedule, workshop, and poster pages. They have no photo galleries.
- `public/symposium/` and `public/symposium2023/` hold PDFs, flyers, and contest graphics. There is no set of symposium event photographs in the repository.

There is no reusable slideshow component under `src/components`. The fossil-sorting modal and the Reveal.js decks are page-local.

Issue: [#147](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/147).

## Functional Requirements

1. **Requested.** The site has a pictures slideshow that can be placed on pages.
2. **Requested.** The slideshow autoplays through its pictures.
3. **Requested.** Each picture scales to fit inside the slideshow area without being cropped out of recognition or overflowing the slideshow bounds.
4. **Requested.** The slideshow shows how many pictures are left.
5. **Requested.** Visitors can move forward and backward manually.
6. **Requested.** Symposium pictures appear in a slideshow on the site.
7. **Implied.** The same slideshow behaviour is available wherever editors drop it onto a page; symposium is the first placement, not a one-off only usable there.
8. **Implied.** Manual next and previous still work while autoplay is active, and advancing manually moves to the adjacent picture.
9. **Implied.** When there is only one picture, forward and backward controls do not imply additional pictures.
10. **Implied.** When there are no pictures, the slideshow is not shown as an empty player with misleading controls.

## Non-functional Requirements

1. The slideshow must remain usable on both desktop and mobile viewports used by the public site.
2. Pictures of different aspect ratios must fit the slideshow area without breaking the surrounding page layout.
3. Interactive controls (next, previous, and any pause/play if later accepted) need accessible names consistent with existing gallery patterns on the site.

## Business Rules

1. Symposium photographs are the first content set that must appear in a slideshow.
2. The slideshow is meant for reuse on other pages after the symposium placement exists; it is not limited to a single hard-coded page forever.
3. Existing fossil-sorting gallery modal behaviour and interstitial Reveal.js decks stay as they are unless a later accepted improvement says otherwise.
4. Field-trip pictures remain on `/events/fieldtrippictures` as they are unless a later accepted improvement says otherwise.

## Acceptance Criteria

1. A page can include the pictures slideshow with a set of images, without copying a page-local fossil-sorting or Reveal.js implementation.
2. With two or more pictures, the slideshow advances on its own without visitor input.
3. Each picture is fully visible within the slideshow area (scaled to fit; not clipped by the frame in a way that hides the subject, and not overflowing the slideshow).
4. While a multi-picture slideshow is showing, visitors can see an indicator of how many pictures are left, and that indicator updates as the current picture changes.
5. Visitors can move to the next picture and to the previous picture with on-screen controls.
6. At least one public symposium page (or a dedicated symposium-pictures placement linked from symposium navigation) shows symposium photographs in that slideshow.
7. A slideshow given zero pictures does not present a broken player; a slideshow given one picture does not require next/previous as if more pictures existed.

## Edge Cases

1. Very wide or very tall photographs still fit the slideshow area without overflowing the page.
2. Extremely large image files still display; fit behaviour does not depend on every source image sharing one size.
3. Autoplay at the last picture either loops to the first or stops in a defined way once “pictures left” is decided (see Open Questions).
4. Rapid manual next/previous clicks do not leave the counter out of sync with the visible picture.
5. If JavaScript fails to run, the page still exposes the symposium pictures in some readable form (for example static images or links), or the gap is explicitly accepted — currently undecided (see Open Questions).

## Out of Scope

1. Replacing the fossil-sorting image gallery or its modal viewer.
2. Replacing interstitial Reveal.js meeting/symposium presentation decks.
3. Building a general media CMS or upload UI for editors.
4. Video slideshows or mixed video/image playlists.
5. Changing field-trip pictures to a slideshow, unless that suggested improvement is accepted.
6. Inventing symposium photographs that are not provided; sourcing or selecting the photo set is a dependency, not something this specification invents.

## Suggested Improvements

1. **User experience.** Pause/play control (and pause while the visitor is interacting). Autoplay without a way to stop is awkward for visitors who want to study one photo; a pause control would make manual browsing calmer without removing autoplay as the default.
2. **User experience.** Keyboard left/right support and clear focus styles on controls. Symposium and field-trip visitors already use keyboard navigation elsewhere; matching that here avoids a mouse-only widget.
3. **User experience.** Honour `prefers-reduced-motion` by not autoplaying (or by greatly slowing autoplay) when the visitor asks for reduced motion. That keeps the feature usable without forcing motion.
4. **User experience.** Optional captions and photographer credits on each slide. Field-trip pictures and fossil-sorting images already carry captions/credits; symposium photos will look unfinished without them if credits exist.
5. **User experience.** After the reusable slideshow exists, place it on `/events/fieldtrippictures` so that page is no longer only static thumbnails-to-full-image links. Same visitor need, already-linked from the nav.
6. **Technical.** Store symposium (and later other) photo sets in a structured content form with alt text required, similar in spirit to `fossilSortingImages`, so adding a year of photos does not mean editing component internals.
7. **Technical.** Do not reuse Reveal.js for the in-page photo slideshow. Reveal.js already powers interstitial and fossil-sorting presentation pages; a lighter page-section widget avoids pulling a presentation framework into ordinary content pages.

## Open Questions

1. **High.** Where are the symposium pictures that should appear in the first slideshow? They are not in `public/symposium/`, `public/symposium2023/`, or the symposium page sources. Which years, which files, and who supplies them?
2. **High.** On which page(s) should the symposium slideshow appear: the current `/events/symposium` index, a past-year page (2025/2026), a new dedicated pictures page, or more than one?
3. **High.** What does “how many pictures are left” mean exactly: remaining after the current slide (for example `3 left`), position in the set (for example `2 of 5`), or something else? The fossil-sorting modal uses `current / total`.
4. **Medium.** When autoplay reaches the last picture, should it loop, stop, or reverse?
5. **Medium.** Should each symposium picture require a caption and/or credit in the first delivery, or can images ship with alt text only?
6. **Medium.** If the visitor has JavaScript disabled, is a static fallback required for the first delivery?
7. **Low.** Should the first delivery also convert `/events/fieldtrippictures`, or is symposium-only enough?

## Assumptions

1. **Assumption.** “Drop into pages” means an embeddable in-page section for ordinary public content pages, not a full-screen Reveal.js presentation like `/interstitial/` or `/events/fossilsorting/slideshow`.
2. **Assumption.** “Automatically scale the pictures to fit” means show each whole picture inside the slideshow frame (`contain`-style fit), not crop-to-fill the frame.
3. **Assumption.** Manual controls are on-screen next/previous controls; swipe and keyboard are desirable but not stated in the issue (keyboard is listed under Suggested Improvements).
4. **Assumption.** Symposium pictures will be supplied as static site assets (or content entries pointing at assets) before or during implementation; this work does not invent the photo set.
5. **Assumption.** The fossil-sorting gallery modal and interstitial decks are related prior art for behaviour, not the thing to ship as the reusable component.
6. **Non-binding suggestion (stakeholder).** None beyond the issue text; the issue does not prescribe a library, content model, or exact page layout.
