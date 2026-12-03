# Findings — #114 GH Actions Node deprecation

## Requirements

Source: `.ai/requirements/114-gh-actions-node-warning.md`

- Clear Node action-runtime deprecation warnings on **Tests and Lint** and **Release**
- Keep prettier auto-format + push behaviour
- Keep release-please behaviour and config/manifest paths
- Install Node **22** in the lint job (not 16)
- Leave commented `tests` job commented
- Leave Netlify Node / timezone band-aid (#297) alone

## Workflows today

### `.github/workflows/testAndLint.yml`

- Triggers: `pull_request` → `main`, `development`
- Active job: `lint` only (`tests` fully commented)
- Pins at requirements time: `actions/checkout@v3`, `actions/setup-node@v1` with `node-version: "16"`, `ad-m/github-push-action@master`
- Pins on `main` at implementation start (3 December 2026): still `checkout@v3` / `setup-node@v1` / push `@master`, but `node-version: "22.23.4"`
- Checkout: `persist-credentials: false`, `ref: ${{ github.head_ref }}`, `fetch-depth: 0`
- Lint: `npx prettier --write .` (no `npm install`; uses npx)
- On drift: commit `chore: formatted with prettier`, push via third-party action with `GITHUB_TOKEN`

### `.github/workflows/release.yml`

- Triggers: `push` → `main`
- Single step: `googleapis/release-please-action@v4` with `config-file` / `manifest-file`
- Permissions: `contents: write`, `pull-requests: write`

## Reproduced warnings

- Tests and Lint run 47147425728: Node 20 deprecated for `actions/checkout@v3`, `actions/setup-node@v1`; job Node installed was 16.20.2
- Release run 46781750311: Node 20 deprecated for `googleapis/release-please-action@v4`
- `actions/setup-node@v1` `action.yml` still declares `runs.using: node12` (original #114 cause)

## Action runtime matrix (checked 3 December 2026)

| Action                                            | Pin     | `runs.using`                 |
| ------------------------------------------------- | ------- | ---------------------------- |
| `actions/checkout@v3`                             | current | node20 (forced → 24 warning) |
| `actions/checkout@v4`                             |         | node20                       |
| `actions/checkout@v5` / `@v6`                     |         | **node24**                   |
| `actions/setup-node@v1`                           | current | node12 metadata              |
| `actions/setup-node@v4`                           |         | node20                       |
| `actions/setup-node@v5` / `@v6`                   |         | **node24**                   |
| `googleapis/release-please-action@v4` / `@v4.4.1` | current | node20                       |
| `googleapis/release-please-action@v5`             |         | **node24**                   |
| `ad-m/github-push-action@master`                  | current | **node24**                   |
| `ad-m/github-push-action@v1.3.0` (latest tag)     |         | **node20** (would re-warn)   |

`release-please-action` v4 and v5 expose the same input names used here (`config-file`, `manifest-file`, etc.).

## ADR / docs

- `readme/adr/0001-release-please.md` documents release-please **at v4**. Bumping the workflow to `@v5` should update that ADR in the same change (documented invariant).
- No architecture doc covers Tests and Lint.

## Testing

- No Vitest suite covers GitHub Actions YAML.
- Behaviour is verified by CI on the implementation PR (annotation absent; Node 22 in install log; prettier path still works).
- Failing-test-first does not apply to pure workflow pin/version edits.

## Constraints / risks

- Pinning push-action to `@v1.3.0` would reintroduce a Node 20 deprecation warning; `@master` is already on node24.
- Replacing the push action with first-party `git push` needs credentials (`persist-credentials` is currently false).
- Upgrading release-please major (v4 → v5) is required to clear the Release warning; inputs appear compatible, but first Release run after merge is the real check.
- Commented `tests` block still references old pins; leaving it stale is acceptable per requirements.
