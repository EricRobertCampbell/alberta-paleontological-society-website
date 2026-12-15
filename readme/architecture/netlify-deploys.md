---
paths:
    - netlify.toml
    - scripts/netlify-ignore-production.mjs
    - .github/workflows/testAndLint.yml
---

# Netlify deploys

## Purpose

When Netlify builds this site, how Deploy Previews and production deploys are gated so build minutes are not spent on every PR push or every non-consequential `main` commit.

## Invariants

- The public site is Netlify project `proposed-aps` (see the status badge in `README.md`).
- The team uses a **Legacy build-minutes** plan: both production deploys and Deploy Previews consume build minutes when they run a full build. Cancelled/ignored builds do not.
- **Deploy Previews are opt-in.** Automatic Deploy Preview builds must not run for every pull request or commit. `netlify.toml` `[context.deploy-preview] ignore = "exit 0"` cancels them in-repo. Keep Deploy Previews **disabled** in the Netlify UI (Continuous deployment → Branches and deploy contexts) as well; do not re-enable them casually.
- **Production deploys stay automatic** for consequential changes on `main`. Maintainers do not need a manual “Trigger deploy” for ordinary publishes.
- Production skip policy is option **C**: path- and/or commit-message ignore only. There is **no** time-based debounce. See `scripts/netlify-ignore-production.mjs`.
- CI may still push `chore: sync formatting and optimized images` to PR branches; that push must not start a Deploy Preview (covered by deploy-preview ignore).

## Flow

### Pull requests

1. Opening or updating a PR does not start an automatic Deploy Preview (ignore exit 0, and UI toggle off).
2. When a live preview is needed: Netlify → Deploys → **Trigger deploy** → **Deploy a branch** → choose the PR branch. That uses the `branch-deploy` context (not `deploy-preview`) and costs build minutes only for that manual run.
3. Prefer that branch deploy over re-enabling automatic Deploy Previews.

### Production (`main`)

1. On each push to the production branch, Netlify runs `node ./scripts/netlify-ignore-production.mjs`.
2. The script **skips** the build (exit 0) when either:
    - The HEAD commit subject is exactly `chore: sync formatting and optimized images` or `chore: formatted with prettier`, or
    - Every path changed since `$CACHED_COMMIT_REF` is under the non-consequential allow-list (`.ai/`, `.agents/`, `.cursor/`, `readme/`, `.github/`, and a small set of root meta files such as `README.md` / Prettier / commitlint / `.nvmrc`).
3. Otherwise the build continues immediately (exit 1). Release merges and real `src/` / `public/` / dependency changes always build.
4. If git refs are missing or the script errors, it **fails open** and builds.

Native `[skip netlify]` / `[skip ci]` in a commit message remain available for one-off skips.

## Related

- Issue [#321](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/321)
- Requirements: `.ai/requirements/321-netlify-build-credits.md`
- Plan: `.ai/plans/321-netlify-build-credits/`
- ADR: `readme/adr/0001-release-please.md` (release merges are consequential production deploys)
