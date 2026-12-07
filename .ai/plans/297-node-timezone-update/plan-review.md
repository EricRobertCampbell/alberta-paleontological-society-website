# Plan Review

## Blocking Issues

None.

## Important Issues

1. **`actions/setup-node@v1` is obsolete.** The lint workflow still pins v1. While changing the Node version on that job, bump to a current `setup-node` major (v4) so `node-version-file` works reliably. Small, same-file change; include it in the checklist.

2. **Functions inheritance is the main residual risk.** The plan correctly notes `AWS_LAMBDA_JS_RUNTIME` cannot live in `netlify.toml`. Acceptance criterion “Netlify SSR/functions run Node with tzdata 2026c+” may need a post-deploy smoke check of the Nov 2026 meeting time on production/preview. Call that out in verification / PR description; do not block coding on UI access.

## Generalization Opportunities

### Recommended

None. Simplifying to native `America/Edmonton` formatting is the right reduction of special-case code.

### Not Recommended

Do not build a general “timezone data polyfill” framework or keep the band-aid behind a feature flag. Requirements say remove it once Node is current.

## Questions

None that block implementation. Node 22 choice is consistent with stakeholder “I don’t care” and findings.

## Suggested Changes

1. Add checklist item: upgrade `actions/setup-node` to v4 when retargeting Node.
2. In verification / delivery: note preview or production check that the Nov 2026 meeting still shows 7:30 p.m. after deploy.

## Missing Tests

None material. Keeping the two `generateEventDateTimeString` regressions plus a tzdata floor assert covers the behaviour and the deploy pin. No Medium gap: a missing offset-probe test would only reintroduce band-aid complexity.

## Positive Findings

- Requirements mapped 1:1 into scope.
- Clear delete list for band-aid helpers.
- Netlify constraint on `AWS_LAMBDA_JS_RUNTIME` is correctly understood.
- Architecture doc fills a named gap instead of inventing an ADR for a pin + deletion.

## Recommendation

approve
