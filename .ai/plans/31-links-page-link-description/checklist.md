# Checklist — 31 links page link/description

## Tests

- [x] Add failing Vitest coverage adjacent to `groupLinksBySection` for section order, within-section `order` sort, and omitting empty sections

## Content / utilities

- [x] Add `links` schema and collection to `src/content.config.ts`; export `LinksFrontmatter`
- [x] Implement `groupLinksBySection` until tests pass
- [x] Migrate every current Links page entry into `src/content/links/*.yml` with split title/description
- [x] Review and update broken, redirected, or `http://` URLs during migration
- [x] List `links` under Content Collections in `README.md`

## UI

- [x] Rewrite `src/pages/resources/links.astro` to render from the collection (link label separate from description)
- [x] Show `linksToOtherWebsites` disclaimer on or near the list without privacy-policy `Disclaimer.astro` chrome

## Verification

- [x] Run `npm run test`
- [x] Run `npm run build`
- [x] Spot-check `/resources/links` in the browser (sections, split labels, disclaimer, sample HTTPS links)
- [x] Record URL review outcomes in `verification.md` (updated, removed, left as-is HTTPS)

## Delivery

- [x] Commit on `cursor/iss-31-links-page-link-description-cecf` and update the pull request into `main`. Do not merge it.
