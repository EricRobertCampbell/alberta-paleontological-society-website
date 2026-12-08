# Decisions — 25 optimize pictures

## Decision: Drop unused `scripts/optimized-images.config.ts`

- **Choice:** Classification lives in `classifyImageKind` / path helpers; no separate config file shipped.
- **Why:** The config file was unused after implementation and would drift from the real rules.

## Decision: Derivatives under `public/_opt/`, committed to git

- **Choice:** Write `blur.webp`, `display.webp`, `display.jpg`, and `meta.json` under `public/_opt/<mirrored-source-path>/`. Commit the tree. Run generation at the start of `npm run build` and `npm run dev` (skip-if-fresh). On PRs, CI regenerates and commits back to the head branch when outputs change (same push-back pattern as Prettier).
- **Alternatives:** Gitignore `_opt` and regenerate every Netlify deploy; Netlify-only build cache of `_opt`; sidecars next to originals.
- **Why:** Stakeholders preferred storing derivatives in the repo so pushes skip unchanged images. CI commit-back keeps PR branches from merging with stale `_opt` after new sources land. Skip-if-fresh still keeps local/Netlify builds cheap when the tree is already current.

## Decision: Reusable `ProgressiveImage` + shared HTML builder

- **Choice:** One Astro component for SSR/Astro pages; one escaped-HTML builder for client-rendered Fossil Friday (and rehype output if needed).
- **Alternatives:** Per-page ad hoc markup; client-only enhancer that swaps `src` after load.
- **Why:** Stakeholders asked for a component/plan applicable to all images. First paint must show the blur stand-in in HTML; a post-load-only enhancer would still start downloading the large file.

## Decision: Keep public source paths as author-facing URLs

- **Choice:** Content and components keep referencing `/events/…`, `/fossilfriday/…`, etc. The resolver maps those to `_opt` URLs.
- **Alternatives:** Change every content file to point at `_opt` display URLs.
- **Why:** No schema/content churn; `/add-event` stays “put file in public/, set site path”; build supplies derivatives.

## Decision: Keep heading strip crop script; optimize strips via the new pipeline

- **Choice:** Leave `generate-heading-backgrounds` for cover-crop geometry. Treat `public/headingBackgrounds/*` as sources for blur/display in the new generator. Update `HeadingWithBackground` for progressive loading while preserving mobile non-download.
- **Alternatives:** Fold crop math into the new generator; leave headings as a permanent exception.
- **Why:** Requirements forbid permanent exceptions. Crop config is heading-specific and already correct.

## Decision: Unified markdown processor + rehype for content HTML `<img>`

- **Choice:** Set `markdown.processor` to `unified({ rehypePlugins: [rehypeProgressiveImages] })` from `@astrojs/markdown-remark`. Transform body `<img>` tags at content render time into progressive markup.
- **Alternatives:** Sätteri `hastPlugins` (would require rewriting the plugin); manually edit ~69 content files; client-only upgrade.
- **Why:** Astro 7’s default Sätteri processor ignores Unified `rehypePlugins`. Bodies use raw HTML images, not Markdown image syntax. Unified keeps the existing rehype plugin and preserves first-paint behaviour without rewriting every markdown file.

## Decision: Home hero source

- **Choice:** Generate display/blur from `/assets/warner_1.jpg` (full source). Stop using `warner_1_low.jpg` as the first-paint `src`.
- **Alternatives:** Keep `_low` as the generator input.
- **Why:** Requirements ask for a true tiny stand-in; `_low` is still ~1 MB.

## Decision: Fossil-sorting tiles use full `src` through ProgressiveImage

- **Choice:** Gallery tiles progressive-load derivatives of the full `src` (CSS sizes the slot). Keep modal/detail behaviour. Existing `-thumbnail` files may remain unused by the new path.
- **Alternatives:** Keep generating/using `-thumbnail` as the progressive source for tiles.
- **Why:** One pipeline; avoids dual systems. Thumbnails can be removed in a later cleanup (not required here).

## Assumption: Netlify installs `sharp` for builds

- **Assumption:** With `NODE_VERSION` 22 and `sharp` in devDependencies, Netlify’s dependency install provides native binaries for the generate step.
- **If wrong:** Move `sharp` to `dependencies` or add an explicit Netlify build command that installs build tools — record and fix during implementation verification.

## Assumption: ≤0.5 bpp + 200 KB WebP is achievable for posters at ≤1600 px

- **Assumption:** Field-trip PNG posters re-encoded to WebP at ≤1600 px meet 200 KB and 0.5 bpp with acceptable quality.
- **If wrong:** Lower quality stepwise in the generator until bounds pass; for pathological graphics, allow a documented exception list only if quality is unusable — prefer failing the build and adjusting quality first (runthrough: do not invent permanent exceptions without recording).

## Decision: Generator sources are jpg/jpeg/png/gif only

- **Choice:** Do not treat existing `.webp` files under `public/` as sources (heading background WebP siblings are outputs of the strip script).
- **Alternatives:** Process every raster including webp.
- **Why:** Avoids double-processing heading strips and duplicate failures; display WebP is always produced from a raster source.

## Decision: Further downscale photos when the 200 KB WebP budget cannot be met

- **Choice:** After quality reduction to ~35, reduce the long edge by 15% steps (floor 640 px) until the WebP/JPEG budgets pass.
- **Why:** Some noisy photos cannot hit ≤200 KB at 1600 px without unacceptable quality loops failing the build; smaller display size still beats multi-MB originals and keeps bounds checkable.

## Decision: Always attempt display encode before downscale gate

- **Choice:** Run quality-ladder encoding at the current dimensions first; only then consult `canRetryDisplayWithSmallerLongEdge` (photos with long edge ≥ 640).
- **Alternatives:** Gate the whole encode loop on `longEdge >= 640` (buggy — skips every already-small source and fails cold Netlify builds).
- **Why:** Cold deploy regenerated ~45 sub-640 sources and exited non-zero without ever trying WebP/JPEG encode. Those assets meet budget at normal quality once encoded.

## Decision: No runtime `fs` under `public/` for ProgressiveImage

- **Choice:** Always emit progressive markup; read width/height from `src/generated/optimizedImageMeta.json` written by the generator. Set Netlify build command to `npm run build`. Move `sharp` and `tsx` to `dependencies`. Exclude `public/**` from the SSR function via the Netlify adapter.
- **Alternatives:** Keep `existsSync`/`readFileSync` with a graceful original-`src` fallback; leave UI build command as `astro build`.
- **Why:** Netlify deploy failed with `request body too large` uploading `ssr` because FS probes under `public/` traced ~970 MB into the function zip. UI `astro build` also skipped derivative generation. Production installs omit devDependencies, so generate tooling must be in `dependencies`.

## Decision: Logos may keep intrinsic long edge above 1600 px

- **Choice:** Photo/poster sources clamp to 1600 px; logo and QR kinds use `withoutEnlargement` but do not force-downscale solely for the 1600 px photo rule (they still get blur + dual-format and a softer byte ceiling).
- **Why:** Requirements allow logo/QR exceptions for recognition and scannability; downscaling large social logos is still desirable when quality allows — generator may still resize logos that exceed practical sizes later if needed.

## Decision: Do not progressively enhance logos/QR in UI chrome

- **Choice:** `ProgressiveImage` renders logo/QR kinds as plain `<img src={original}>`. Header/social links use plain images. Heading strips keep `/headingBackgrounds/{id}.{webp,jpg}` from the crop script (not `_opt` progressive).
- **Alternatives:** Progressive wrappers for every raster; progressive heading strips with blur CSS backgrounds.
- **Why:** Blur+scale LQIP created visible halos; social/logo wrappers ignored existing `img.logo` / `.socials-logo` CSS and used multi-thousand-px intrinsic sizes, blowing up icons. Heading strip geometry is already handled by `generate-heading-backgrounds`.

## Decision: ProgressiveImage layout uses meta aspect-ratio, not blur intrinsic size

- **Choice:** When meta width/height exist, mark the wrapper `progressive-image--sized`, set `aspect-ratio` and `--pi-w`/`--pi-h`, and absolutely position the blur so the ~32px LQIP file cannot collapse layout. Slideshows size with `width: min(100%, 48rem, calc(maxHeight * --pi-w / --pi-h))`.
- **Alternatives:** Rely on HTML width/height attributes or `width: auto` on the blur img; use only CSS `max-height` with a fixed width.
- **Why:** Author CSS overrides presentational width attributes; `width: auto` then uses the blur file’s natural 32px size. Fixed width + `max-height` letterboxes non-matching aspects. Explicit aspect-ratio vars keep both constraints without bars.

## Decision: PicturesSlideshow uses ProgressiveImage after main merge

- **Choice:** Replace slideshow `<img>` tags with `ProgressiveImage` (static fallback and enhanced player). Keep fossil-sorting Reveal slideshow as already wired.
- **Why:** Main replaced the old field-trip grid with `PicturesSlideshow`; issue #25 still requires progressive derivatives on that surface.
