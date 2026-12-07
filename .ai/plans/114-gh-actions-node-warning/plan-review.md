# Plan Review

## Blocking Issues

None.

## Important Issues

1. **Release verification only after merge.** The plan correctly notes that **Release** runs on `main` only. Implementation should still confirm `@v5` declares `node24` locally before merge; full annotation clearance is post-merge. This is acceptable for #114 and should stay explicit in `verification.md`.

2. **Pinned push-action SHA is not a release tag.** `@v1.3.0` would reintroduce Node 20 warnings, so a master commit SHA is the right tradeoff. Call out in the PR description that the pin may need a later bump when the action publishes a Node 24 tag.

## Generalization Opportunities

### Recommended

None. Workflow pin bumps should stay local to the YAML files.

### Not Recommended

- A shared “actions version catalog” or reusable workflow for two short files — more machinery than this repo needs for two workflows.
- Rewriting prettier auto-commit to a first-party `git push` in the same change — useful later, but larger than needed once the SHA pin clears the warning.

## Questions

None that block implementation. Requirements open questions are already closed.

## Suggested Changes

1. In `verification.md` during implement, paste the `runs.using: node24` evidence for release-please `@v5` and the PR job annotation result.
2. Optionally leave a one-line comment above the push-action pin noting why it is a SHA (tagged `v1.3.0` is still node20). Not required.

## Missing Tests

None at Medium or above. There is no application module under change; Vitest cannot assert GitHub Actions annotations. CI on the implementation PR is the right verification.

## Positive Findings

- Root cause and current Node 20 annotations are grounded in real runs.
- Action runtime matrix correctly avoids `@v4` pins that still declare node20.
- Scope matches the requirements (Release included, Node 22 included, Netlify/#297 excluded).
- ADR update is correctly identified as part of the change.

## Recommendation

approve
