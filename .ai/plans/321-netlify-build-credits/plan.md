Status: Done

Approved: 15 December 2026 via `/runthrough-feature` (plan-review recommendation: approve; non-blocking review treated as approval).

# Plan — #321 Netlify build credit burn

## Objective

Stop automatic Netlify Deploy Previews on pull requests, skip production deploys for known non-consequential `main` commits (option **C**), keep automatic production publishes for everything else, and document the policy in-repo—so busy PR traffic and formatting bursts stop wasting Netlify capacity/credits without requiring a manual production Trigger deploy.

## Scope

- `netlify.toml` deploy-context `ignore` rules
- Dependency-free production ignore script under `scripts/`
- Vitest coverage for the ignore decision logic
- Architecture note (and a short README pointer) for maintainers/agents
- Maintainer checklist step to disable Deploy Previews in the Netlify UI for `proposed-aps`

## Out of scope

- Time-based debounce / build-latest coalescing of consequential `main` bursts
- Rewriting the Tests and Lint workflow beyond what is needed so its push cannot defeat preview opt-in (in-repo deploy-preview ignore covers this without changing the workflow)
- Migrating off Netlify, plan upgrades, or build-time optimization
- Numeric credit budgets
- Application UI, content schema, or API changes

## Architectural approach

Two Netlify deploy contexts, two ignore policies, both expressed in-repo:

```toml
# netlify.toml (illustrative)

[context.deploy-preview]
  ignore = "exit 0"

[context.production]
  ignore = "node ./scripts/netlify-ignore-production.mjs"
```

1. **Deploy Previews (automatic PR builds):** always ignore (`exit 0`). Opening or updating a PR—including the CI `chore: sync formatting and optimized images` push—does not run a full preview build. Prefer also disabling Deploy Previews in the Netlify UI so builds are not even queued.
2. **Manual preview when needed:** document **Trigger deploy → Deploy a branch** for the PR branch (branch deploy URL). That uses `branch-deploy` context, not `deploy-preview`, so it is not blocked by the preview ignore. Optional: Netlify CLI draft deploy for local operators.
3. **Production (option C):** a small Node script (Node 18-compatible, zero npm deps) decides skip vs build from the HEAD commit subject and/or the path diff between `$CACHED_COMMIT_REF` and `$COMMIT_REF`. No debounce window. Fail open (build) when refs are missing or logic is uncertain.
4. **Docs:** `readme/architecture/netlify-deploys.md` records the policy, allow-list, manual preview steps, and “do not casually re-enable automatic Deploy Previews.”

### Production skip rules (proposed)

Skip production (exit 0) when either:

- HEAD subject is exactly `chore: sync formatting and optimized images` or `chore: formatted with prettier`, or
- Every changed path is under the non-consequential allow-list (see decisions.md)

Otherwise build immediately (exit 1).

## Affected areas

- Netlify configuration and deploy behaviour only
- Maintainer docs under `readme/architecture/` (+ brief README pointer)
- New script + adjacent Vitest test under `scripts/`
- No Astro pages, components, content collections, or API routes

## Affected files and modules

| File                                            | Change                                                              |
| ----------------------------------------------- | ------------------------------------------------------------------- |
| `netlify.toml`                                  | Add `[context.deploy-preview]` and `[context.production]` `ignore`  |
| `scripts/netlify-ignore-production.mjs`         | New ignore decision script (CLI + exported helpers)                 |
| `scripts/netlify-ignore-production.test.ts`     | New Vitest coverage                                                 |
| `readme/architecture/netlify-deploys.md`        | New architecture note                                               |
| `README.md`                                     | Short pointer to that note near Netlify / build docs                |
| `.ai/requirements/321-netlify-build-credits.md` | Already on branch; keep with implementation PR if not yet on `main` |

## Content / schema / API / UI / utility changes

None.

## Testing strategy

TDD for the ignore decision logic:

1. Add failing Vitest tests in `scripts/netlify-ignore-production.test.ts` for skip/build cases (formatting subjects, allow-list-only diffs, `src/` change, mixed paths, missing refs → build).
2. Implement `scripts/netlify-ignore-production.mjs` until tests pass.
3. No Vitest for live Netlify; after merge, verify in the Netlify UI that a docs-only or formatting-only `main` push shows a cancelled/skipped production deploy, and that a normal `feat`/`fix`/`content` merge still produces a production deploy. Record results in plan `verification.md` during implementation.

## Migration and backwards compatibility

- First deploy that lands these config/script changes is consequential and must build
- Existing PR Deploy Preview URLs stop auto-updating; reviewers use branch deploy when needed
- Production site continues to update on consequential merges without new manual steps
- Native `[skip netlify]` / `[skip ci]` commit behaviour remains available and complementary

## Security considerations

- Ignore script must not fetch arbitrary remotes or require new secrets
- No new GitHub tokens for label-gated previews in this iteration
- Fail open (build) rather than skip when the diff cannot be determined, so a bad skip cannot strand production

## Deployment considerations

- Human: disable Deploy Previews for `proposed-aps` in Netlify UI (Branches and deploy contexts) after or as part of landing the PR
- Billing is **build minutes** (stakeholder-confirmed). Both preview opt-in and production skip save minutes; cancelled ignores should not bill minutes
- Timezone / Node pins in `netlify.toml` stay unchanged
- Do not add time-based debounce

## Relevant ADRs and architecture docs

- `readme/adr/0001-release-please.md` — release merges remain consequential production deploys; no ADR change required unless implementers want a cross-link from the new architecture note
- `readme/architecture/event-dates-and-timezones.md` — unrelated except it already references `netlify.toml`; no change required
- New: `readme/architecture/netlify-deploys.md`

## Open questions

None blocking. Non-blocking allow-list details are decided in `decisions.md` for this iteration; stakeholder can tighten later.

## Assumptions

- Site `proposed-aps` remains the linked production project
- Branch deploys can be triggered manually from the Netlify UI for a PR branch even when Deploy Previews are disabled/ignored
- Exact CI commit subjects stay stable enough to match (`chore: sync formatting and optimized images`; legacy `chore: formatted with prettier`)
- Qualitative verification via Netlify deploy list / build-minute usage is enough for acceptance
- “Credits” in issue #321 means build-minute budget pressure on the Legacy plan, not credit-based pricing
