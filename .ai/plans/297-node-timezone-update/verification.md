# Verification — 297 Node timezone update

## Commands

| Command                                               | Result                             | When                   |
| ----------------------------------------------------- | ---------------------------------- | ---------------------- |
| `npm run test -- --run src/utility/functions.test.ts` | Pass (3 tests)                     | After band-aid removal |
| `npm run test -- --run`                               | Pass                               | Before PR              |
| `npm run build`                                       | Pass                               | Before PR              |
| `node -p process.versions.tz`                         | `2026e` (local agent Node 22.23.5) | Before PR              |

## Notes

- Nov 2026 / winter 2025 display regressions still assert 7:30 p.m.
- Tzdata floor assert requires `process.versions.tz >= '2026c'`.
- Post-deploy: confirm Netlify preview shows Nov 2026 meeting at 7:30–9:00 p.m.; if SSR is wrong, set `AWS_LAMBDA_JS_RUNTIME=nodejs22.x` in Netlify UI.
