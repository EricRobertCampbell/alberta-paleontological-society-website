# Comment triage: 283 calendar buttons

Source: `/code-review` during `/runthrough-feature` (2026-12-07).

## Findings reviewed

### 1. ICS VEVENT missing required `DTSTAMP`

- **Severity:** S3 (Medium) — some calendar apps reject or warn on incomplete VEVENT.
- **Likelihood:** L2 — depends on importer strictness.
- **Effort:** E1
- **Disposition:** **address**
- **Notes:** Fixed in the follow-up commit by adding `DTSTAMP` from the render instant.

### 2. Google TEMPLATE / `data:` ICS URL length for very long bodies

- **Severity:** S3 — export may fail in some browsers for unusually long markdown.
- **Likelihood:** L3 — APS event bodies are typically short; assumed acceptable in `decisions.md`.
- **Effort:** E2 (Blob download / API route)
- **Disposition:** **defer**
- **Notes:** Requirements ask for full body. Revisit if a real event fails in production.

### 3. `detailsLink` is an unvalidated string (also used on-page)

- **Severity:** S4 for this change’s export text path (plain text in DESCRIPTION / Google details, not a new navigable control). On-page `href={detailsLink}` is pre-existing.
- **Likelihood:** L3 for malicious content authored in the private content collection.
- **Effort:** E2 to add http(s)-only validation across card + export.
- **Disposition:** **ignore** for this PR (pre-existing surface; not introduced as a new clickable calendar control).

### 4. Headed browser import of `.ics` / Google save not GUI-tested

- **Severity:** S4 (verification gap, not a code defect)
- **Likelihood:** n/a
- **Effort:** E1 manual
- **Disposition:** **defer** (recorded in `verification.md`)

## Optional suggestions

### 5. Extract shared `renderEventListing` mapper

- **Disposition:** **ignore** — optional in the plan; duplicated three-line mapper is clear enough.

## Summary

| Disposition | Ids  |
| ----------- | ---- |
| address     | 1    |
| band-aid    | —    |
| defer       | 2, 4 |
| ignore      | 3, 5 |
