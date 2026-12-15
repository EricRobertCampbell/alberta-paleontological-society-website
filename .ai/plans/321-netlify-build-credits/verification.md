# Verification — #321 Netlify build credit burn

## Commands

| Command                                                      | Result                                                                                                                                                                        | When             |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `npx vitest --run scripts/netlify-ignore-production.test.ts` | Pass (9 tests)                                                                                                                                                                | 15 December 2026 |
| `npx vitest --run`                                           | 207 passed; 1 failed in `.commitlintrc.test.ts` (`state.conditions.includes is not a function` via ts-node/typescript) — pre-existing / environment, unrelated to this change | 15 December 2026 |
| `npm run build`                                              | Pass                                                                                                                                                                          | 15 December 2026 |

## Manual / post-merge

- [ ] Maintainer: disable Deploy Previews in Netlify UI for `proposed-aps` if still enabled
- [ ] After merge: confirm a formatting-only or docs-only `main` push shows a cancelled/skipped production deploy and does not add build minutes
- [ ] After merge: confirm a consequential `feat`/`fix`/`content` merge still production-deploys
- [ ] Spot-check: opening a PR does not start a successful Deploy Preview build
