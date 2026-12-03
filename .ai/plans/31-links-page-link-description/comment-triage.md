# Comment triage — 31 links page link/description

Source: `/code-review` on branch `cursor/iss-31-links-page-link-description-cecf` (2026-12-03).

| ID  | Summary                                             | Severity | Likelihood | Effort | Disposition                                                                         |
| --- | --------------------------------------------------- | -------- | ---------- | ------ | ----------------------------------------------------------------------------------- |
| 1   | `url` schema allows non-http(s) schemes             | S3       | L3         | E1     | **address**                                                                         |
| 2   | Section `h3`s nest under disclaimer `h2`            | S3       | L1         | E1     | **address**                                                                         |
| 3   | Missing disclaimer fails open at build              | S3       | L2         | E1     | **address**                                                                         |
| 4   | Books section gone after Paleo Publications removed | S4       | L1         | E1     | **ignore** — intentional URL-review removal; empty sections correctly omitted       |
| 5   | Truncated UAlberta vertebrate filename              | S4       | L3         | E1     | **address** — cheap rename while touching content                                   |
| 6   | Grants and DRI org share one URL                    | S4       | L2         | E2     | **defer** — needs a real grants URL or a product call to drop/rename the grants row |

## Notes

- Rule 5 drives 1–3 (S3 + E1 → address). Finding 2 is also L1.
- Finding 4 matches documented verification; not a defect against the accepted URL-review scope.
- Finding 6 left deferred; DRI home is the best known replacement for the dead grants path.
