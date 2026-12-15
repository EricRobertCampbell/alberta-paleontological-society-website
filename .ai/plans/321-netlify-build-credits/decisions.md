# Decisions — #321 Netlify build credit burn

## 1. Deploy Preview control: always-ignore + UI disable + branch deploy for manual preview

**Choice:** Set `[context.deploy-preview] ignore = "exit 0"` in `netlify.toml`, ask a maintainer to disable Deploy Previews in the Netlify UI, and document **Trigger deploy → Deploy a branch** as the manual preview path.

**Why not only the UI toggle?** Not durable in git; agents and future maintainers can miss it.

**Why not label-gated Deploy Previews?** Needs a GitHub token in Netlify and more moving parts; stakeholder asked for manual trigger, not a label workflow.

**Why branch deploy instead of re-enabling Deploy Previews?** Keeps automatic PR previews off; one-off branch deploys are an explicit Netlify UI action and use a different deploy context, so they are not cancelled by the deploy-preview ignore.

## 2. Production skip: option C via custom ignore script

**Choice:** `[context.production] ignore = "node ./scripts/netlify-ignore-production.mjs"` with path + commit-message rules. No debounce.

**Why Node `.mjs` instead of inline Bash?** Easier to unit-test decision helpers; still runs on Netlify’s ignore Node 18 without package deps.

**Why fail open?** A mistaken skip could leave production stale; a mistaken build only costs build minutes.

## 3. Non-consequential allow-list (planning default)

**Choice:** Skip production when **all** changed paths (vs `$CACHED_COMMIT_REF`) are within:

- `.ai/`
- `.agents/`
- `.cursor/`
- `readme/`
- `.github/`
- Exact root files: `README.md`, `LICENSE`, `LICENSE.*`, `.gitignore`, `.prettierignore`, `.prettierrc`, `.prettierrc.*`, `.commitlintrc`, `.commitlintrc.*`, `.nvmrc`

**Also skip** when HEAD subject is exactly:

- `chore: sync formatting and optimized images`
- `chore: formatted with prettier`

**Why message-match for formatting?** Prettier / `_opt` sync routinely touches `src/` and `public/_opt/`, which must not be path-allow-listed (those trees affect the site). The CI subject is stable and is the signal that the commit is non-consequential sync.

**Why not skip all `docs:` / `chore:` conventional commits?** Too broad (a `chore` can change build config; a mis-typed `docs` commit could include site files). Path + known subjects are safer.

Stakeholder may tighten or extend this list later without changing option C.

## 5. Unrelated `.commitlintrc.test.ts` failure during verification

**Assumption:** The Vitest failure `state.conditions.includes is not a function` inside ts-node/typescript while loading commitlint config is environmental / pre-existing and not caused by the Netlify ignore work. Ignore-script tests and `npm run build` passed. Do not expand scope to fix commitlint loading in this runthrough.

## 4. Billing model: build minutes (not credit-based)

**Choice:** Treat savings as **build minutes** avoided. Stakeholder confirmed (15 December 2026, America/Edmonton) the team is on a Legacy build-minutes plan.

**Why it matters:** On this plan, automatic Deploy Previews and production deploys both consume build minutes. Opt-in previews are a primary savings lever (not merely UX). Production ignore remains a second lever for formatting/docs bursts on `main`. Docs and verification should talk about minutes cancelled, not “15 credits per production deploy.”
