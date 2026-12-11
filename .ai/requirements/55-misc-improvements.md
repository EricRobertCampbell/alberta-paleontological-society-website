# Requirements

## Objective

Visitors opening the home page keep the open spacing around the floated hero picture. The hero’s first paint is already much faster than the old ~1 MB full-resolution JPEG because site-wide progressive images ([#25](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/25)) are on `main`. This specification records that outcome, evaluates whether further **aggressive** loading for this one image is still worth a separate change, and states that remaining levers are incremental only.

## Background

Issue: [#55](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/55) (“Misc. improvements”), opened 17 August 2023. The issue body is only this checklist:

- [x] Increase spacing around pictures
- [ ] Get the first picture on the page to load quicker

There are no comments or labels on the issue. The first item is marked done in the issue; the second remains open in the checklist even though the main technical gap has been closed by other work.

### Spacing (done on `main`)

The home page (`src/pages/index.astro`) shows a floated hero `#initial-image` beside the society intro copy. On `main`:

```css
:global(#initial-image) {
    float: left;
    margin: calc(4 * var(--theme-spacing-base));
    width: 40%;
}
```

`--theme-spacing-base` is `4px`, so the hero has a 16px margin on all sides. That matches `chore: bigger spacing on homepage image` (October 2024). The checked spacing item is treated as satisfied by this home-page treatment.

### First picture load — current behaviour after #25

[#25](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/25) (progressive optimized images) merged 11 December 2026. The home hero is no longer a plain `warner_1_low.jpg` `<img>`. On `main` it is:

```astro
<ProgressiveImage
	src="/assets/warner_1.jpg"
	id="initial-image"
	class="initial-image"
	alt="APS members listening to a description of the Devil's Coulee fossil locality"
	priority
/>
```

`priority` sets `loading="eager"` and `fetchpriority="high"` on the full display image. Generated derivatives under `public/_opt/assets/warner_1/` (as of this revision) are approximately:

| File           | Size    | Role                                  |
| -------------- | ------- | ------------------------------------- |
| `blur.webp`    | ~138 B  | Tiny blurred stand-in                 |
| `display.webp` | ~195 KB | Primary sharp picture (≤200 KB bound) |
| `display.jpg`  | ~238 KB | Fallback                              |

Display intrinsic size is **1360×1020** (long edge within the 1600 px bound). Layout space is reserved via aspect-ratio / width-height from generated meta. The content column maxes at about **1000 CSS px**; the hero is **40%** of that column (~400 CSS px, ~800 device px at 2× DPR), so the 1360 px display file is somewhat larger than the on-page slot but far smaller than the old 4032×3024 / ~1 MB JPEG.

Earlier history:

- [#52](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/52) switched the hero from `warner_1.jpg` (~4.2 MB) to `warner_1_low.jpg` (~1 MB) and closed.
- Unfinished branch `iss-55-misc-improvements` (August 2023) never reached `main`.

Affected users: public visitors landing on `/`. Maintainers who replace the Warner Coulee hero source under `public/assets/`.

### Evaluation: further aggressive loading

Stakeholder ask (11 December 2026): progressive images are present; check whether this **one** image can still be loaded more aggressively; if there is no meaningful further improvement, say so.

Compared with the pre-#25 hero, the progressive pipeline already delivers the large win (tiny stand-in + ~195 KB WebP + eager/high priority + reserved layout). Remaining ideas were checked against the live markup:

1. **Early `<link rel="preload">` in `<head>` for the home display WebP (and optionally the blur), with `fetchpriority="high"`.** Today the hero is discovered only when the body reaches `ProgressiveImage`, after the shared layout head (including the Google Fonts stylesheet) and the header logos. A home-page-only preload would start the sharp file earlier. That is a real LCP-oriented tweak, but it is **incremental** (typically tens to low hundreds of ms on constrained networks in published fetch-priority/preload comparisons), not another order-of-magnitude cut like 1 MB → ~195 KB.
2. **Tighter responsive / `srcset` sized to the ~40% column (~800 CSS px at 2×).** Could trim bytes below the current ~195 KB ceiling for many viewports. Again incremental; the file is already inside the site-wide display budget.
3. **`decoding="sync"` on the LCP full image; `fetchpriority` on the 138 B blur; inlining the blur as a data URI.** Negligible next to the sharp-file download.
4. **Page-wide font or header changes** to reduce competition with the hero. Out of scope for “this one image” and not justified as a #55 requirement.

**Conclusion:** There is **no remaining aggressive change that would meaningfully match the improvement #25 already shipped** for this hero. The only home-hero-specific lever still worth calling out as optional polish is an early head preload of the display WebP; even that is modest. Closing #55 on the strength of #25’s home-hero behaviour is appropriate unless the stakeholder explicitly wants that preload polish as a separate thin task.

## Functional Requirements

1. **Requested.** Spacing around the home-page hero picture stays at least as open as the current `main` treatment (`margin: calc(4 * var(--theme-spacing-base))` on `#initial-image`). This checklist item is already satisfied; later work must not shrink that spacing back to the pre-change single `var(--theme-spacing-base)` margin.
2. **Requested.** The first picture on the home page — the `#initial-image` hero — loads more quickly than the historical sole `warner_1_low.jpg` (~1 MB, 4032×3024) resource. **This is already satisfied on `main`** by the progressive hero (`ProgressiveImage` with `priority`, blurred stand-in, and bounded WebP/JPEG display derivatives from #25).
3. **Implied.** No further #55 implementation is required for the load-speed checklist item unless the stakeholder accepts an optional polish item from Suggested Improvements.
4. **Implied.** The hero still shows the same scene (APS members at Devil’s Coulee / Warner Coulee) with the same meaningful text alternative.
5. **Implied.** The hero remains part of the home-page intro layout (floated beside the intro copy on the current design).
6. **Implied.** Completing / closing #55 does not require changing every other image surface again; #25 already did that site-wide.

## Non-functional Requirements

1. Cold-load first paint of the home hero remains clearly faster than the pre-#25 ~1 MB full-resolution JPEG path (tiny stand-in first, then a display file within the site-wide WebP/JPEG bounds).
2. Any optional further polish must not depend on the visitor signing in or using a non-evergreen browser beyond what the site already targets.

## Business Rules

1. “The first picture on the page” means the home-page `#initial-image` hero, not every gallery or every page’s first `<img>`.
2. The spacing checklist item is already met on `main` and stays met.
3. [#25](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/25) is the delivery that satisfies the load-speed checklist item for this hero.
4. Further aggressive loading beyond the progressive hero is **not** required to close #55; optional polish stays under Suggested Improvements until accepted.

## Acceptance Criteria

1. On `/`, `#initial-image` still has at least `margin: calc(4 * var(--theme-spacing-base))` (or an equivalent that keeps at least that much space around the picture).
2. On a cold load of `/`, the home hero uses the progressive path: a tiny blurred stand-in appears first, then a display derivative within the site-wide size bounds (not the historical ~1 MB 4032×3024 JPEG as the only hero file).
3. The hero still depicts the Devil’s Coulee / Warner Coulee field scene and keeps a correct text alternative.
4. The hero remains visible in the home-page intro.
5. With (1)–(4) true on `main`, both checklist outcomes for #55 are satisfied; the issue may be closed without a further implementation PR unless an optional Suggested Improvement is accepted.

## Edge Cases

1. Narrow phones still get the progressive hero; the improvement is not desktop-only.
2. If the hero source under `public/assets/` is replaced, build-generated derivatives for the new source must keep the same progressive + priority behaviour.
3. Cached repeat visits are not the measure of success; cold load versus the pre-#25 hero is.
4. Optional head preload, if ever accepted, must point at the **generated** display URL for the current hero source (under `/_opt/…`), not at the multi-megabyte original.

## Out of Scope

- Re-opening spacing on event cards, Fossil Friday, galleries, or other non-home surfaces.
- Re-implementing site-wide progressive images (#25 already shipped).
- Changing home-page copy, announcements, next-event selection, or Fossil Friday behaviour.
- Replacing the hero with a different photographic subject.
- Page-wide font hosting / header logo loading redesign solely to chase marginal LCP gains for this issue.
- Mandating responsive `srcset`, `decoding="sync"`, or blur inlining as part of closing #55.

## Suggested Improvements

1. **Technical (optional, incremental).** On `/` only, add an early `<link rel="preload" as="image">` in the document head for the hero’s `display.webp` (with `fetchpriority="high"`, and optionally the tiny blur). This can start the sharp fetch before the body/`ProgressiveImage` is parsed. **Not required to close #55**; expected gain is modest next to #25.
2. **Technical (optional, incremental).** Add a tighter responsive display size (or `srcset`/`sizes`) matched to the ~40% column so many viewports download fewer pixels than 1360 on the long edge. **Not required to close #55**; the current file is already inside the site-wide ~200 KB WebP bound.
3. **Technical (optional, negligible).** Prefer `decoding="sync"` on this LCP full image, or raise fetch priority on the 138 B blur / inline it. Unlikely to be noticeable beside the sharp-file download.

## Open Questions

1. **Medium.** Close [#55](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/55) now as satisfied by spacing-on-`main` plus the #25 home hero, **without** implementing Suggested Improvement 1 (head preload)?

    Clarification: the load-speed checklist item’s original bar (“quicker than the old large JPEG”) is already met. Preload is polish only.

    - **Close now** — recommended default from the evaluation above.
    - **Also do preload** — accept Suggested Improvement 1 as a thin follow-up before closing.

2. **Low.** Besides preserving the current home-page hero margin, does “Increase spacing around pictures” still expect any extra spacing on other picture types? The issue marks that item done; assume **home hero only** unless told otherwise.

## Assumptions

1. “The first picture on the page” means the home-page `#initial-image` hero.
2. The checked spacing item is satisfied by the current `#initial-image` margin on `main`.
3. Stakeholder confirmation that progressive images are present (11 December 2026) answers the earlier question of whether to wait on #25: **#25 has landed and covers this hero.**
4. Suggested Improvements remain **non-binding** until accepted.
5. “No meaningful further aggressive improvement” means: nothing left that approaches the magnitude of the #25 win for this hero; incremental preload/responsive polish may still shave small amounts off LCP if explicitly desired.

## Update

11 December 2026. Rebased on `main` after #25 merged. Rewrote Background for the live `ProgressiveImage` + `priority` hero and measured `/_opt/assets/warner_1/` sizes. Recorded evaluation that further aggressive loading is only incremental; load-speed checklist item treated as **already satisfied** by #25. Moved prior “must choose home-only vs #25” High question to answered. New Medium question: close #55 now vs also accept optional head preload. Prior Suggested Improvements about priority, display sizing, and layout reservation that #25 already delivered were removed as pending proposals.
