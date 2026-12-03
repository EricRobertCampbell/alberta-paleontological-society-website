Status: Implementing

Approved: 3 December 2026 via `/runthrough-feature` (plan-review recommendation: approve; non-blocking review treated as approval).

# Plan — #114 GH Actions Node deprecation

## Objective

Clear GitHub Actions Node action-runtime deprecation warnings on **Tests and Lint** and **Release**, install Node 22 for the lint job’s Prettier run, and keep existing prettier auto-commit and release-please behaviour.

## Scope

- Update `.github/workflows/testAndLint.yml` action pins and `node-version`
- Update `.github/workflows/release.yml` to a release-please action major that declares a supported Node runtime
- Update ADR `readme/adr/0001-release-please.md` so it matches the new action major
- Pin the prettier push action to a commit that already uses Node 24 (see decisions)

## Out of scope

- Enabling the commented `tests` job
- Netlify Node / timezone band-aid (#297)
- Application code, Prettier config, husky/commitlint
- Redesigning prettier auto-commit away from push-on-PR (beyond pinning the existing push action)

## Architectural approach

This is infrastructure maintenance: bump GitHub Action majors whose `action.yml` still targets deprecated Node 20/12, set the lint job’s installed Node to 22, and keep workflow control flow identical.

| Step           | From      | To                                          | Why                                                                          |
| -------------- | --------- | ------------------------------------------- | ---------------------------------------------------------------------------- |
| checkout       | `@v3`     | `@v5`                                       | Declares `node24` ( `@v4` still `node20`)                                    |
| setup-node     | `@v1`     | `@v5`                                       | Declares `node24`; supports `node-version: "22"`                             |
| lint Node      | `"16"`    | `"22"`                                      | Requirement option B                                                         |
| push action    | `@master` | pin commit SHA of current master (`node24`) | Avoid floating `@master` without falling back to tagged `@v1.3.0` (`node20`) |
| release-please | `@v4`     | `@v5`                                       | Declares `node24`; same config/manifest inputs                               |

## Affected areas

- GitHub Actions workflows only (plus ADR text for release-please major)

## Affected files and modules

- `.github/workflows/testAndLint.yml`
- `.github/workflows/release.yml`
- `readme/adr/0001-release-please.md`
- Planning artifacts under `.ai/plans/114-gh-actions-node-warning/`
- Requirements copy under `.ai/requirements/114-gh-actions-node-warning.md` (bring onto branch if not yet on `main`)

## Content / schema / API / UI / utility changes

None.

## Testing strategy

- No adjacent Vitest tests: YAML workflow pins cannot hide application logic regressions.
- Verify on the implementation PR’s **Tests and Lint** run:
    - No Node action-runtime deprecation annotation
    - Install Node step reports 22.x
    - Job still succeeds
- Release warning clearance is verified after merge to `main` (or by inspecting that `@v5` declares `node24` beforehand). Record that limitation in verification notes.

## Migration and backwards compatibility

- Prettier 2.8.x supports Node 22
- release-please-action v5 keeps the same inputs used today
- Formatting commit message and push branch behaviour unchanged

## Security considerations

- Prefer pinning third-party push action by full commit SHA
- Continue using `secrets.GITHUB_TOKEN` only; do not add new secrets
- Keep `persist-credentials: false` on checkout while the push action supplies the token

## Deployment considerations

- No Netlify or site timezone change
- First `main` push after merge exercises Release with `@v5`

## Relevant ADRs and architecture docs

- `readme/adr/0001-release-please.md` — update v4 → v5 in the Decision section

## Open questions

None remaining from requirements. Implementation choices are recorded in `decisions.md`.

## Assumptions

- `actions/checkout@v5` and `actions/setup-node@v5` remain the stable majors that declare `node24` at implement time ( `@v6` also does; prefer `@v5` as the smallest jump that clears the warning).
- release-please `@v5` with existing config/manifest is sufficient without workflow redesign.
