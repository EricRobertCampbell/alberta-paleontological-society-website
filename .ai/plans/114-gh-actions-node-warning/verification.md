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

Verified on [run 47156322841](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/actions/runs/47156322841) (commit `840d61e`):

- [x] **Tests and Lint** succeeded
- [x] Check-run annotations were empty (no Node action-runtime deprecation annotation)
- [x] Install Node step reported `node: v22.23.5` with `node-version: 22`
- [x] Job used `actions/checkout@v5` and `actions/setup-node@v5`

Note: the prettier bot push (`434fa3a`) produced a follow-up workflow run with conclusion `action_required` and no jobs (GitHub waiting for approval on a bot-triggered PR synchronize). That is existing push-on-PR behaviour, not a regression of the Node pin fix. The human-triggered run on `840d61e` is the verification evidence.

## Post-merge

- [ ] First **Release** run on `main` has no Node action-runtime deprecation annotation for release-please
