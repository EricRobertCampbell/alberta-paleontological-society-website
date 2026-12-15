# Checklist

## Tests

- [x] Add failing Vitest coverage in `src/utility/filters.test.ts` for `calendarHostLabel`, the picture-only logo paths, Tyrrell sharing one path, APS still using `aps-logo.gif`, and an unmapped host returning no logo.
- [x] Add a failing contrast check: every mapped host logo passes, and a near-white fixture fails. Assert the four picture files are less than 3 times as wide as they are tall.

## Assets

- [x] Add the Currie troodon, Devil's Coulee icon, RAM mammoth, and Tyrrell dinosaur under `public/logos/hosts/`, and point `HOST_LOGO_MAP` at them.
- [x] Generate `/_opt` metadata for the new logo files.

## UI

- [x] On each calendar chip, include visually hidden “Hosted by …” using `calendarHostLabel`, without changing the link target or the logo `alt`.
- [x] Apply the existing `1rem` logo rule with `:global()`, because scoped styles do not reach `ProgressiveImage`. Found when the new rasters rendered at intrinsic size.

## Verification

- [x] Confirm the new tests failed before the assets and label existed, then passed.
- [x] Run `npm run test` and `npm run build`.
- [x] Render calendar months that include Currie, Devil's Coulee, RAM, and Tyrrell events and confirm the picture and the host text.

## Delivery

- [x] Commit on `cursor/iss-318-calendar-org-logos-ac64` and update the pull request into `main`. Do not merge it.
