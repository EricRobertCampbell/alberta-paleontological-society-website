# Requirements

## Objective

GitHub Actions runs for this repository no longer show a Node.js action-runtime deprecation warning caused by outdated workflow actions. That covers **Tests and Lint** and **Release**. The Tests and Lint workflow continues to check out the pull request, install Node **22** for Prettier, run Prettier, and push formatting commits when needed. The Release workflow continues to run release-please on pushes to `main`.

## Background

Maintainers and contributors see GitHub Actions annotations and job-log warnings when pull requests run **Tests and Lint** (`.github/workflows/testAndLint.yml`). The workflow runs on `pull_request` to `main` and `development`. Its active `lint` job checks out the PR head, installs Node with `actions/setup-node`, runs `npx prettier --write .`, and, when that changes files, commits and pushes with `ad-m/github-push-action`. A `tests` job exists in the same file but is fully commented out. Today that job installs Node 16.20.2 via `node-version: "16"`.

A separate **Release** workflow (`.github/workflows/release.yml`) runs `googleapis/release-please-action@v4` on pushes to `main`. A recent Release run warns that that action targets deprecated Node.js 20. Issue #114’s screenshot was the Tests and Lint warning; clearing the same class of warning on Release is in scope by stakeholder decision (3 December 2026).

Issue: [#114](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/114) (19 November 2023). Title: “Warning on GH actions about nodev12”. Body is a screenshot of a GitHub Actions Node.js deprecation warning; there are no comments.

Related but separate: [#297](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/297) asks to update the Node version used on Netlify for timezone data, and to remove a band-aid. That is deployment Node, not the Actions action-runtime warning, and not the CI lint job’s installed Node.

## Root Cause

Reproduced on a recent successful **Tests and Lint** run ([run 47147425728](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/actions/runs/47147425728), 3 December 2026):

1. The workflow still pins `actions/setup-node@v1`. That action’s metadata declares `runs.using: node12`. In 2023 that produced the issue’s “Node.js 12 actions are deprecated” warning.
2. The same job also pins `actions/checkout@v3`.
3. On the reproduced run, the job annotation and complete-job warning are now: “Node.js 20 is deprecated. The following actions target Node.js 20 but are being forced to run on Node.js 24: `actions/checkout@v3`, `actions/setup-node@v1`.” GitHub has moved the forced runtime forward; the outdated pins remain the cause.
4. Separately, the workflow still installs **Node 16.20.2** for the lint steps via `node-version: "16"`. That is the job’s Node for Prettier, not the action-runtime warning named in the issue. Clearing the action-runtime warning does not by itself require changing that installed version, and changing it alone does not clear the warning. Raising it to Node 22 is in scope by stakeholder decision (option B, 3 December 2026).

Reproduced on a recent successful **Release** run ([run 46781750311](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/actions/runs/46781750311), 2 December 2026): the job warns that `googleapis/release-please-action@v4` targets deprecated Node.js 20 and is forced onto Node.js 24. That is the same class of action-runtime deprecation as Tests and Lint.

## Functional Requirements

1. **Requested.** Pull requests that run **Tests and Lint** do not show a GitHub Actions warning that named workflow actions target a deprecated Node.js action runtime (the class of warning in #114: formerly Node.js 12, currently Node.js 20 for the pins in use).
2. **Requested.** The **Tests and Lint** workflow still runs on pull requests to `main` and `development`.
3. **Requested.** Pushes to `main` that run **Release** do not show a GitHub Actions warning that named workflow actions target a deprecated Node.js action runtime. That includes the current warning naming `googleapis/release-please-action@v4`.
4. **Requested.** The **Release** workflow still runs release-please on pushes to `main` with the same config and manifest files it uses today.
5. **Requested.** The lint job installs Node.js **22** for Prettier (current LTS aligned with local development), instead of Node 16.
6. **Implied.** The lint job still checks out the pull request head, installs that Node.js 22 runtime, runs Prettier write across the repo, and when formatting changes exist, commits them as `chore: formatted with prettier` and pushes to the PR branch.
7. **Implied.** Clearing the warning updates the outdated action pins that GitHub names in the annotation, so those steps use action versions whose declared Node action runtime is currently supported on GitHub-hosted runners.
8. **Implied.** The commented-out `tests` job is left commented unless a separate decision brings tests back into CI.
9. **Implied.** Raising the lint job’s Node does not change Netlify’s Node version and does not remove the Edmonton timezone band-aid addressed by [#297](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/297).

## Non-functional Requirements

1. A successful **Tests and Lint** run after the change has no job annotation or complete-job warning of the form “Node.js &lt;N&gt; is deprecated… The following actions target Node.js &lt;N&gt;…”.
2. A successful **Release** run after the change has no job annotation or complete-job warning of that same form for the actions used in that workflow.
3. Existing PR lint behaviour and release-please behaviour remain available without requiring maintainers to change how they open pull requests or merge to `main`.
4. The lint job’s installed Node for Prettier is a current Node 22.x release from `setup-node`, not Node 16.x.

## Business Rules

1. The warning to clear is the GitHub Actions **action-runtime** deprecation (actions whose `action.yml` targets a deprecated Node). Raising the lint job’s installed Node is a separate, accepted change in the same work; it is not what produces the annotation by itself.
2. Public site behaviour and Netlify deploy Node are unchanged by this issue.

## Acceptance Criteria

1. A pull request that runs **Tests and Lint** completes without a Node.js action-runtime deprecation annotation naming any step used by that workflow.
2. The **Tests and Lint** job log’s complete-job step does not emit that same class of warning for the actions used in that workflow.
3. On a PR with no Prettier drift, the lint job still succeeds: checkout, Node install, Prettier write, and no formatting commit.
4. On a PR where Prettier would rewrite files, the job still commits `chore: formatted with prettier` and pushes to the PR head when that path is exercised.
5. `actions/setup-node@v1` is no longer the setup-node pin used by the active lint job, because that pin is what originally declared Node.js 12 and still appears in the current Node.js 20 deprecation annotation.
6. The lint job’s Node install step reports a Node.js **22.x** version (not 16.x).
7. A **Release** run on `main` completes without a Node.js action-runtime deprecation annotation naming any step used by that workflow, including release-please.
8. After the change, release-please still uses `release-please-config.json` and `.release-please-manifest.json` as it does today.

## Edge Cases

1. A PR targets `development` rather than `main`. The same warning-free behaviour applies for **Tests and Lint**.
2. Formatting changes are detected. The push step still runs and does not reintroduce a Node action-runtime deprecation warning for an outdated action used only on that path.
3. GitHub later deprecates another Node action runtime. Actions upgraded for this issue must be versions that, at the time of the fix, are not already named in the current deprecation warning.
4. A push to `main` runs **Release** with no conventional commits that open a release PR. The job still succeeds without the Node action-runtime deprecation warning.
5. Prettier 2.8.x continues to run successfully under Node 22.

## Out of Scope

- Enabling or rewriting the commented-out `tests` job.
- Changing Netlify’s Node version or removing the timezone band-aid ([#297](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/297)).
- Changing application code, Prettier config, or commitlint/husky hooks.
- Guaranteeing that third-party actions never warn again after a future GitHub runtime deprecation.
- Redesigning the prettier auto-commit workflow (for example replacing push-on-PR with a different formatting strategy).

## Suggested Improvements

1. **Technical.** Stop floating `ad-m/github-push-action@master` and pin a release or commit that declares a supported Node action runtime, so the formatting-push path is reproducible and less likely to pick up an unexpected runtime.
2. **Technical.** Prefer official or first-party push mechanisms over a third-party push action if the prettier auto-commit path is kept, to shrink the set of third-party action runtimes the lint job depends on.

## Open Questions

None.

## Assumptions

1. The screenshot in #114 is the standard GitHub Actions annotation that deprecated Node.js 12 action runtimes and named the outdated actions in the job.
2. The current Node.js 20 annotation for `actions/checkout@v3` and `actions/setup-node@v1` (and for release-please on Release) is the same requirement under today’s runners: stop using action pins that target a deprecated action runtime.
3. “No warning” means no GitHub Actions deprecation annotation / complete-job warning of that class for **Tests and Lint** and for **Release**. Unrelated Node process warnings inside an action (for example `punycode` or `url.parse` DeprecationWarning lines in the log) are not the subject of #114.
4. Leaving the commented `tests` job commented is acceptable for this issue.
5. “Node 22” means a current 22.x release selected by the lint job’s `node-version` setting (for example `22`), matching local/cloud-agent development, not a specific patch such as 22.23.5.

## Update

3 December 2026. Stakeholder accepted clearing the Release workflow’s Node action-runtime deprecation as part of #114. That moves from Suggested Improvements / Open Questions into Functional Requirements, Acceptance Criteria, and Non-functional Requirements.

3 December 2026, later. Stakeholder chose option **B**: raise the lint job’s installed Node to **22** as part of #114. That moves from Open Questions / Suggested Improvements into Functional Requirements, Acceptance Criteria, and Non-functional Requirements. Netlify Node and the timezone band-aid remain out of scope ([#297](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/297)). No open questions remain; the spec is ready for `/plan-feature`.

3 December 2026, implementation. Before this change landed, `main` already used `node-version: "22.23.4"` on `setup-node@v1`. The remaining installed-Node work for option B is keeping a Node 22.x install on a supported setup-node major (`node-version: "22"`).
