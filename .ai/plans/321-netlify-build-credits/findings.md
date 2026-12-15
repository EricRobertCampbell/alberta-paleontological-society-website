# Findings — #321 Netlify build credit burn

## Requirements

Source: `.ai/requirements/321-netlify-build-credits.md` (stakeholder answers locked 15 December 2026, America/Edmonton).

Must deliver:

- Opt-in / manually triggered Deploy Previews (no automatic preview on every PR open or commit)
- Automatic production publishes for consequential `main` updates (no manual Trigger deploy for ordinary ships)
- Option **C** for production: path- and/or commit-message ignore only; no time debounce
- Non-consequential `main` commits (formatting sync, docs/agent-only paths) may wait for the next consequential deploy
- CI formatting push on PRs must not restore automatic per-push previews
- In-repo documentation of the deploy policy
- Qualitative success; no numeric credit budget

Out of scope: debounce of consequential bursts, migrating hosts, buying plan upgrades, build-time optimization for its own sake.

## Current Netlify / CI setup

### Site

- README badge → Netlify site `proposed-aps` (`netlify.toml` build: `npm run build`, publish `dist`, `NODE_VERSION=22`, `TZ=America/Edmonton`)
- Astro 7 SSR via `@astrojs/netlify`
- No `ignore` attribute, no deploy-context overrides, no documented Deploy Preview policy in-repo today

### GitHub Actions

- `.github/workflows/testAndLint.yml` on `pull_request` → `main` | `development`
- On drift: commits `chore: sync formatting and optimized images` and pushes to PR head via `ad-m/github-push-action`
- That second push currently can start another Netlify Deploy Preview on top of the human/agent push
- `.github/workflows/release.yml` runs release-please on push to `main` (ADR `readme/adr/0001-release-please.md`); release PRs and release merges also participate in Netlify auto-builds today

### Observed formatting traffic on `main`

Recent history includes many `chore: formatted with prettier` and `chore: sync formatting and optimized images` commits. Under today’s auto production deploys, each can cost a full production deploy.

## Netlify platform capabilities (docs, Dec 2026)

### Ignore builds

- `netlify.toml` `[build] ignore` / context-specific `ignore` runs a Bash or Node command
- Exit `0` → cancel/skip build; exit `1` → continue
- Referenced scripts must use a `./` relative path
- **Build hooks bypass `ignore`** (always build)
- Node ignore scripts run on **Node 18** without `package.json` dependencies (site’s Node 22 pin does not apply here)
- Env vars available include `$CACHED_COMMIT_REF`, `$COMMIT_REF`, `$BRANCH`, `$REVIEW_ID`, context indicators

### Deploy Previews

- Default: auto-build for every PR against a production (or branch-deploy-enabled) base
- Can be disabled in Netlify UI: Project configuration → Continuous deployment → Branches and deploy contexts
- `[skip ci]` / `[skip netlify]` in a **PR title** skips that PR’s Deploy Preview; in a **commit message** skips branch/production deploy for that push
- Context name for PR previews: `deploy-preview`
- Manual branch preview: Deploys → Trigger deploy → deploy a branch (context `branch-deploy`)

### Billing (stakeholder-confirmed)

**Stakeholder (15 December 2026, America/Edmonton): the team is on a Legacy Netlify plan that meters build minutes**, not the newer credit-based plan where Deploy Previews are free.

On a **build-minutes** plan:

| Deploy kind                                 | What you pay for                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------- |
| Production deploy                           | Build minutes while `npm run build` (and related steps) run                     |
| Deploy Preview                              | **Same** — full preview builds consume build minutes                            |
| Branch deploy (manual)                      | Build minutes only when someone triggers one                                    |
| Cancelled / ignored build (`ignore` exit 0) | **Does not** consume build minutes (Netlify cancels before the paid build work) |

- Issue #321 says “credits”; on this account that maps to **build-minute allotment / overage**, not the 15-credits-per-production-deploy model
- **Implication:** Both planned controls save real usage. Stopping automatic Deploy Previews is likely the **larger** saver when many agent PRs are open (each PR commit + CI format push can burn a full Astro build’s minutes). Skipping non-consequential production deploys saves additional minutes on `main` formatting/docs bursts
- Newer credit-based pricing (previews free, 15 credits per production deploy) is **not** this team’s plan; do not optimize or document as if previews were free

## Approach evaluation

### Deploy Previews → opt-in

| Option                                                         | Pros                                                      | Cons                                                                      |
| -------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Disable Deploy Previews in Netlify UI only                     | No preview builds start at all                            | Not in-repo; easy to forget; agents cannot flip it; weaker durability     |
| `[context.deploy-preview] ignore = "exit 0"` in `netlify.toml` | Durable in-repo; every automatic PR preview cancels early | UI may still show a cancelled deploy attempt; need a separate manual path |
| Label / commit-message gate for previews                       | True opt-in without disabling UI                          | Needs GitHub token or commit discipline; more moving parts                |
| UI disable **plus** in-repo `deploy-preview` ignore            | Belt-and-suspenders; matches “don’t re-enable casually”   | Human must flip UI once                                                   |

**Recommended:** In-repo `[context.deploy-preview] ignore = "exit 0"` (always skip automatic PR previews) **and** a maintainer step to disable Deploy Previews in the Netlify UI. Manual preview path: Netlify Deploys → Trigger deploy → **Deploy a branch** (branch deploy URL), documented in `readme/architecture/`. Do not rely on re-enabling Deploy Previews for day-to-day review.

CI formatting pushes then cannot chain a second preview: deploy-preview context always ignores.

### Production → option C

| Mechanism                                  | Fit                                                                                        |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Native `[skip netlify]` in commit messages | Good for one-offs; does not cover bot message / path allow-list by itself                  |
| Custom production `ignore` script          | Fits option C: inspect `$CACHED_COMMIT_REF`…`$COMMIT_REF` paths and/or HEAD commit subject |
| Debounce / build-latest                    | **Rejected** by stakeholder (options A/B out of scope)                                     |

**Recommended:** `[context.production] ignore = "node ./scripts/netlify-ignore-production.mjs"` (or bash equivalent) that:

1. Reads the latest commit subject (`git log -1 --pretty=%s $COMMIT_REF`)
2. If subject is exactly `chore: sync formatting and optimized images` or `chore: formatted with prettier` → **skip** (exit 0)
3. Else list files changed vs `$CACHED_COMMIT_REF`; if **every** path is under the non-consequential allow-list → **skip**
4. Else → **build** (exit 1)
5. If refs are missing (first build / odd edge) → **build** (fail open)

### Proposed non-consequential path allow-list

Planning default (requirements Q1 unanswered; propose and document):

| Prefix / path                                                                                                                                                           | Why skip is safe                                    |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `.ai/`                                                                                                                                                                  | Requirements and plans; not shipped                 |
| `.agents/`                                                                                                                                                              | Agent skills; not shipped                           |
| `.cursor/`                                                                                                                                                              | Editor rules; not shipped                           |
| `readme/`                                                                                                                                                               | Architecture / ADR docs; not shipped                |
| `.github/`                                                                                                                                                              | Actions / templates; not in Netlify publish output  |
| Root-only docs/meta: `README.md`, `LICENSE`, `LICENSE.*`, `.gitignore`, `.prettierignore`, `.prettierrc`, `.prettierrc.*`, `.commitlintrc`, `.commitlintrc.*`, `.nvmrc` | Do not change `dist` / SSR app output by themselves |

**Do not** allow-list by path alone:

- `src/`, `public/` (including `public/_opt/`), `scripts/` used at build time, `package.json`, `package-lock.json`, `astro.config.*`, `netlify.toml`, content collections under `src/content/`

Formatting sync commits often touch `src/` / `public/_opt/`; those are skipped via the **exact commit-message** rule, not the path allow-list. Squash-merging a feature with formatting into one `feat:` commit still builds once and ships both.

Release-please merges touch `package.json` / lockfile / changelog → **not** skipped → production publishes as required.

## Testing

- No existing Netlify ignore tests
- Put pure decision helpers in the ignore script module and cover with Vitest adjacent to the script (for example `scripts/netlify-ignore-production.test.ts`)
- Cases: formatting subjects skip; allow-listed-only paths skip; any `src/` path builds; mixed docs+src builds; missing refs build; subject with extra trailer still matches exact subject line only if we compare subject not body

## Docs / ADRs

- No ADR today for Netlify deploy policy; `readme/architecture/event-dates-and-timezones.md` only mentions `netlify.toml` for Node/TZ
- Add a short architecture note (for example `readme/architecture/netlify-deploys.md`) covering preview opt-in, manual branch deploy, production ignore rules, allow-list, and “do not re-enable automatic Deploy Previews casually”
- Optional one-line pointer from project `README.md` “Building for Production” / Netlify badge area
- ADR `0001-release-please` unchanged in behaviour; release merges remain consequential production deploys

## Constraints and risks

- Implementer may lack Netlify UI access; UI disable is a **human checklist** step; in-repo ignore still protects after merge
- Ignore Node 18 / no deps → keep the script dependency-free
- Squash merges rewrite subjects: path allow-list still applies; formatting-only squash with a custom subject might **build** unless subject matches or paths are allow-listed—accept or document that bots should keep the exact subject when landing formatting-only
- On this build-minutes plan, skipping a Deploy Preview or a production deploy each avoids a full paid build; verify once in the Netlify UI that ignored builds show as cancelled and do not add minutes
- Manual branch deploys still cost minutes when used—that is intentional opt-in spend

## Potential problems

1. Over-broad allow-list skips a real site change (mitigate: keep list docs/tooling-only; fail open on unknown paths)
2. Under-narrow formatting rule: human reformats under a different message and still pays for a production deploy (acceptable under qualitative goal)
3. Someone re-enables Deploy Previews in UI without noticing in-repo ignore still cancels them—document both layers
4. First production deploy after merge of this work itself must not be skipped (changing `netlify.toml` / scripts is consequential → builds)
