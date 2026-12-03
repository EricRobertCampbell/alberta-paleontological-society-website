# Findings — 25 optimize pictures

Requirements: `.ai/requirements/25-optimize-pictures.md`.
Issue: [#25](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/25).

## Relevant files

### Generation (existing)

- `scripts/generate-heading-backgrounds.ts` — originals in `originals/headingBackgrounds/` → `public/headingBackgrounds/{id}.{webp,jpg}`; sharp; skip-if-exists; `--force`
- `scripts/heading-backgrounds.config.ts` — crop positions
- `scripts/generate-thumbnails.ts` — in-place `-thumbnail` under `public/fossil-sorting-images/` (220×180 cover); no WebP/LQIP
- `package.json` — `generate-thumbnails`, `generate-heading-backgrounds`; `build` is plain `astro build`
- `netlify.toml` — TZ, NODE_VERSION, Cache-Control for `/headingBackgrounds/*` only; no custom image prebuild
- `originals/headingBackgrounds/README.md` — only non-public originals pipeline today

### UI entry points

- `src/components/Event.astro` — event hero `image.src`; host logos via `getHostLogoLocation`
- `src/components/FossilFriday.astro` — client fetch `/api/fossil-friday`; string-built `<img src>`
- `src/components/HeadingWithBackground.astro` — only `<picture>` usage; WebP/JPEG strips; mobile skips download
- `src/components/Header.astro`, `SocialsLinks.astro` — fixed logo/social paths
- `src/components/EventCalendar/EventCalendarDayCell.astro` — host logos
- `src/components/Announcement.astro` — no `<img>`; body via `<Content />`
- `src/pages/index.astro` — `/assets/warner_1_low.jpg` hero
- `src/pages/resources/fossilfriday/[date].astro` — SSR fossil Friday images
- `src/pages/events/fossilsorting/{index,images,slideshow}.astro` — thumbnail vs full `src`
- `src/pages/events/fieldtrippictures.astro` — Small/Big pairs
- `src/pages/store.astro`, members/resources/symposium/trivia pages — hardcoded images
- `src/pages/interstitial/*.astro` — ~325 of ~360 non-content `<img>` tags

### Content / schema

- `src/content.config.ts` — event `image.{src,alt,attribution?}`; fossilFriday `images[]`; fossilSorting `src` + `thumbnailSrc`; announcements have no image field (HTML in body)
- Event/announcement/talk markdown: ~69 HTML `<img>` embeds (not Markdown `![]()`); 0 Markdown image syntax in content
- No `astro:assets` / `<Image>` usage

### Utilities / API

- `src/utility/filters.ts` — `HOST_LOGO_MAP` → `/logos/…`
- `src/pages/api/fossil-friday.ts` — returns image `src` paths as stored
- `src/pages/api/fossil-sorting-images.ts` — exposes `thumbnailSrc` / `src`

### Tests

- Vitest adjacent under `src/utility/*.test.ts` and `src/utility/__tests__/`
- No `scripts/**/*.test.ts`
- CI test job commented out in `.github/workflows/testAndLint.yml` (lint-only)

### Docs / skills

- `readme/architecture/` and ADRs: no image-asset architecture (placeholders / release-please only)
- Root `README.md` documents `public/` tree
- `.agents/skills/add-event/SKILL.md` — image paths under `public/`; no LQIP/derivative guidance yet

## Existing patterns to reuse

1. **Heading backgrounds:** separate originals → dual WebP/JPEG via sharp; `<picture>` with type sources; long cache headers.
2. **Fossil-sorting thumbnails:** automated sharp resize with skip-if-exists; sibling naming — but not progressive and not dual-format.
3. **Utility + adjacent Vitest** for behaviour (see registration-deadline plan).

## Architectural implications

- Almost all rasters live **in `public/` already** (except heading originals). A site-wide pipeline must treat public paths as sources or migrate everything to `originals/` (large move). Prefer deriving from public paths into a generated tree.
- First paint must show the blur stand-in in **HTML**, not only via a client upgrade after load — otherwise large `src` still starts downloading.
- Content body images need a **render-time transform** (rehype or equivalent) because they are raw HTML in markdown, not Astro components.
- Fossil Friday home block builds HTML in a client script; needs a shared string/DOM helper that emits the same progressive markup.
- `astro build` must run generation and fail when derivatives are missing or out of bounds; Netlify uses `npm run build`.
- `sharp` is a **devDependency**; Netlify installs it for builds. Keep it available for the generate script.
- Interstitials dominate raw `<img>` count but requirements prioritize event heroes, Fossil Friday, field-trip posters, announcements, home hero first — still require a reusable approach that covers interstitials.

## Constraints and risks

- ~400 rasters / ~335 MB+ in `public/`; generating all at every cold build must stay acceptable (skip unchanged outputs).
- 200 KB WebP / 250 KB JPEG / 0.5 bpp / 1600 px long edge / 5 KB blur are hard acceptance bounds.
- Logos/QR: no upscaling; QR scannability; SVGs out of scope.
- Path traversal: generator and resolvers must only read/write under allowed roots (`public/`, `public/_opt/`).
- XSS: Fossil Friday already escapes attributes; progressive markup must keep escaping.
- Do not redesign gallery/lightbox behaviour beyond progressive loading.
- Existing `-small`, `_low`, `-thumbnail`, heading strips must be folded into or replaced by the progressive approach (not left as permanent exceptions).

## Potential problems

1. **Markdown HTML `<img>`** — rehype on content collections is not configured yet; must add carefully without breaking other HTML in bodies.
2. **Relative src** on store page (`guidetofossilssmall.jpg`) — resolver must normalize to site paths.
3. **GIF logos** (`aps-logo.gif`) — sharp can handle; may skip animated GIF optimization or convert carefully.
4. **Build time / Netlify** — first generate of all images may be slow; need skip-if-fresh and clear logging.
5. **Git size** — if derivatives are committed, PRs explode; prefer generate-at-build + gitignore `_opt` (decision).
6. **Dev experience** — `astro dev` must see derivatives; prepend generate or document one-time generate.
7. **Heading strip aspect** — already 2000×200; still produce ≤5 KB blur; display may already meet size bounds after re-encode.
