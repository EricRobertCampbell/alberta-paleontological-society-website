# Checklist — #321 Netlify build credit burn

## Tests

- [x] Add failing Vitest coverage in `scripts/netlify-ignore-production.test.ts` for:
    - exact formatting subjects → skip
    - allow-list-only path diffs → skip
    - any path under `src/` or other non-allow-listed path → build
    - mixed allow-listed + site path → build
    - missing / empty git refs → build (fail open)

## Netlify config / scripts

- [x] Add `scripts/netlify-ignore-production.mjs` implementing the decision rules in `decisions.md` (Node 18-safe, zero package deps; exit 0 skip / exit 1 build when run as CLI)
- [x] Wire `[context.deploy-preview] ignore = "exit 0"` in `netlify.toml`
- [x] Wire `[context.production] ignore = "node ./scripts/netlify-ignore-production.mjs"` in `netlify.toml`
- [x] Keep existing `[build]` command, publish, `NODE_VERSION`, `TZ`, and headers unchanged

## Docs

- [x] Add `readme/architecture/netlify-deploys.md` covering: automatic Deploy Previews off / ignored; how to manually Trigger deploy → Deploy a branch; production option C rules and allow-list; do not casually re-enable automatic Deploy Previews; note that this site is on a build-minutes plan so both skipped previews and skipped production deploys save minutes
- [x] Add a short pointer from `README.md` to that architecture note

## Maintainer / Netlify UI (human)

- [ ] In Netlify project `proposed-aps`, disable Deploy Previews under Continuous deployment → Branches and deploy contexts (if still enabled)
- [ ] After merge, confirm a formatting-only or docs-only `main` push is skipped/cancelled and a consequential merge still production-deploys

## Verification

- [x] Run `npm run test` (ignore-script tests pass; see `verification.md` for unrelated `.commitlintrc.test.ts` failure)
- [x] Run `npm run build` (unchanged site build still succeeds)
- [x] Record Netlify UI observations in `.ai/plans/321-netlify-build-credits/verification.md` during implementation

## Delivery

- [x] Commit on `cursor/iss-321-netlify-build-credits-7db9` and update the pull request into `main` that describes the changes. End the description with `Closes #321`. Do not merge it.
