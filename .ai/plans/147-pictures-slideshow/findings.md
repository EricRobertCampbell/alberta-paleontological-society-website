# Findings — 147 pictures slideshow

Research for implementing `.ai/requirements/147-pictures-slideshow.md`.

## Requirements summary

Reusable in-page pictures slideshow (not Reveal.js): autoplay, contain-fit scaling, current/total as animated dots synced to transition duration, manual next/prev, pause/play + pause-on-interact, keyboard when focused, reduced-motion handling, configurable transitions (slide L/R/U/D or fade), end mode prop (`loop` default / `stop` / `reverse`). First placement: `/events/fieldtrippictures`, one slideshow per trip, full-size image per slide, JS-off static fallback mirroring per-trip grouping. Structured content with required `alt`; optional caption/credit.

## Relevant files

| Path                                                     | Role                                                                               |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `src/pages/events/fieldtrippictures.astro`               | Current static thumbnail grid; first placement target                              |
| `public/fieldTripPictures/2021-{1..4}/*`                 | Eight JPGs (small + full-size pairs)                                               |
| `src/utility/navLinks.ts`                                | Nav link to field-trip pictures                                                    |
| `src/pages/events/fossilsorting/images.astro`            | Modal gallery: prev/next, counter, keyboard, contain-fit — prior art, not reusable |
| `src/pages/events/fossilsorting/slideshow.astro`         | Reveal.js autoplay deck — do not reuse for in-page widget                          |
| `src/content/config.ts`                                  | Collection schemas; fossilSortingImages + fossilFriday image shapes                |
| `src/content/fossilSortingSpecimens/images.json`         | JSON + `file()` loader pattern                                                     |
| `src/components/ThreeDScanDialog.astro`                  | Multi-instance component + client `<script>` pattern                               |
| `src/components/Button.astro`                            | Shared button styling                                                              |
| `src/styling/variables.css`                              | `--transition-speed-{slow,medium,fast}`, colour tokens                             |
| `src/styling/globalStyles.css`                           | `.button`, focus/link helpers                                                      |
| `src/utility/*.test.ts`                                  | Vitest colocated with pure utilities                                               |
| `.agents/skills/code-review/references/accessibility.md` | A11y expectations for controls                                                     |

## Current field-trip page

Hardcoded `allPictures` in frontmatter: four trips, one picture each. Each entry has `thumbnail`, `location` (full-size), `caption` (also used as `alt`). No content collection. Clicking the thumbnail opens the full-size file in a new navigation.

Full-size paths:

- `/fieldTripPictures/2021-1/tyndallBig.jpg`
- `/fieldTripPictures/2021-2/manyberriesLarge.jpg`
- `/fieldTripPictures/2021-3/dryIslandLarge.jpg`
- `/fieldTripPictures/2021-4/stanleyLarge.jpg`

Naming of full-size files is inconsistent (`Big` vs `Large`); keep paths as-is.

## Patterns to reuse

1. **fossilFriday image fields** — required `alt`, separate visible description/caption and credit.
2. **fossilSortingImages JSON + `file()` loader** — list data without markdown bodies.
3. **Fossil-sorting modal a11y** — `aria-label` on icon buttons; ArrowLeft/Right; hide/disable prev/next when length ≤ 1; `:focus-visible`.
4. **`object-fit: contain`** — modal, Fossil Friday, Reveal slideshow.
5. **Theme CSS variables** for colours and `--transition-speed-medium` (0.45s) as the shared slide/dot duration.
6. **Component-scoped `<script>`** that initializes multiple roots via `data-*` attributes (calendar / ThreeDScanDialog style), not one global id.

## Patterns to avoid

- Reveal.js for the in-page widget.
- Forking the fossil-sorting modal into a “component”.
- Undefined gallery tokens like `--aps-teal` — use `--accent-colour-*` / `--background-colour-*`.
- Astro/component Vitest (no existing pattern); keep behaviour in pure utilities.

## Architecture notes

- Site is Astro with content collections; no React islands for UI widgets of this kind.
- No architecture docs under `readme/architecture/` beyond templates.
- Only ADR `0001-release-please.md` (commit message types for releases). Feature work should use a conventional commit type (`feat:`) so release-please can pick it up.
- No existing `prefers-reduced-motion` usage in first-party CSS (only vendored Reveal). Spec requires honouring it for autoplay.

## Content / schema recommendation

Add a data collection `fieldTripPictures` loaded from JSON:

```ts
slide: { src, alt, caption?, credit?, thumbnailSrc? }
set: { id, title, year?, order?, pictures: slide[] }
```

Migrate the four inline trips. Component accepts a `pictures` array prop so other pages can reuse it without the collection.

## Static fallback

No site-wide `noscript` pattern. Progressive enhancement: server-render per-trip static figures always; script enhances into the player and hides the static list only after init (or keep static visible until JS adds `data-enhanced`). Grouping must stay one block per trip.

## Testing

Put end-mode / next-index / reduced-motion interval helpers in `src/utility/picturesSlideshow.ts` with adjacent `picturesSlideshow.test.ts`. TDD: failing tests first for loop/stop/reverse and guards.

## Constraints / risks

- Four single-slide players today: UI must not look broken (no misleading next/prev).
- Dot animation duration must equal picture transition — one CSS custom property on the root.
- Rapid clicks during transition must not desync the active dot (lock or queue advances).
- XSS: captions/credits/alt are content strings; render as text, not HTML.
- Image `src` paths are site-relative public paths; do not allow arbitrary remote URLs in the first delivery schema unless validated later.
