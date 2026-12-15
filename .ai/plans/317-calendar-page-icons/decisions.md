# Decisions and assumptions: #317 calendar page icons

Recorded by `/runthrough-feature`. Spec: [`.ai/requirements/317-calendar-page-icons.md`](../../requirements/317-calendar-page-icons.md).

## Decisions

### D1. Skip plan-feature and review-plan (decision)

The fix is a small UI change: one component, one small utility, two tests, and a finished requirements spec. A full plan would be larger than the change, so `/plan-feature` and `/review-plan` were skipped. The run went requirements, implement-feature, code-review, categorize-comments.

### D2. Fix the scoping bug with `:global()` (decision)

Root cause: `event-calendar-logo` is passed to `ProgressiveImage`, so the rendered `<img>` does not carry the day cell's Astro scope attribute and the scoped rule never matched.

- Chosen: `:global(.event-calendar-logo)`, the pattern already used for `.event-host-logo`, `.event-hero-image`, and `.pictures-slideshow__image`.
- Rejected: adding a wrapper element inside the day cell (extra DOM, and it still needs a selector for the img inside it); passing `width`/`height` props (the `ProgressiveImage` logo branch does not size by props, and the style would still live elsewhere); `style` attributes (breaks the CSS-in-component convention).

### D3. Three fits for calendar logos, keyed by logo file (decision)

The accepted spec forbids both intrinsic-size wordmarks and an illegible sliver in a 1rem square. Rendering the logo files (Currie 5.3:1, Devil's Coulee 5:1, RAM 2.75:1) showed:

| Fit      | Logos                                         | Treatment                                                      |
| -------- | --------------------------------------------- | -------------------------------------------------------------- |
| `square` | APS, U of A PS, USask, Tyrrell, Tumbler Ridge | `1rem` x `1rem`, `object-fit: contain` (unchanged from before) |
| `icon`   | Currie, Devil's Coulee                        | `1rem` x `1rem`, `object-fit: cover`, `object-position: left`  |
| `wide`   | Royal Alberta Museum                          | `1rem` tall, auto width, `max-width: min(3rem, 100%)`          |

- Currie and Devil's Coulee both put a square icon at the left edge, with text that is unreadable at 16px. Cropping to the icon keeps them recognizable.
- The RAM lettermark and mammoth stay legible when shown whole at about 44px wide.
- Alternatives: one `height: 1rem; width: auto` rule for everything (squares would drift to 1.1-1.5rem wide, which breaks "display as before"); `contain` in a 1rem square for everything (Currie renders about 3px tall); deriving the fit from image metadata (the Currie logo is an SVG with no entry in the optimized-image metadata).
- The map lives in `src/utility/filters.ts` next to `HOST_LOGO_MAP` so a new logo is added in one place. A host not in the map gets `square`.

### D4. Do not touch logo files or contrast (decision)

#318 covers logo contrast (white on brown) and a text-free Currie mark. #317 only fixes size. If #318 ships a text-free Currie logo, its `icon` entry can become `square`.

### D5. Guard test for the whole bug class (decision)

`src/components/progressiveImageClasses.test.ts` statically checks that every class passed to `<ProgressiveImage>` is styled only through `:global()`. This covers spec requirement 4 without a browser test. Classes built from a template literal (the `event-calendar-logo--${fit}` modifiers) are checked by their static prefix.

### D6. Share the logo fit with event cards (decision)

Follow-up from the reporter: event-card host logos should also be the square ones. The event card uses `.event-host-logo` (a `5rem` box with `object-fit: contain`), which showed the Currie wordmark wide and small.

- Chosen: reuse the same fit map. `getCalendarLogoFit` became `getHostLogoFit`, and `Event.astro` adds `event-host-logo--icon` (`object-fit: cover; object-position: left center`) for Currie and Devil's Coulee. Square logos are unchanged.
- Royal Alberta Museum (`wide`) keeps `contain` in the card box. Its only mark is the wide RAM lettermark, and cropping it to a square would show a single letter. This is an assumption about "square ones"; if the reporter wants a different RAM treatment it needs a new logo file (#318 territory).
- Rejected: a second, event-card-only fit map (the two would drift).

### D7. Stop CI meta.json indent oscillation (decision)

CI was stacking a second `chore: sync formatting and optimized images` commit after every squash. Prettier uses `tabWidth: 4`; `generate-optimized-images` wrote `JSON.stringify(..., null, 2)` with no trailing newline, and on the runner it often regenerates every derivative because checkout mtimes make sources look fresh.

- Chosen: write meta and the generated manifest with 4-space indent and a trailing newline, and add `public/_opt/**/meta.json` to `.prettierignore`.
- Rejected: keep re-squashing the bot commit (it returns on the next push).

### D8. Content-based CI change detection (decision)

After aligning meta.json indent, CI regenerated identical files and `git diff-index` still reported changes from mtime alone, so the commit step ran and failed with "nothing to commit".

- Chosen: stage with `git add -A`, then use `git diff --cached --quiet` for `CHANGES_EXIST`.
- Rejected: `|| true` on commit (hides real failures).

## Assumptions

### A1. Mobile layout is unchanged (assumption)

At 375px the day cells are about 50px wide and event chips are cramped. That layout predates this issue and is outside it. The wide mark is capped at the chip's width so it cannot overflow.

### A2. `.commitlintrc.test.ts` failure is pre-existing (assumption)

`npx vitest run` shows one failure in `.commitlintrc.test.ts` (`ts-node`: `state.conditions.includes is not a function`). It fails the same way without this change and is unrelated.
