# Checklist — #114 GH Actions Node deprecation

## Workflows

- [x] Update `.github/workflows/testAndLint.yml`: `actions/checkout@v5`, `actions/setup-node@v5`, `node-version: "22"`, pin `ad-m/github-push-action` to a Node 24 commit SHA
- [x] Update `.github/workflows/release.yml`: `googleapis/release-please-action@v5`
- [x] Leave the commented `tests` job commented and otherwise unchanged

## Docs

- [x] Update `readme/adr/0001-release-please.md` to document release-please-action **v5**
- [x] Include `.ai/requirements/114-gh-actions-node-warning.md` on the implementation branch if it is not yet on `main`

## Verification

- [x] Confirm `googleapis/release-please-action@v5` (and other pins) `action.yml` declares `node24` (Release job itself only runs on `main`)
- [x] Confirm on the implementation PR **Tests and Lint** run: no Node action-runtime deprecation annotation; Node install reports 22.x; job succeeds ([run 47156322841](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/actions/runs/47156322841))

## Delivery

- [x] Commit on `cursor/iss-114-fix-gh-actions-node-62b8` and open a pull request into `main` that describes the changes and closes #114. Do not merge it. ([PR #310](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/pull/310))
