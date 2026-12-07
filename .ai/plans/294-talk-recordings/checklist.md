## Tests

- [ ] Add failing Vitest coverage for `getTalkRecordings` / `filterTalkRecordings` (collect from event→talk, newest-first sort, `q`, date bounds, inverted empty, missing fields, multi-talk shared video)

## Utilities

- [ ] Implement `src/utility/talkRecordings.ts` until tests pass
- [ ] Reuse `getStartDate`, `extractReferenceId`, `getYouTubeEmbedUrl` / fail-closed embed behaviour

## UI

- [ ] Add channel link (+ accessible iframe title with speaker) on `Talk.astro`
- [ ] Add `TalkRecordingCard` (or equivalent) with title, date, speaker, parent stable link, channel link, click-to-load iframe
- [ ] Add `/events/monthlymeetings/recordings` SSR page with GET filters, count, empty state
- [ ] Link channel + recordings from `monthlymeetings.astro`
- [ ] Add Events nav item “Talk Recordings”

## Content

- [ ] Convert January 2026 into three Talks sharing `buYbvmKUaq8`; update event `talks:`
- [ ] Audit APS YouTube channel and backfill matching monthly-meeting talks with Talk files + `youtubeLink`
- [ ] Move abstract/bio onto Talk bodies for converted/backfilled talks where search would otherwise miss them (including Oct 2025 when practical)
- [ ] Skip ambiguous or symposium-only videos without a matching Talk-bearing event

## Verification

- [ ] Run `npm run test`
- [ ] Run `npm run build`
- [ ] Spot-check recordings page filters and a stable event with embeds

## Delivery

- [ ] Commit on `cursor/iss-294-talk-recordings-12a7` and update the pull request into `main` (`Closes #294`). Do not merge it.
