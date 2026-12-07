# Plan Review

## Blocking Issues

None.

## Important Issues

1. **Content volume vs checklist.** Backfill can touch many event/talk files. The plan correctly scopes to high-confidence matches and skip-ambiguous; implementers must keep a short verification list of matched vs skipped videos so review can audit without re-scraping YouTube.
2. **October 2025 empty Talk body.** Free-text search will miss abstract/bio until moved onto the Talk. Plan already notes this; treat body backfill for converted talks as required for searchable recordings, not optional polish.
3. **Click-to-load a11y.** The card must expose a real button (or link-button) that injects the iframe and moves focus appropriately; do not use a non-focusable div click handler only.

## Generalization Opportunities

### Recommended

None beyond reusing existing date/YouTube/nav helpers already named in the plan.

### Not Recommended

- A new recordings API or CMS for ~dozens of talks.
- Changing `reference('talk')` vs collection `talks` naming as part of this feature.

## Test Gaps

- Plan’s utility tests are sufficient for behaviour. No Astro page harness exists in-repo; manual verification of the page is acceptable and already listed.
- Consider one small pure helper test if iframe accessible-name formatting is extracted; otherwise Talk.astro change stays untested like other components.

## Over-engineering Risks

Low. Click-to-load card + SSR filters match requirements without new infrastructure.

## Verdict

**Approve.** Proceed under `/runthrough-feature`.

Reviewed 2026-12-07 (America/Edmonton).
