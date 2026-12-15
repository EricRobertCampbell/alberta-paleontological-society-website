# Requirements

## Objective

Reduce Netlify build credit consumption caused by frequent pull-request activity and rapid successive pushes to `main`, while keeping a reliable path to publish meaningful production updates for the Alberta Paleontological Society website.

## Background

The public site is an Astro 7 SSR app deployed to Netlify (`@astrojs/netlify`). The README badge points at the Netlify site `proposed-aps`. In-repo `netlify.toml` sets the production build command to `npm run build`, publishes `dist`, and pins `NODE_VERSION` / `TZ`. There is no in-repo build-ignore, debounce, or Deploy Preview policy today.

Affected people and workflows:

- **Maintainers and agents** open many pull requests and push many commits while iterating. Each PR branch update can trigger a Netlify Deploy Preview build that consumes credits.
- **GitHub Actions “Tests and Lint”** (`.github/workflows/testAndLint.yml`) runs on pull requests to `main` and `development`. When Prettier or `generate-optimized-images` changes files, it commits `chore: sync formatting and optimized images` and pushes back to the PR head. That extra push can start another Netlify preview build on top of the human/agent push that started the workflow.
- **Merges and direct pushes to `main`** start Netlify production deploys. Several commits landing on `main` in a short window (for example formatting syncs, small follow-up merges, or release-please activity) each trigger a separate production build under today’s auto-deploy behaviour.
- **Reviewers** may use Deploy Preview URLs when checking UI or content changes before merge.
- **Public visitors** depend on production Netlify deploys for the live site, APIs, and SSR pages. They are not involved in preview builds.

Issue: [#321](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/321) (15 December 2026, America/Edmonton). Title: “Build / CI burning through netlify credits”. Body reports that opening lots of PRs and adding commits triggers Netlify builds and burns credits, and that multiple rapid pushes to `main` (for example for formatting) have the same effect. No issue comments.

## Functional Requirements

1. **Requested.** Pull-request activity (opening PRs and adding commits to PR branches) must stop consuming Netlify build credits at the current unconstrained rate. Credit use from PR-related Netlify builds must be materially reduced for normal multi-PR / multi-commit contributor and agent workflows.
2. **Requested.** Sequences of rapid pushes to `main` that are only formatting-related or otherwise non-consequential must stop consuming Netlify production-build credits at the current one-build-per-push rate. Credit use from those wasted production builds must be materially reduced.
3. **Requested.** Deploy Previews are not started automatically for every pull request or every PR commit. A preview build runs only when a maintainer (or reviewer) deliberately triggers it. Opening or updating a PR alone must not burn preview credits.
4. **Requested.** Reviewers who need a live preview still have an explicit, documented way to trigger one (for example a Netlify UI action, label, or comment), so credit savings do not make visual review impossible.
5. **Requested.** Production publishing on `main` stays automatic: maintainers must not rely on a manual Netlify “Trigger deploy” (or equivalent) for ordinary publishes after `main` moves.
6. **Requested.** Production build skipping on `main` uses **path- and/or commit-message-based ignore only** (option **C**). There is no time-based debounce and no “wait for the burst to settle” window. Known non-consequential commits (formatting, synced generated artifacts, and similar allow-listed cases) are skipped; every other push or merge to `main` starts a production build immediately.
7. **Requested.** Commits (or merges) on `main` that only change formatting, generated artifacts that are already in sync with sources, or other non-consequential paths that do not need their own deploy may wait for the next consequential `main` change instead of each forcing a production build. For this iteration, any other merge to `main` is treated as consequential and must still result in an immediate production publish.
8. **Requested.** The CI formatting / optimized-image push on a pull request must not chain a second unconstrained Netlify preview for the same logical PR update (for example by aligning ignore rules with the bot commit message or author).
9. **Requested.** The chosen Netlify deploy policy is recorded in-repo (short maintainer note under `readme/` or beside `netlify.toml`) so future agents and maintainers know when previews run, when production builds run, how to trigger a preview manually, and that unconstrained automatic previews must not be re-enabled casually.
10. **Implied.** Meaningful production updates that should go live still reach the public Netlify production site after they land on `main`. Reducing credit burn must not leave the live site permanently stuck on an outdated deploy when real site changes are merged.
11. **Implied.** GitHub Actions lint / formatting / optimized-image sync on pull requests may continue to push corrective commits to PR branches; those pushes must not restore automatic per-push preview builds.
12. **Implied.** Public site behaviour, content, APIs, and SSR correctness are unchanged by this work except insofar as deploy timing on Netlify changes.
13. **Implied.** Release-please PRs follow the same opt-in Deploy Preview policy as other PRs (no automatic preview required). A release merge to `main` is treated as a consequential production update and publishes under the automatic production rules.
14. **Implied.** Success is qualitative for now: the two named burn patterns (many PRs/commits; rapid non-consequential `main` pushes) clearly use fewer Netlify builds or billable minutes than today. No numeric monthly budget is required in this iteration. Two consequential merges close together may still each build; that is accepted under option **C**.
15. **Implied.** Time-based debounce / build-latest-only coalescing for consequential bursts (former options **A** and **B**) is out of scope for this iteration.

## Non-functional Requirements

1. Netlify credit consumption for the linked site declines under the two patterns named in the issue: many open PRs with frequent commits, and bursts of non-consequential pushes to `main` (for example formatting).
2. Maintainers can still ship intentional production updates without a manual Netlify dashboard ritual for ordinary `main` publishes.
3. Any change to preview or production deploy policy is documented briefly for maintainers (where deploy previews live, when production builds run, and how to force a preview when needed).

## Business Rules

1. Netlify builds (Deploy Previews and production deploys) are what consume the credits named in this issue; GitHub Actions minutes are out of scope unless a chosen approach deliberately moves work off Netlify.
2. Production must remain the source of truth for the public APS website after intentional publishes.
3. Credit reduction for PR noise and for rapid non-consequential `main` pushes are both in scope; fixing only one of the two does not satisfy the issue.
4. Deploy Previews are opt-in / manually triggered; they are not part of the default PR feedback loop.
5. Production deploys remain automatic for consequential `main` updates; they are not gated on a manual dashboard click.
6. For this iteration, “consequential” means any merge or push to `main` except changes that are allowed to wait (formatting-only, already-synced generated artifacts, and similar non-consequential paths defined in planning). Narrower filters may be adopted later without changing the opt-in preview, automatic-production stance, or option-**C** (no time debounce) rule.
7. Production credit savings for `main` come from skipping non-consequential commits, not from delaying consequential ones.

## Acceptance Criteria

1. Opening several pull requests and pushing multiple commits to those branches in a short period does not start automatic Deploy Preview builds; Netlify preview credits are not consumed unless someone manually triggers a preview.
2. A maintainer or reviewer can follow the documented manual path and obtain a Deploy Preview when they need one for review.
3. A burst of formatting-only or otherwise allow-listed non-consequential pushes to `main` results in fewer Netlify production builds than one build per push (ideally zero dedicated builds until a consequential change lands).
4. A formatting-only (or similarly non-consequential) change on `main` does not by itself force a dedicated production deploy when a later consequential change can carry it; it must not permanently leave production missing a required publish.
5. After a consequential site change is merged to `main`, the production Netlify site starts an automatic build without a manual Trigger deploy and without an artificial debounce delay.
6. Draft and ready PRs alike do not auto-build previews; agents opening many draft PRs do not burn preview credits by default.
7. The repository (or durable project config checked into or documented from the repo) records the deploy policy so it survives ordinary PR merges and is not only an unrecorded dashboard click.

## Edge Cases

1. **Bot push on a PR.** The Tests and Lint workflow pushes `chore: sync formatting and optimized images` to the PR head. That push must not start an automatic Deploy Preview.
2. **Formatting-only commits on `main`.** Commits that only reformat or sync generated images, with no intentional product change, may wait for the next consequential `main` change instead of each forcing a production deploy.
3. **Release Please.** Release automation that opens or updates a release PR does not get an automatic Deploy Preview. Merging a release to `main` still publishes production under the automatic consequential-update rules.
4. **Draft vs ready PRs.** Neither draft nor ready status alone starts a preview; only the manual trigger does.
5. **Back-to-back consequential merges.** Two feature or content merges to `main` one minute apart may each start a production build; option **C** does not require coalescing those.
6. **Hotfix.** A critical production fix merged to `main` still becomes live automatically and immediately under the consequential rules, without a debounce wait and without requiring a manual Trigger deploy.
7. **Manual preview then more commits.** After a manually triggered preview, further PR commits do not automatically start new previews unless another manual trigger is used (or the documented trigger explicitly rebuilds on demand).

## Out of Scope

- Changing the Astro app’s public features, content schema, or APIs for their own sake.
- Reducing GitHub Actions usage or rewriting the Tests and Lint workflow except where required to stop defeating Netlify credit reduction.
- Migrating hosting off Netlify.
- Buying a higher Netlify plan as the solution to this issue.
- Optimizing `npm run build` duration for its own sake, unless a chosen approach depends on shorter builds; build-time optimization is not the requested outcome.
- Designing a full multi-environment promotion pipeline beyond what is needed to cut credit burn from PR and rapid-`main` builds.
- Setting a numeric Netlify credit or build-minute budget in this iteration.
- Time-based debounce or build-latest-only coalescing of consequential `main` bursts (options **A** / **B**).

## Suggested Improvements

None remaining. Previously proposed items (opt-in / limited Deploy Previews, reduce redundant `main` builds via ignore rules, skip non-consequential formatting/generated-only builds, stop CI format pushes from chaining previews, documented manual preview path, and in-repo deploy policy note) were accepted and moved into Functional Requirements. Stakeholder later chose path/commit ignore only (**C**) rather than time debounce for production.

## Open Questions

1. **Low (non-consequential allow-list).** Beyond Prettier / `chore: sync formatting and optimized images` style commits, which path patterns should planning treat as safe to skip for a dedicated production deploy (for example `.ai/**` docs-only, markdown under `readme/**` only)? Default if unanswered: planning proposes a small allow-list and documents it; stakeholder can tighten later. This does not block `/plan-feature`.

## Assumptions

1. **Assumption.** The Netlify project linked from the README (`proposed-aps`) is the site whose credits are being burned, and it auto-builds on GitHub activity for PR branches and `main` today.
2. **Assumption.** “CI” in the issue title refers to the overall build/deploy pipeline that includes Netlify builds, not only GitHub Actions; the pain called out in the body is Netlify credit use.
3. **Assumption.** “Formatting” pushes to `main` include human merges of formatting commits and similar chore commits that currently each trigger production builds.
4. **Assumption.** A durable fix may involve Netlify project settings, in-repo Netlify config, CI behaviour, or a combination; the stakeholder has not mandated a specific mechanism beyond the outcomes above.
5. **Assumption.** “Manually trigger the deployment preview” means previews are opt-in when needed; the exact trigger UI (Netlify dashboard, GitHub label, bot command, etc.) is a planning choice as long as it is deliberate and documented.
6. **Assumption.** Qualitative success means maintainers can observe fewer preview builds and fewer wasted production builds under the same busy PR / `main` patterns, without a contractual credit number in this issue.
7. **Assumption (stakeholder-confirmed, 15 December 2026, America/Edmonton).** The Netlify team is on a **Legacy build-minutes** plan (not credit-based pricing). “Credits” in the issue means build-minute pressure. On this plan, Deploy Previews and production deploys both consume build minutes; cancelled/ignored builds do not.

## Decision context (stakeholder answers, 15 December 2026, America/Edmonton)

Recorded here so planning does not re-ask settled points. Options that remain open are only those still listed under Open Questions.

### Deploy Previews (former Q1)

**Decision:** Prefer **manual / opt-in** Deploy Previews. Automatic previews on every PR open or commit are not desired; previews are often unnecessary.

### Production timing for consequential `main` updates (former Q2)

**Decision:** Option **C** — path- and/or commit-message-based ignore only; **no** time-based debounce. Non-consequential commits are skipped; consequential commits build immediately. Options **A** (debounce / build-latest) and **B** (always build every consequential commit with only platform cancel behaviour) were not chosen for this iteration.

### What must go live (former Q3)

**Decision for this iteration:** Treat **any merge/push to `main` as consequential by default**, except changes that are allowed to wait for the next consequential update (formatting and similar). Options for later refinement (not required to start planning):

| Option                                | Meaning                                                                              | When it helps                              | Risk                                                                         |
| ------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------ | ---------------------------------------------------------------------------- |
| **Any `main` move (current default)** | Almost every merge deploys (plus skip-wait list for non-consequential commits)       | Simple; hard to leave production stale     | Still builds some low-value merges unless the ignore allow-list catches them |
| **Skip non-consequential only**       | Path or commit-message ignore for formatting, generated sync, maybe docs-only        | Matches “formatting can wait”              | Must maintain the allow-list so a real content change is never skipped       |
| **Conventional-commit filter**        | e.g. deploy on `feat`/`fix`/`content`, skip pure `chore`/`docs`/`style`              | Fewer builds from chore noise              | Mis-typed commits can skip a needed deploy or force a useless one            |
| **Path allow/deny lists**             | Deploy only when `src/`, `public/` (non-generated), content collections, etc. change | Precise for this monorepo-like site layout | Easy to miss a path that affects the build (config, `package.json`, adapter) |
| **Manual production deploy**          | Human triggers production                                                            | Maximum credit control                     | **Rejected** for this issue: easy to forget; public site can stay stale      |

### Manual production Trigger deploy (former Q4)

**Decision:** **No.** Ordinary publishing after `main` moves must remain automatic.

### Credit target (former Q5)

**Decision:** **Qualitative for now**—enough that the two burn patterns clearly improve. No numeric budget in this iteration.

### Release-please previews (former Q6)

**Decision (implied by preview policy):** Release PRs do **not** need automatic Deploy Previews; they follow the same manual opt-in path.

### Suggested improvements

**Decision:** **Accept all** six previously listed suggestions; they are now Functional Requirements (items 3–9 and related acceptance criteria).

## Change log

- **15 December 2026 (America/Edmonton), initial.** Spec written from issue #321; open questions listed; six suggested improvements proposed.
- **15 December 2026 (America/Edmonton), stakeholder answers.** Deploy Previews → manual/opt-in; production stays automatic (no manual Trigger deploy); consequential updates → any `main` merge by default, with non-consequential (e.g. formatting) allowed to wait; credit target → qualitative; release PRs follow opt-in previews; all six suggested improvements accepted into Functional Requirements. Expanded production coalescing choices (A/B/C) and “what must go live” option table for planning.
- **15 December 2026 (America/Edmonton), coalescing choice.** Stakeholder chose **C** (path/commit ignore only, no time debounce). Functional Requirements, acceptance criteria, and decision context updated; **A**/**B** marked out of scope for this iteration. Remaining open (non-blocking): exact non-consequential allow-list details for planning to propose.
- **15 December 2026 (America/Edmonton), billing.** Stakeholder confirmed Legacy **build-minutes** plan (not credit-based). Assumption 7 added so planning/docs treat preview opt-in and production skip as dual minute-savers.
