# Verification — #114 GH Actions Node deprecation

## Pre-merge (local)

Confirmed `runs.using` for pins used in this change (3 December 2026):

| Action                             | Ref                                        | `runs.using` |
| ---------------------------------- | ------------------------------------------ | ------------ |
| `actions/checkout`                 | `v5`                                       | `node24`     |
| `actions/setup-node`               | `v5`                                       | `node24`     |
| `googleapis/release-please-action` | `v5`                                       | `node24`     |
| `ad-m/github-push-action`          | `7fba72704ad2db819788db8f2d9e7d1dfbebe089` | `node24`     |

No Vitest suite applies to workflow YAML.

## CI on implementation PR

- [ ] **Tests and Lint** succeeds
- [ ] No Node action-runtime deprecation annotation naming checkout / setup-node / push-action
- [ ] Install Node step reports Node.js 22.x

## Post-merge

- [ ] First **Release** run on `main` has no Node action-runtime deprecation annotation for release-please
