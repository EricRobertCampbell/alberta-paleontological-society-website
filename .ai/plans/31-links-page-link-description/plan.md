Status: Done

Approved 2026-12-03 by `/runthrough-feature` after plan review (revise suggestions applied; no blocking issues). Implementing 2026-12-03. Done 2026-12-03.

# Plan

## Objective

Restructure `/resources/links` so each entry has a link label separate from an optional description, backed by a YAML content collection editors can update without editing page markup; show the existing links disclaimer; review and fix broken/redirected/`http://` URLs during migration.

Requirements: `.ai/requirements/31-links-page-link-description.md`.

## Scope

- New `links` content collection (YAML) and schema in `src/content.config.ts`
- Migrate all current Links page entries into that collection, splitting mixed labels
- Utility to group/sort by section + order, with Vitest
- Rewrite `links.astro` to render from the collection (label in `<a>`, description outside)
- Show `linksToOtherWebsites` disclaimer on the page
- URL review during migration
- Document the new collection in `README.md`

## Out of scope

- New description prose for short-name-only entries
- Deduplicating SPNHC or other duplicate destinations
- Redesigning Resources or other resource pages
- Rewriting disclaimer text
- ADR (no new architectural invariant beyond a normal collection)
- Ongoing link monitoring

## Architectural approach

Model links like bulletins: data-only YAML entries in `src/content/links/`, validated by zod. Each entry has `title`, `url`, optional `description`, `section` (enum of the seven existing headings), and `order` (number within the section).

A small utility groups entries by section in display order and sorts by `order` within each section. The Links page loads the collection, groups it, and renders the same sectioned list UX with:

- Short title as the only clickable text
- Optional description as adjacent text (not inside the anchor)
- `target="_blank"` and `rel="noopener"` on external URLs

Disclaimer: `getEntry('disclaimers', 'linksToOtherWebsites')` + `render`, shown as a titled note near the list without the privacy-policy `Disclaimer.astro` chrome.

Migration: copy every current list item into YAML; split mixed anchors into proper-name title + remainder description; leave short-name-only entries with empty/omitted description; update URLs per review.

## Affected areas

- Content schema and new `src/content/links/` files
- `src/utility/` grouping helper + test
- `src/pages/resources/links.astro`
- Root `README.md` content-collections list

## Affected files and modules

- `src/content.config.ts`
- `src/content/links/*.yml` (new)
- `src/utility/groupLinksBySection.ts` (new; name may match final export)
- `src/utility/groupLinksBySection.test.ts` (new)
- `src/pages/resources/links.astro`
- `README.md`

## Content / schema changes

```ts
section: z.enum([ /* seven current headings */ ])
title: z.string()
url: z.string().url()
description: z.string().optional()
order: z.number()
```

Export `LinksFrontmatter`. Register `links` on `collections`.

## API changes

None.

## UI changes

- Same page title, hero, intro, and section headings
- Each `<li>`: `<a href={url} target="_blank" rel="noopener">{title}</a>` only for the clickable label; when `description` is set, render it as sibling text in the same `<li>` (after an em dash), never inside the anchor
- Disclaimer block with the existing “Links to Other Websites” title and body near the list
- Keep section bottom borders

## Utility changes

- Pure function: take link entries → ordered list of `{ section, links: Entry[] }` using a fixed section order matching the enum
- Adjacent Vitest for grouping, sorting, empty sections omitted, optional description passthrough

## Testing strategy

1. Write failing tests for `groupLinksBySection` (order of sections, sort by `order`, skip empty sections).
2. Implement the helper until green.
3. Add schema + content + page; `npm run test` and `npm run build` validate content.
4. Manually/browser-check `/resources/links` for split labels, disclaimer, and a sample of updated URLs.

## Migration and backwards compatibility

- Replace hardcoded markup with collection-driven page; URL `/resources/links` unchanged
- Preserve destinations unless URL review updates or removes them
- No API consumers of this page

## Security considerations

- Render `description` and disclaimer body as normal Astro content/text, not `set:html` from link YAML
- Keep `rel="noopener"` on `target="_blank"`
- `z.string().url()` rejects non-URL strings at build time

## Deployment considerations

- Static prerendered page (`prerender = true`); no timezone impact
- Content Layer validates on Netlify build

## Relevant ADRs and architecture docs

- None constrain this work. Update root `README.md` collections list only.

## Open questions

Resolved in `decisions.md`: proper-name short titles; keep duplicates; YAML collection; light disclaimer.

## Assumptions

- See `decisions.md` and requirements Assumptions.
- URL review uses reachable HTTPS replacements when clear; removals are acceptable when no replacement exists.
