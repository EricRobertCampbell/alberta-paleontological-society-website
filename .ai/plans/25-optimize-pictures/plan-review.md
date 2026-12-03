# Plan Review

## Blocking Issues

None. Requirements are complete; the approach covers generation, progressive UI, build failure, and all surfaces with an explicit delivery order.

## Important Issues

1. **Astro content rehype wiring is underspecified.** The repo has no rehype plugins today (`astro.config.mjs` is minimal; `src/content.config.ts` has no markdown options). The plan should state where the plugin is registered (Astro `markdown.rehypePlugins` and/or per-collection) and that the transform must only rewrite site-path raster `<img>` tags, leaving other HTML alone.
2. **Generator testability.** Putting all logic in a `scripts/` entrypoint makes adjacent Vitest awkward. Extract pure helpers (path map, bounds checks, skip classification) into `src/utility/optimizedImage.ts` (or a sibling module imported by the script) so failing tests sit next to production code.
3. **Dev cold start.** First `npm run dev` without `_opt` must generate before pages render; if generate is only prepended as a shell `&&`, a failed generate should abort dev rather than serve broken ProgressiveImage. State that explicitly in the checklist/verification.

## Generalization Opportunities

### Recommended

- Extract path/bounds/HTML helpers into `src/utility/` shared by the script, Astro component, rehype plugin, and Fossil Friday client builder (already implied; make it mandatory in the checklist).

### Not Recommended

- Adopting `astro:assets` / content-collection image objects for this pass. That would force schema and authoring changes beyond the requirements and fight the existing `public/` path convention.
- A CMS or image CDN.

## Questions

None blocking. Netlify + sharp remains an assumption to verify during `npm run build`.

## Suggested Changes

1. Register progressive `<img>` rewrite via Astro `markdown.rehypePlugins` in `astro.config.mjs`, with a focused plugin module under `src/utility/` or `src/markdown/`.
2. Require pure helpers in `src/utility/optimizedImage.ts` tested first; script becomes a thin CLI.
3. Checklist: abort `dev`/`build` if generate exits non-zero; smoke that ProgressiveImage does not point `src` at multi-MB originals for first paint.

## Missing Tests

- Path normalize + resolve (including relative store paths)
- Bounds: long edge, bpp, WebP/JPEG byte caps, blur byte cap
- Path traversal rejection
- Logo/QR classification exceptions
- Output path mirroring into `public/_opt/`
- Progressive HTML builder escapes attributes (Medium — XSS regression surface for Fossil Friday)

## Positive Findings

- Matches heading-backgrounds sharp + dual-format precedent without inventing a new asset platform.
- Keeps author-facing public paths; avoids rewriting hundreds of content `src` values.
- Delivery order matches requirements; reusable component satisfies stakeholder guidance.
- Security (path roots, escaping) called out.
- Hard size bounds from requirements are checkable in the generator.

## Recommendation

approve

(with the suggested clarifications applied in the plan/checklist before implementation; none require re-running `/plan-feature`)
