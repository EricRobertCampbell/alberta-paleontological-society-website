# Plan Review

## Blocking Issues

None.

## Important Issues

1. **Billing wording in `decisions.md` §2** still says a mistaken build “only costs credits.” Stakeholder confirmed build-minutes billing; implementation docs should say minutes. Non-blocking for the approach; fix while implementing.

2. **Manual preview depends on Netlify allowing a one-off branch deploy.** The plan assumes Trigger deploy → Deploy a branch works when Deploy Previews are disabled. That is standard Netlify behaviour; still call it out in the architecture note so maintainers know to use **branch deploy**, not “retry Deploy Preview.”

3. **Squash merges rewrite commit subjects.** A formatting-only PR squash-merged as `chore: tidy` will **not** match the exact subject skip and will production-build unless paths are allow-listed (they usually are not). Acceptable under option C; document so agents keep the exact CI subject when landing formatting-only, or accept one build.

## Generalization Opportunities

### Recommended

None. A single dependency-free ignore script next to other `scripts/` tools fits the repo; no shared utility exists for Netlify ignore logic.

### Not Recommended

- Label-gated Deploy Previews or a GitHub App integration — more moving parts than the stakeholder asked for.
- Debounce / build-latest for consequential bursts — explicitly out of scope (option C).
- Skipping all `chore:` / `docs:` commits by conventional-commit type — too easy to skip a consequential `chore` (deps, Netlify config).

## Questions

None blocking. Allow-list is decided in `decisions.md`.

## Suggested Changes

1. While implementing, fix “credits” → “build minutes” in decision §2 and in user-facing architecture prose.
2. Architecture note should state: team is on a build-minutes plan; ignored builds should not consume minutes; automatic Deploy Previews must stay off.
3. Keep checklist human step: disable Deploy Previews in the Netlify UI for `proposed-aps`.

## Missing Tests

Plan already requires adjacent Vitest for skip/build decisions (formatting subjects, allow-list-only, site path, mixed, missing refs). That covers regression risk for the only behavioural logic. No Medium gap beyond executing that checklist.

## Positive Findings

- Matches locked requirements (opt-in previews, automatic consequential production, option C).
- Durable in-repo ignore for Deploy Previews so CI format pushes cannot re-burn minutes.
- Fail-open production ignore is the right safety bias.
- Allow-list stays docs/tooling-only; formatting uses exact subjects rather than path-skipping `src/`.
- Billing correction (build minutes) is already reflected in findings/plan assumptions.

## Recommendation

approve
