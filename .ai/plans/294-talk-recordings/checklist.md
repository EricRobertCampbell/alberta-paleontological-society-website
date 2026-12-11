## Tests

- [x] Add failing Vitest coverage for `getTalkRecordings` / `filterTalkRecordings` (collect from event→talk, newest-first sort, `q`, date bounds, inverted empty, missing fields, multi-talk shared video)
- [x] Add invalid `youtubeLink` exclusion coverage

## Utilities

- [x] Implement `src/utility/talkRecordings.ts` until tests pass
- [x] Reuse `getStartDate`, `extractReferenceId`, `getYouTubeEmbedUrl` / fail-closed embed behaviour

## UI

- [x] Add channel link (+ accessible iframe title with speaker) on `Talk.astro`
- [x] Add `TalkRecordingCard` (or equivalent) with title, date, speaker, parent stable link, channel link, click-to-load iframe
- [x] Add `/events/monthlymeetings/recordings` SSR page with GET filters, count, empty state
- [x] Link channel + recordings from `monthlymeetings.astro`
- [x] Add Events nav item “Talk Recordings”

## Content

- [x] Convert January 2026 into three Talks sharing `buYbvmKUaq8`; update event `talks:`
- [x] Audit APS YouTube channel and backfill matching monthly-meeting talks with Talk files + `youtubeLink`
- [x] Move abstract/bio onto Talk bodies for converted/backfilled talks where search would otherwise miss them (including Oct 2025 when practical)
- [x] Skip ambiguous or symposium-only videos without a matching Talk-bearing event
- [x] Restore separate bio PDF links lost in conversion (Kirkland, Hall, Therrien)

## Verification

- [x] Run `npm run test`
- [x] Run `npm run build`
- [x] Spot-check recordings page filters via HTTP (dev server)

## Delivery

- [x] Commit on `cursor/iss-294-talk-recordings-12a7` and update the pull request into `main` (`Closes #294`). Do not merge it.
