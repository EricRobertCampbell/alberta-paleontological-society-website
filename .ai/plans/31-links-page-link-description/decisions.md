# Decisions — 31 links page link/description

## Decision: YAML content collection for links

**Choice:** Add a `links` collection of YAML files under `src/content/links/`, one file per entry, with frontmatter fields `title`, `url`, optional `description`, `section`, and `order`.

**Alternatives:** Markdown files with empty bodies; a single JSON/YAML array file; keep hardcoded Astro with local constants.

**Why:** Bulletins already use per-file YAML for data-only entries. Editors can add or edit one link without touching page markup. Per-file entries keep diffs small and match existing Content Layer loaders.

## Decision: Section enum matches today’s seven headings

**Choice:** `section` is a zod enum of the seven current section title strings (exact wording).

**Why:** Preserves the public page structure. Avoids inventing section ids that editors would have to learn.

## Decision: Short link labels use the proper name

**Choice:** When splitting a mixed anchor, the link `title` is the organization or resource’s proper name (for example “Talking Rock Tours”); the remainder becomes `description`.

**Alternatives:** Allow arbitrary short titles; keep long titles.

**Why:** Resolves the Medium open question with the smallest clear rule. Editors may still set a different `title` later in YAML.

## Decision: Keep duplicate listings

**Choice:** Leave SPNHC (and any other duplicate destination) listed in each section where it appears today.

**Alternatives:** Deduplicate to one section.

**Why:** Requirements edge case already says keep treatment in each place they remain; Low open question — prefer reversible non-change.

## Decision: Light disclaimer on the Links page

**Choice:** Load disclaimers with `getCollection('disclaimers')` and select `data.id === 'external'` (the Links to Other Websites entry), then `render` title and body near the list (after the intro, before the sections). Do not reuse `Disclaimer.astro`’s privacy-policy chrome (`LinkToTop`, section `hr` chain).

**Why:** Requirements ask to show the existing disclaimer, not to mirror the privacy policy layout. `getEntry('disclaimers', 'linksToOtherWebsites')` warned “not found” under the current Content Layer id mapping; filtering by frontmatter `id: external` matches the privacy-policy data and works at build time.

## Decision: Shared helper groups and sorts links

**Choice:** Put `groupLinksBySection` (or equivalent) in `src/utility/` with an adjacent Vitest file. The Links page imports it after `getCollection('links')`.

**Why:** Behaviour change (ordering and section grouping) needs a failing-test-first surface; keeps Astro page thin.

## Decision: URL review during migration

**Choice:** For each current `href`, prefer a clear HTTPS canonical URL when known or reachable; remove or replace silently broken links when no replacement is clear. Record removals in verification notes.

**Why:** Requirements require review of broken, redirected, and `http://` destinations; not an ongoing monitor.

## Assumption: Descriptions stay plain text

**Choice / assumption:** `description` is a string rendered as text, not markdown/HTML.

**Why:** Current mixed labels are plain prose; avoids XSS and matches “optional description” without a markdown body.
