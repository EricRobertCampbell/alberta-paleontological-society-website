# Decisions — #114 GH Actions Node deprecation

## Decision: Use checkout and setup-node `@v5` (not `@v4` or `@v6`)

- **Alternatives:** `@v4` (still `node20`, would keep the warning); `@v6` (also `node24`).
- **Choice:** `@v5` — smallest major that declares `node24` and clears the current annotation.
- **Made during:** `/runthrough-feature` planning (3 December 2026).

## Decision: Bump release-please-action to `@v5`

- **Alternatives:** Stay on `@v4` and ignore Release warning (rejected by requirements); pin a floating commit on v4 that somehow uses node24 (v4.4.1 still `node20`).
- **Choice:** `@v5` with the same `config-file` / `manifest-file` inputs; update ADR 0001 to match.
- **Made during:** `/runthrough-feature` planning (3 December 2026).

## Decision: Pin `ad-m/github-push-action` to master’s Node 24 commit SHA (do not use `@v1.3.0`)

- **Alternatives:** Keep `@master` (node24 but floating); pin `@v1.3.0` (latest tag, but `node20` — reintroduces warning); replace with first-party `git push` (needs credential changes).
- **Choice:** Pin full commit SHA of current `master` tip that declares `node24` (`7fba72704ad2db819788db8f2d9e7d1dfbebe089` as of planning). Accepts the “pin the push action” suggested improvement without adopting the larger first-party push redesign.
- **Made during:** `/runthrough-feature` planning (3 December 2026).

## Assumption: release-please `@v5` is input-compatible for this repo’s manifest mode

- **Basis:** v4 and v5 `action.yml` list the same inputs used here; README still documents manifest `config-file` / `manifest-file`.
- **Risk:** Behavioural differences only show on the next push to `main`. Acceptable and reversible by pinning an older major if needed.
- **Made during:** `/runthrough-feature` planning (3 December 2026).

## Assumption: `main` already installs Node 22.23.4 in the lint job

- **Basis:** As of implementation branch creation, `origin/main` already had `node-version: "22.23.4"` (still on `setup-node@v1`). The remaining gap for option B is using a supported setup-node major; the plan still sets `node-version: "22"` so patch updates are automatic within Node 22.
- **Made during:** `/runthrough-feature` implementation (3 December 2026).

## Decision: Include requirements file on the implementation branch

- **Alternatives:** Leave requirements only on PR #307 until merge.
- **Choice:** Copy `.ai/requirements/114-gh-actions-node-warning.md` onto the implementation branch so the plan and PR are self-contained if #307 is not merged first.
- **Made during:** `/runthrough-feature` planning (3 December 2026).
