# Requirements

## Objective

Provide a reusable pictures slideshow that pages can drop in, with autoplay, images scaled to fit the slideshow area, a current/total position indicator, configurable picture transitions, and manual forward and backward controls. Use it first on the field-trip pictures page.

## Background

Public visitors who want photos of society activities currently find:

- `/events/fieldtrippictures` — a static list of 2021 field-trip thumbnails. Each thumbnail links to a larger image. There is no in-page slideshow, autoplay, or counter. The page is linked from the main navigation as “Field Trip Pictures”.
- `/events/fossilsorting/images` — a searchable gallery of microfossil finds. Opening a specimen shows a modal with prev/next controls and a `current / total` counter. That modal does not autoplay and is not a shared component other pages can drop in.
- `/events/fossilsorting/slideshow` — a full-page Reveal.js deck that autoplays shuffled fossil-sorting images. It is a presentation-style page, not an embeddable page section.
- `/interstitial/` — Reveal.js decks played before meetings and the annual symposium. Those are agenda/trivia presentations, not photo galleries for ordinary content pages.

There is no reusable slideshow component under `src/components`. The fossil-sorting modal and the Reveal.js decks are page-local.

Issue [#147](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/147) originally asked for symposium pictures in a slideshow. Stakeholder direction since then replaces that first placement with the field-trip pictures page; symposium photo sourcing is out of scope for this work.

## Functional Requirements

1. **Requested.** The site has a pictures slideshow that can be placed on pages.
2. **Requested.** The slideshow autoplays through its pictures.
3. **Requested.** Each picture scales to fit inside the slideshow area without being cropped out of recognition or overflowing the slideshow bounds.
4. **Requested.** The slideshow shows the visitor’s place in the set as current / total.
5. **Requested.** That position is shown as a row of greyed-out dots, one per picture. The dot for the current picture is larger and darker than the others.
6. **Requested.** The animation that shrinks or enlarges a dot and changes its colour is smooth and takes the same time as the picture transition.
7. **Requested.** Visitors can move forward and backward manually.
8. **Requested.** The slideshow offers a choice of picture transition: slide left, slide right, slide up, slide down, or fade in/out.
9. **Requested.** The first placement of the slideshow is on `/events/fieldtrippictures`, using that page’s field-trip pictures instead of only static thumbnail-to-full-image links for those sets.
10. **Requested.** The slideshow has a pause/play control, and pauses while the visitor is interacting with it.
11. **Requested.** Visitors can move left and right with the keyboard when the slideshow is focused, and interactive controls have clear focus styles.
12. **Requested.** When the visitor prefers reduced motion, the slideshow does not autoplay (or autoplays much more slowly) so motion is not forced.
13. **Requested.** Each slide may include an optional caption and an optional photographer credit.
14. **Requested.** Photo sets used by the slideshow are stored in a structured content form with required alt text, so adding pictures does not mean editing component internals.
15. **Requested.** The in-page photo slideshow does not use Reveal.js.
16. **Requested.** End-of-set behaviour when autoplay (or next/previous past the end) reaches the last or first picture is selectable on the element: loop, stop, or reverse. Loop is the default.
17. **Requested.** If JavaScript does not run, `/events/fieldtrippictures` still exposes the field-trip pictures in a readable static form (for example images with captions), not only an empty or broken player.
18. **Requested.** On `/events/fieldtrippictures`, each field trip keeps its own heading and gets its own slideshow containing that trip’s pictures only (one slideshow per trip).
19. **Requested.** Each existing thumbnail + full-size pair becomes one slide that displays the full-size image. The existing caption is available as the slide caption (and as alt text).
20. **Requested.** The JavaScript-off static fallback on that page mirrors the same per-trip grouping: pictures under each trip heading, not a single flat list that disagrees with the interactive layout.
21. **Implied.** The same slideshow behaviour is available wherever editors drop it onto a page; field-trip pictures is the first placement, not a one-off only usable there.
22. **Implied.** Manual next and previous still work while autoplay is active, and advancing manually moves to the adjacent picture.
23. **Implied.** When there is only one picture, forward and backward controls do not imply additional pictures, and the position indicator reflects a single-picture set.
24. **Implied.** When there are no pictures, the slideshow is not shown as an empty player with misleading controls.
25. **Implied.** Choosing a transition applies consistently to advances in either direction for that placement, unless a later requirement says otherwise.
26. **Implied.** The active (larger, darker) dot tracks the visible picture through both autoplay and manual navigation, including during the transition.
27. **Implied.** Loop wraps from last to first and from first to last. Stop leaves the visitor on the end picture and does not auto-advance further. Reverse plays back through the set toward the other end when an end is reached.
28. **Implied.** With today’s content (four trips, one picture each), the page shows four slideshows with one slide each until more pictures are added to a trip.
29. **Implied.** The interactive player does not need to show the thumbnail file; the full-size image is what the slide displays.

## Non-functional Requirements

1. The slideshow must remain usable on both desktop and mobile viewports used by the public site.
2. Pictures of different aspect ratios must fit the slideshow area without breaking the surrounding page layout.
3. Interactive controls (next, previous, pause/play, and any focusable dots) need accessible names consistent with existing gallery patterns on the site.
4. Dot size and colour changes must feel continuous over the picture-transition duration, not a sudden snap at the end of the transition.

## Business Rules

1. Field-trip photographs on `/events/fieldtrippictures` are the first content set that must appear in the reusable slideshow.
2. The slideshow is meant for reuse on other pages after that first placement exists; it is not limited to a single hard-coded page forever.
3. Existing fossil-sorting gallery modal behaviour and interstitial Reveal.js decks stay as they are.
4. The original issue’s symposium-first placement is superseded; this work does not require symposium photographs.
5. Captions and photographer credits are optional per slide; alt text is required.
6. Supported picture transitions for the first delivery are only: slide left, slide right, slide up, slide down, and fade in/out.
7. Supported end-of-set modes are loop, stop, and reverse. When the mode is not set, the slideshow loops.
8. On the field-trip pictures page, trips are not merged into one player; each trip is its own slideshow.
9. Slides on that page use the full-size image from each existing pair, not the thumbnail, as the picture shown in the player.
10. The static fallback grouping matches the interactive per-trip grouping.

## Acceptance Criteria

1. A page can include the pictures slideshow with a set of images, without copying a page-local fossil-sorting or Reveal.js implementation, and without using Reveal.js.
2. With two or more pictures, the slideshow advances on its own without visitor input, unless reduced-motion rules suppress or slow that autoplay.
3. Each picture is fully visible within the slideshow area (scaled to fit; not clipped by the frame in a way that hides the subject, and not overflowing the slideshow).
4. For a multi-picture slideshow, visitors see one greyed-out dot per picture; the current picture’s dot is larger and darker; the active-dot change animates over the same duration as the picture transition.
5. A placement can be configured to use slide left, slide right, slide up, slide down, or fade in/out for picture changes.
6. Visitors can move to the next picture and to the previous picture with on-screen controls and with keyboard left/right when the slideshow is focused.
7. Visitors can pause and resume autoplay with an on-screen control; interacting with the slideshow pauses autoplay.
8. `/events/fieldtrippictures` shows its field-trip pictures in the reusable slideshow rather than only as static thumbnail links for those sets.
9. That page keeps a separate slideshow under each trip heading; pictures from different trips do not share one player.
10. Each slide on that page shows the full-size image from the existing pair (for example `tyndallBig.jpg`, not `tyndallSmall.jpg`).
11. A slide can show a caption and a photographer credit when provided, and still works when those are omitted; every slide has alt text.
12. A slideshow given zero pictures does not present a broken player; a slideshow given one picture does not require next/previous as if more pictures existed.
13. A placement can select end-of-set behaviour of loop, stop, or reverse; omitting the choice loops. With loop, advancing past the last picture shows the first. With stop, autoplay does not continue past the last picture. With reverse, reaching an end continues toward the other end.
14. With JavaScript disabled, `/events/fieldtrippictures` still shows the field-trip pictures and their captions under the same per-trip headings used when JavaScript runs.

## Edge Cases

1. Very wide or very tall photographs still fit the slideshow area without overflowing the page.
2. Extremely large image files still display; fit behaviour does not depend on every source image sharing one size.
3. With loop, next from the last picture and previous from the first picture wrap. With stop, those actions do not invent further pictures. With reverse, direction flips at each end during autoplay.
4. Rapid manual next/previous clicks do not leave the active dot out of sync with the visible picture.
5. With JavaScript disabled, the field-trip pictures page still presents the pictures statically under each trip heading; the interactive player is not the only representation.
6. With `prefers-reduced-motion`, autoplay is off or much slower, while manual next/previous and the position indicator remain usable.
7. A single-picture set shows one active-style dot and does not animate as if further pictures exist. With the current four one-picture trips, each player behaves as a single-picture set until that trip gains more pictures.

## Out of Scope

1. Replacing the fossil-sorting image gallery or its modal viewer.
2. Replacing interstitial Reveal.js meeting/symposium presentation decks.
3. Building a general media CMS or upload UI for editors.
4. Video slideshows or mixed video/image playlists.
5. Symposium photograph sourcing or a symposium slideshow placement as part of this work (superseded first-placement goal).
6. Transition styles beyond slide left/right/up/down and fade in/out.

## Suggested Improvements

None pending. Earlier suggestions (pause/play and pause-on-interact, keyboard and focus, reduced motion, optional captions/credits, field-trip pictures placement, structured content with required alt text, and not using Reveal.js for the in-page widget) were accepted and moved into Functional Requirements.

## Open Questions

None. Earlier open questions (symposium photo source, first host page, counter meaning, end-of-set behaviour, JS fallback, and field-trip page mapping) were answered by the stakeholder.

## Assumptions

1. **Assumption.** “Drop into pages” means an embeddable in-page section for ordinary public content pages, not a full-screen Reveal.js presentation like `/interstitial/` or `/events/fossilsorting/slideshow`.
2. **Assumption.** “Automatically scale the pictures to fit” means show each whole picture inside the slideshow frame (`contain`-style fit), not crop-to-fill the frame.
3. **Assumption.** Manual controls include on-screen next/previous; keyboard left/right is also required after the accepted improvement.
4. **Assumption.** “Current / total” is conveyed by the dots (count of dots = total; which dot is emphasized = current), not necessarily by visible numerals, unless planning later adds numerals without changing the dot behaviour.
5. **Assumption.** The fossil-sorting gallery modal and interstitial decks are related prior art for behaviour, not the thing to ship as the reusable component.
6. **Assumption.** Field-trip picture assets already under `public/fieldTripPictures/` are sufficient to populate the first placement; this work does not invent a new photo shoot.
7. **Assumption.** End-of-set mode is a prop (or equivalent element option) on each slideshow placement; loop is used when the option is omitted.
8. **Assumption.** Whether thumbnail files remain on disk for the static fallback, or the fallback also uses full-size images, is an implementation detail as long as the fallback stays per-trip and readable without JavaScript.
9. **Non-binding suggestion (stakeholder).** Transition direction, fade, and end-of-set mode are selectable options on the component; the issue text did not name a library.

## Revision History

- **2026-12-03 (initial).** Spec drafted from issue #147 with symposium as the first placement and open questions on photo source, host page, and counter meaning.
- **2026-12-03 (update).** Stakeholder answers: ignore symposium photo sourcing (requirement changed); first slideshow is on `/events/fieldtrippictures`; position is current/total via greyed-out dots with the current dot larger/darker and animated in sync with the picture transition; component must support slide left/right/up/down and fade in/out. All prior Suggested Improvements accepted and moved into Functional Requirements. Symposium-first placement and related out-of-scope notes updated accordingly.
- **2026-12-07 (update).** Stakeholder answers: end-of-set behaviour supports loop, stop, and reverse via an element prop (loop default); JS-disabled static fallback is required on the field-trip pictures page. Open question on field-trip content mapping expanded into concrete A/B/C choices (how many players, which image file per slide, static fallback shape) because the page today has four one-picture trip groups with thumbnail + full-size pairs.
- **2026-12-07 (update).** Stakeholder chose one slideshow per trip, full-size image per slide, and a static fallback that mirrors that per-trip grouping (A1, B1, C1). Open Questions cleared.
