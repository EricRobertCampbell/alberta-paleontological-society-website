# Plan Review

## Blocking Issues

None.

## Important Issues

1. **Description presentation is underspecified.** The plan says description is “beside/below” the link but does not pick a single markup pattern. Without that, implementation may drift from `opensourcepublications.astro`’s mixed styles. Prefer one pattern: each `<li>` contains the `<a>{title}</a>` and, when present, a following text node or `<span>` with the description (for example after an em dash or as a second line), never inside the anchor.

2. **URL review needs an explicit verification artifact.** Requirements require reviewing broken/redirected/`http://` URLs. The checklist verifies build/test/browser but does not require recording which URLs changed or were removed. Add a short list to `verification.md` during implementation so the review is auditable.

3. **README update is correct but easy to miss.** Confirm the Content Collections bullet list gains `links` in the same change as the schema.

## Generalization Opportunities

### Recommended

None. A dedicated `groupLinksBySection` helper next to its test is enough; there is no existing generic “group content by enum section” utility to extend.

### Not Recommended

- A reusable “external resource list” CMS or shared Links component used site-wide — only one consumer exists.
- Markdown bodies for descriptions — overkill versus optional plain-text `description`.

## Questions

None remaining for implementation. Open questions are decided in `decisions.md`.

## Suggested Changes

1. In `plan.md` UI changes, state the list-item markup: link title in `<a>`, optional description as sibling text in the same `<li>`.
2. In `checklist.md` Verification, add: record URL review outcomes in `verification.md` (updated, removed, left as-is HTTPS).

## Missing Tests

- Helper coverage as planned is adequate (Medium if skipped — grouping regressions would show wrong section order).
- No page-level Vitest expected for Astro markup; build-time schema validation covers bad entries.

## Positive Findings

- YAML collection matches bulletins; schema fields match the requirements.
- Correct disclaimer entry (`linksToOtherWebsites`) and sensible choice to avoid privacy-policy chrome.
- TDD order is correct; scope matches accepted/rejected suggestions.
- Decisions resolve the remaining open questions without inventing product requirements.

## Recommendation

revise the plan
