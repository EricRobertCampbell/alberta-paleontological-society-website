# Decisions

## 2026-12-03 — Skip plan-feature and review-plan

- **Kind:** decision
- **Choice:** Treat #118 as trivial tooling maintenance and skip `/plan-feature` and `/review-plan` during `/runthrough-feature`.
- **Alternatives:** Write a full plan directory with findings/plan/checklist and review it before coding.
- **Why:** The settled requirements are a small, local change (commitlint allow-list, docs, adjacent tests) with no content schema, API, or architecture redesign. `/plan-feature` itself skips work of this size.

## 2026-12-03 — Explicit patch configuration without a bump field

- **Kind:** decision
- **Choice:** Keep `content` in `release-please-config.json` `changelog-sections`, document in ADR 0001 that this listing (not `feat`) is the patch setting, and lock it with `.commitlintrc.test.ts`.
- **Alternatives:** Invent a non-schema `bump` property; leave the config unchanged and only fix commitlint.
- **Why:** release-please’s config schema has no bump field for custom changelog types. The human accepted existing release-please behaviour and asked that the patch level be made explicit so it cannot regress; ADR + test satisfy that without invalid config keys.

## 2026-12-03 — Keep JSON `.commitlintrc` with a full type-enum

- **Kind:** decision
- **Choice:** Override `type-enum` in `.commitlintrc` with the conventional list plus `content`.
- **Alternatives:** Switch to `.commitlintrc.cjs` and spread `@commitlint/config-conventional`’s default types before appending `content`.
- **Why:** Smallest reversible change that matches the existing JSON config file. Drift risk if conventional adds types later is low; the adjacent Vitest suite guards the `content` requirement.
