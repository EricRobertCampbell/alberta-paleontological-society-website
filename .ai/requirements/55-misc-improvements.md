# Requirements

## Objective

Visitors opening the home page see more space around the floated hero picture, and that first picture becomes visible more quickly than it does with the current ~1 MB full-resolution JPEG. The spacing outcome is already live on `main`; the remaining outcome is a meaningfully faster first paint of that home-page hero.

## Background

Issue: [#55](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/55) (“Misc. improvements”), opened 17 August 2023. The issue body is only this checklist:

- [x] Increase spacing around pictures
- [ ] Get the first picture on the page to load quicker

There are no comments or labels on the issue. The first item is marked done in the issue; the second remains open.

### Spacing (done on `main`)

The home page (`src/pages/index.astro`) shows a floated hero `#initial-image` beside the society intro copy. On `main` that image uses:

```css
#initial-image {
    float: left;
    margin: calc(4 * var(--theme-spacing-base));
    width: 40%;
}
```

`--theme-spacing-base` is `4px`, so the hero currently has a 16px margin on all sides. That matches the landed change `chore: bigger spacing on homepage image` (October 2024). An earlier unfinished branch `iss-55-misc-improvements` (August 2023) had also widened spacing on the home hero and on event hero margins; event cards have since been restyled, and the issue’s checked item is treated as satisfied by the home-page spacing already on `main`.

### First picture load (still open)

The same home-page hero is:

```html
<img
	src={'/assets/warner_1_low.jpg'}
	id="initial-image"
	alt="APS members listening to a description of the Devil's Coulee fossil locality"
/>
```

`public/assets/warner_1_low.jpg` is about 1 MB and still **4032×3024** pixels. It is shown at about 40% of the content column, so the browser downloads a multi-megapixel file into a much smaller slot. The image has no `width`/`height` attributes, no `fetchpriority`, and no preload link in the shared layout.

Earlier related work:

- [#52](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/52) (“Home page picture - too slow to load”) switched the hero from `warner_1.jpg` (~4.2 MB) to `warner_1_low.jpg` and closed that issue. That reduced bytes but left a ~1 MB, full-resolution file as the first paint.
- The unfinished `iss-55-misc-improvements` branch tried importing the asset through Astro’s image pipeline and further shrinking `warner_1_low.jpg`; that work never reached `main`.
- [#25](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/25) / open PR work for progressive optimized images is a **site-wide** blurred-stand-in + display-derivative programme that explicitly includes this home hero. That is a larger scope than #55’s remaining checklist item.

Affected users and workflows: public visitors landing on `/` (the first screenful of the home page). Maintainers who replace or rename the Warner Coulee hero asset.

## Functional Requirements

1. **Requested.** Spacing around the home-page hero picture stays at least as open as the current `main` treatment (`margin: calc(4 * var(--theme-spacing-base))` on `#initial-image`). This checklist item is already satisfied; later work must not shrink that spacing back to the pre-change `margin: var(--theme-spacing-base)`.
2. **Requested.** The first picture on the home page — the `#initial-image` hero — becomes visible to the visitor more quickly than it does when the browser must fetch and decode today’s `warner_1_low.jpg` (~1 MB, 4032×3024) as the sole hero file.
3. **Implied.** The hero still shows the same scene (APS members at Devil’s Coulee / Warner Coulee) with the same meaningful text alternative; speeding it up is not a licence to remove or replace the picture with unrelated content.
4. **Implied.** The hero remains part of the home-page intro layout (floated beside the intro copy on the current design). Faster loading does not remove the picture from `/`.
5. **Implied.** After the change, the visitor still sees a sharp enough hero for a normal viewing size on phone and desktop; “quicker” must not mean an unusably tiny or unrecognisable final picture.
6. **Implied.** Completing the remaining checklist item is enough to close #55 once spacing remains satisfied; this issue does not, by itself, require every other image surface on the site to change.

## Non-functional Requirements

1. The hero’s first useful paint is faster on a typical visitor connection than with the current ~1 MB full-resolution JPEG as the only hero resource.
2. The change does not depend on the visitor signing in, installing an extension, or using a particular browser beyond ordinary evergreen browsers already targeted by the site.

## Business Rules

1. “The first picture on the page” in this issue means the home-page `#initial-image` hero, not every gallery or every page’s first `<img>`.
2. The spacing checklist item is already met on `main` and stays met.
3. Closing #52 by swapping to `warner_1_low.jpg` did not finish #55; a further improvement past that ~1 MB file is still required.
4. Site-wide progressive loading ([#25](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/25)) may also speed this hero, but #55’s remaining item can be satisfied by a home-hero-focused change unless the stakeholder decides to fold it into #25 only (see Open Questions).

## Acceptance Criteria

1. On `/`, `#initial-image` still has at least `margin: calc(4 * var(--theme-spacing-base))` (or an equivalent that keeps at least that much space around the picture).
2. On a cold load of `/`, the home hero appears faster than with the current sole `warner_1_low.jpg` (~1 MB, 4032×3024) as the hero resource — verified by a smaller and/or earlier hero network response appropriate to the on-page display size, not by leaving that same file as the only download.
3. The hero still depicts the Devil’s Coulee / Warner Coulee field scene and keeps a correct text alternative.
4. The hero remains visible in the home-page intro; the page does not drop the picture to “speed up” the page.
5. Once the remaining load-speed item is done and spacing remains satisfied, #55 can be closed without also requiring unrelated image surfaces to change as part of this issue.

## Edge Cases

1. A visitor on a narrow phone still gets a faster hero than today; the improvement is not desktop-only.
2. If the hero file is replaced later with another Warner Coulee (or successor) photo, the faster-loading behaviour must still apply to whatever file the home page uses as `#initial-image`.
3. If #25’s progressive pipeline later wraps this hero, the #55 outcome (faster first paint than today’s ~1 MB JPEG) must still hold; a progressive stand-in that upgrades to another ~1 MB full-resolution display file would not meet Acceptance Criterion 2.
4. Cached repeat visits are not the measure of success; the comparison is a cold load against today’s behaviour.

## Out of Scope

- Re-opening or redesigning spacing on event cards, Fossil Friday, galleries, or other non-home surfaces unless the stakeholder expands the done checklist item.
- Site-wide progressive images, blur stand-ins, and build-time derivatives for every surface ([#25](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/25)), except insofar as that work is explicitly chosen as the way to satisfy this home hero.
- Changing home-page copy, announcements, next-event selection, or Fossil Friday behaviour.
- Replacing the hero with a different photographic subject.
- Merging any open #25 implementation PR as a required part of this issue.

## Suggested Improvements

1. **Technical.** Give the home hero explicit priority in the document (for example high fetch priority and/or an early preload of the hero URL). Today it competes with other early resources even though it is the largest above-the-fold image on `/`.
2. **Technical.** Serve a hero whose pixel dimensions match the ~40%-column display size instead of shipping a 4032×3024 intrinsic into that slot. That is the main reason `warner_1_low.jpg` is still slow despite the earlier quality drop.
3. **User experience.** Reserve the hero’s layout space with matching width/height (or equivalent) so a faster file does not trade load time for layout jump when the image appears.
4. **Technical.** If #25 will land soon with a true tiny stand-in and a bounded display derivative for this hero, accept that work as the implementation of #55’s remaining item and close #55 when that hero behaviour is live — rather than shipping a one-off home-only shrink that #25 would replace.

## Open Questions

1. **High.** Should the remaining #55 work be implemented as a **home-hero-only** fix, or should it wait on / be closed by the site-wide progressive images work in [#25](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/25)?

    Clarification: #25 already lists the home hero and requires a tiny stand-in instead of serving `warner_1_low.jpg` as the first paint. A separate #55 shrink could duplicate or fight that work.

    - **Home-hero-only now** means #55 can finish without waiting for every other image surface.
    - **Defer to #25** means no separate #55 implementation; closing #25’s hero behaviour closes #55.

    Planning should not start until this is answered.

2. **Medium.** Is there a minimum bar for “quicker” beyond “clearly better than today’s ~1 MB full-resolution file” (for example a target byte size or a “feels instant on typical mobile broadband” bar)?

    If unanswered, planning may treat any cold-load hero that is both much smaller than ~1 MB and sized for the on-page slot as sufficient, provided Acceptance Criterion 2 is met.

3. **Low.** Besides preserving the current home-page hero margin, does “Increase spacing around pictures” still expect any extra spacing on other picture types (event heroes, announcement images)? The issue marks that item done; assume **home hero only** unless told otherwise.

## Assumptions

1. “The first picture on the page” means the home-page `#initial-image` (`warner_1_low.jpg` today), based on #52, the unfinished `iss-55-misc-improvements` branch, and the issue’s timing right after the home-hero quality drop.
2. The checked spacing item is satisfied by the current `#initial-image` margin on `main` and does not require further CSS work unless Open Question 3 expands it.
3. “Load quicker” is about the visitor-visible hero on `/`, not about build times or CMS authoring.
4. Stakeholder suggestions in Suggested Improvements are **non-binding**. In particular, using #25 as the delivery vehicle is a proposal until Open Question 1 is answered.
5. No new photograph is required; optimizing or re-encoding the existing hero (or an equivalent derived from `warner_1.jpg` / `warner_1_low.jpg`) is enough.
