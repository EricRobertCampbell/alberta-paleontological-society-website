# Comment triage

Input: consolidated `/code-review` findings for the #317 diff (general, frontend, accessibility, and testing passes).

## Summary

- Address: 1, 2
- Band-aid: none
- Defer: 3
- Ignore: 4

## Items

### 1. Guard test skips the modifier classes

- **Source:** testing review
- **Severity:** S3 — Medium
- **Likelihood:** L3 — Unlikely
- **Effort:** E1 — Small
- **Disposition:** address
- **Rationale:** The `event-calendar-logo--${fit}` classes come from a template literal, so the guard test ignored them. A later edit that scoped one of them would reintroduce the bug for that fit without failing a test. Fixed by checking template-literal classes by their static prefix. A mutation check (scoping `--icon`) now fails the test.

### 2. Guard test titles contain absolute paths

- **Source:** general review
- **Severity:** S4 — Low
- **Likelihood:** L1 — Probable
- **Effort:** E1 — Small
- **Disposition:** address
- **Rationale:** Rule 8: the file was already being edited for item 1. Titles now show the path relative to `src/components`.

### 3. 314 whitespace-only `public/_opt/**/meta.json` changes in the PR diff

- **Source:** general review (diff scope)
- **Severity:** S4 — Low
- **Likelihood:** L1 — Probable
- **Effort:** E2 — Moderate
- **Disposition:** defer
- **Rationale:** They come from the repository's auto-format workflow (commit `4523c95`, authored by `github-actions[bot]`), not from this change. Reverting them would be undone by the next bot run. The fix is in the workflow or the formatter ignore list.
- **Suggested follow-up:** Exclude `public/_opt/**/meta.json` from the formatting step, or have the generator write the formatted output.

### 4. No automated visual or browser test for the rendered logo size

- **Source:** testing review
- **Severity:** S4 — Low
- **Likelihood:** L3 — Unlikely
- **Effort:** E3 — Large
- **Disposition:** ignore
- **Rationale:** The repository has no browser-test harness. The static guard test covers the actual root cause (scoped style vs. child-rendered element), and the size was verified in a browser at 1280px and 375px.
