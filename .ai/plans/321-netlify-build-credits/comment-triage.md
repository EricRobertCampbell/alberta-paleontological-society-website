# Comment triage — #321 code review

| ID  | Summary                                                                                                                     | Severity                                                                             | Likelihood                                      | Effort     | Recommendation                                                                                                       |
| --- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------- |
| 1   | Interpolating `$COMMIT_REF` / `$CACHED_COMMIT_REF` into a shell string for `git`                                            | S3 (Medium) — weak injection if env were hostile                                     | L3 — Netlify sets these to SHAs                 | E1         | **address** — use `execFileSync` with argv array + optional SHA-ish validation                                       |
| 2   | CLI `main()` detection via relative `pathToFileURL(argv[1])` can miss absolute vs relative path differences on some runners | S2 (High) if `main` never runs → process exits 0 and **skips all production builds** | L2 — worked locally; Netlify path style unknown | E1         | **address** — resolve paths before compare; fail closed is already env-missing → exit 1, but silent no-main is worse |
| 3   | No unit test that documents fail-open when git refs are invalid for CLI                                                     | S4                                                                                   | L3                                              | E1         | **defer** — decision helpers already tested; CLI smoke-checked manually                                              |
| 4   | Human must still disable Deploy Previews in Netlify UI                                                                      | S3 process                                                                           | L1                                              | E1 (human) | **defer** — checklist item; cannot automate without Netlify credentials                                              |

## Actions this pass

- Address 1 and 2 in code.
- Leave 3–4 deferred.
