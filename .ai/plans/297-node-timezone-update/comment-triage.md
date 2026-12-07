# Comment triage — 297 Node timezone update

Code-review findings after implementation (general + content + testing). Frontend, accessibility, API, and security reviews skipped (no UI/API/security surface).

## Findings

### 1. README still describes the removed band-aid

- **Severity (review):** High (docs contradict behaviour)
- **S2 / L1 / E1**
- **Disposition:** address
- **Notes:** `README.md` Date Handling still says stale host zone data is corrected in code. Update to Node/tzdata pin story. Fixed in follow-up commit.

### 2. Netlify functions inheritance not verified in CI

- **Severity (review):** Medium (residual deploy risk)
- **S3 / L2 / E3** (proper fix would need deploy smoke automation)
- **Disposition:** defer
- **Notes:** Architecture note and PR already call out UI `AWS_LAMBDA_JS_RUNTIME` fallback and preview check. Vitest cannot assert Netlify function runtime.

### 3. Architecture README still lists event dates as a “suggested” topic

- **Severity (review):** Low
- **S4 / L3 / E1**
- **Disposition:** ignore
- **Notes:** Topic file exists; index “Suggested topics” is advisory, not contradictory.

## Summary

| Disposition | Items |
| ----------- | ----- |
| address     | 1     |
| band-aid    | —     |
| defer       | 2     |
| ignore      | 3     |
