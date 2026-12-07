# Comment triage — code review after implementation

Source: consolidated `/code-review` findings on the slideshow diff.

| ID  | Summary                             | Severity | Likelihood | Effort | Disposition          |
| --- | ----------------------------------- | -------- | ---------- | ------ | -------------------- |
| 1   | slide-up/down viewport broken       | S2       | L2         | E2     | **address**          |
| 2   | tablist ARIA without tabs pattern   | S2       | L1         | E1     | **address**          |
| 3   | play/pause when autoplay impossible | S3       | L2         | E1     | **address**          |
| 4   | inactive slides in a11y tree        | S3       | L2         | E1     | **address**          |
| 5   | optional year silently dropped      | S3       | L2         | E1     | **address**          |
| 6   | unconstrained image `src`           | S3       | L3         | E1     | **address**          |
| 7   | reverse-track math untested         | S3       | L2         | E1     | **address**          |
| 8   | EndMode typing smoke test           | S4       | L3         | E1     | **ignore**           |
| 9   | script helper function order        | S4       | L3         | E1     | **address**          |
| 10  | aria-current on active dot          | S4       | L2         | E1     | **address** (with 2) |
| 11  | live region for slide changes       | S4       | L2         | E2     | **defer**            |
| 12  | multi-slide visual smoke            | S4       | L2         | E2     | **defer**            |

## Notes

- Field-trip page uses `fade` only today, so finding 1 is not live-path L1, but acceptance criteria still require working vertical transitions.
- Finding 8 is noise; remove only if touching the test file for 7.
