# Decisions — 297 Node timezone update

## Decision: Pin Node.js 22 (not 24 or Current)

- **Alternatives:** Node 24 (Netlify default on newest images), Node 26 Current, exact patch only (e.g. 22.23.5).
- **Choice:** Major `22` via `.nvmrc` / `NODE_VERSION`, with `engines` `>=22.23.4`.
- **Why:** Stakeholder had no major preference. 22 is LTS, matches the agent environment that already has tzdata 2026e, and is a valid AWS Lambda runtime so Netlify functions can inherit the build version. Exact-only pins churn on every security release; major 22 lets Netlify nvm take current 22.x while engines documents the Alberta-capable floor.

## Decision: Replace main’s existing `NODE_VERSION = 22.23.4` with major `22`

- **Repository reality:** `main` already set `NODE_VERSION` to `22.23.4` and CI to that patch, but left the display band-aid and had no `.nvmrc` / `engines` / tzdata guard / architecture note.
- **Choice:** Keep the Alberta-capable floor in `engines` (`>=22.23.4`), pin major `22` in `.nvmrc` and `netlify.toml`, remove the band-aid.
- **Why:** Matches the approved plan; avoids fighting an exact patch forever while still requiring a known-good minimum locally.

## Decision: Dual pin via `.nvmrc` and `netlify.toml` `NODE_VERSION`

- **Alternatives:** Only `.nvmrc`; only Netlify UI; only `NODE_VERSION`.
- **Choice:** Both `.nvmrc` and `NODE_VERSION = "22"` in `netlify.toml`, plus `engines` in `package.json`.
- **Why:** Requirements ask for repo + Netlify build/functions alignment. `.nvmrc` is the shared local/CI/Netlify signal; `NODE_VERSION` in toml makes the deploy pin visible next to `TZ` without opening the UI.

## Decision: Functions runtime via build inheritance; document UI fallback

- **Alternatives:** Require human to set `AWS_LAMBDA_JS_RUNTIME` before merge; skip documenting it.
- **Choice:** Rely on Netlify’s default (functions inherit valid build Node); document `AWS_LAMBDA_JS_RUNTIME=nodejs22.x` in the architecture note as the UI-only fallback.
- **Why:** That variable cannot be set from `netlify.toml`. Blocking the PR on a UI click is unnecessary when inheritance is the documented default for Node 22.

## Decision: Tzdata guard compares `process.versions.tz` to `'2026c'`

- **Alternatives:** Probe `America/Edmonton` offset for a fixed post-change instant; require exact `2026e`.
- **Choice:** String compare `process.versions.tz >= '2026c'`, fail if missing.
- **Why:** Matches the requirements’ tzdata floor for Alberta. Offset probing duplicates what the band-aid did and is harder to read. Exact `2026e` is unnecessarily strict.

## Decision: Requirements already written; continue runthrough without re-running `/requirements`

- **Choice:** Use `.ai/requirements/297-node-timezone-update.md` as written (stakeholder answers incorporated).
- **Why:** `/runthrough-feature` invoked after requirements were resolved; no product language gap remains.

## Decision: Bump `actions/setup-node` to v4 with the CI Node change

- **Alternatives:** Leave `@v1` and only change `node-version`.
- **Choice:** Upgrade to `actions/setup-node@v4` and use `node-version-file: '.nvmrc'`.
- **Why:** Plan review Important issue; same file, better support for version files, avoids obsolete action.
