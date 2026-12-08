# Comment triage — 25 optimize pictures

Run during `/runthrough-feature` after implementation (self code-review).

| #   | Finding                                                          | Severity    | Disposition | Notes                                                           |
| --- | ---------------------------------------------------------------- | ----------- | ----------- | --------------------------------------------------------------- |
| 1   | Blur + full image both exposed alt text to AT                    | High (a11y) | **address** | Fixed: blur uses `alt=""` + `aria-hidden="true"`                |
| 2   | Fossil sorting slideshow still used raw `<img>`                  | Medium      | **address** | Wired to ProgressiveImage + load script                         |
| 3   | Unused `optimized-images.config.ts`                              | Low         | **address** | Deleted; classification stays in helpers                        |
| 4   | ProgressiveImage falls back to original if `_opt` missing        | Medium      | **defer**   | Build fails generate first; fallback helps local SSR edge cases |
| 5   | Manual browser smoke of blur→display                             | Low         | **defer**   | Covered by Netlify deploy preview / human review                |
| 6   | Fossilsorting modal client slideshow may still set raw `img.src` | Low         | **defer**   | TODO already noted in images.astro; gallery tiles progressive   |
| 7   | Logo long edges may remain >1600 px                              | Low         | **ignore**  | Explicit requirement exception for logos/QR                     |
| 8   | `PicturesSlideshow` used raw `<img>` after merge from main       | Medium      | **address** | Wired ProgressiveImage + scoped CSS pierce                      |

Addressed items 1–3 in follow-up commit on the same branch. Item 8 addressed after merging main’s slideshow.
