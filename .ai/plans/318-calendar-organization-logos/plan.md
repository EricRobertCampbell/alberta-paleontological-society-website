# Plan

Status: Done

Approved 13 December 2026 by /runthrough-feature after a non-blocking plan review (`plan-review.md`).

## Objective

Show a recognizable host mark on calendar chips and on event cards, drop the wordmark where a separate picture exists, name the host on the chip without relying on the image, and fail an automated check when a mapped mark is near-white on the tan external chip.

## Scope

Requirements in `.ai/requirements/318-calendar-organization-logos.md`.

## Out of scope

Header, favicon, social, and interstitial logos. New logos for unmapped hosts. Chip colors, event types, and the `1rem` square. Lettering inside the APS seal, the two university crests, and the Tumbler Ridge badge. The event card’s “hosted by” sentence. Calendar legend, layout, and titles.

## Architectural approach

Keep one host-logo map in `src/utility/filters.ts`. Point the four wordmark hosts at new picture-only files under `public/logos/hosts/`. Leave the original lockups in place so the header GIF and the source art stay recoverable. The day cell and `Event.astro` already share `getHostLogoLocation`, so both surfaces pick up the new files.

Add `calendarHostLabel` beside that function. It returns the host string, or `APS` when the host is missing or blank. The day cell appends that label in visually hidden text inside the existing chip link (or the non-link chip), after the title, so the accessible name is the title plus the host. The logo stays `alt=""` because the name is now in text. The clip rule lives on the day cell. `search.css` is not loaded on the calendar.

Add `hostLogoMarkIsVisibleOnExternalChip` next to the map. It rasterizes the file with `sharp` and fails when the darkest opaque pixels are still near-white. Marks that already have dark or saturated artwork, including a white field with dark drawing, pass. Vitest calls it for every distinct path the map returns.

## Affected areas

- Calendar day chips on `/events/calendar`
- Event cards that show a host logo, including the list under the calendar
- `src/utility/filters.ts` and a new adjacent test

## Affected files and modules

- `src/utility/filters.ts`
- `src/utility/filters.test.ts` (new)
- `src/utility/hostLogoContrast.ts` (new) — raster check, called by the test
- `src/utility/hostLogoContrast.test.ts` (new) — or fold the check tests into `filters.test.ts` if that stays clearer. Prefer one suite, `filters.test.ts`, and keep the raster helper in `hostLogoContrast.ts` so `filters.ts` does not import `sharp`.
- `src/components/EventCalendar/EventCalendarDayCell.astro`
- `public/logos/hosts/pjcdm-troodon.png`
- `public/logos/hosts/devils-coulee-icon.png`
- `public/logos/hosts/ram-mammoth.png`
- `public/logos/hosts/tyrrell-dinosaur.png`
- Generated `/_opt` metadata for those four files, from `npm run generate-optimized-images`

## Content / schema changes

None.

## API changes

None.

## UI changes

Calendar chips keep the logo square and the title. Picture-only marks fill that square instead of a wide wordmark. A visually hidden “Hosted by …” follows the title. Event cards show the new image at the existing `5rem` size. No new control and no change to where the chip links.

Picture files:

- Currie: troodon only, filled near-black, cropped off the museum name.
- Devil's Coulee: the circular icon only, near-white pixels recolored near-black.
- RAM: the red mammoth only, taken from the red pixels so the white letters are not in the crop.
- Tyrrell: the dinosaur only, cropped above the wordmark. A white field behind the black dinosaur is acceptable.

## Utility changes

- `calendarHostLabel({ host })`
- `hostLogoMarkIsVisibleOnExternalChip(sitePath)` using the darkest opaque pixels, not the share of white background.

## Testing strategy

TDD, failing tests first, adjacent to the utility:

1. `calendarHostLabel` returns the host, and returns `APS` for a missing or blank host.
2. `getHostLogoLocation` for the four wordmark hosts returns the new picture paths. Both Tyrrell names return the same path. APS still returns `aps-logo.gif`. An unmapped host returns `''`.
3. Each mapped file passes `hostLogoMarkIsVisibleOnExternalChip`. A fixture that is solid near-white fails it.
4. The four picture files are less than 3 times as wide as they are tall, so a leftover wordmark cannot pass as a thin strip. The Tyrrell dinosaur measures about 2.57:1, so a 2.5 cap would reject a correct crop.

Then add the assets and the day-cell text. `npm run test` and `npm run build`. Open `/events/calendar` for a month with a Currie event, a Devil's Coulee event, a RAM event, and a Tyrrell event, and confirm the image and the host text in the rendered chip.

## Migration and backwards compatibility

Old logo URLs remain on disk. Only the map changes which URL the site shows. Header and favicon keep `aps-logo.gif`.

## Security considerations

Logo paths stay site-rooted constants. No user-supplied path. Host text is rendered as Astro text, not `set:html`.

## Deployment considerations

No timezone change. New files under `public/logos/` are logos to the image optimizer. Run `generate-optimized-images` so `/_opt` metadata exists before build CI rewrites it.

## Relevant ADRs and architecture docs

`readme/adr/0001-release-please.md` only affects the commit type (`fix` for this behaviour change). `readme/architecture/event-dates-and-timezones.md` does not apply. No new ADR: this does not change a documented invariant.

## Revisions

### 13 December 2026

The `1rem` logo rule in the day cell did not reach `ProgressiveImage`, because scoped Astro styles stop at the child component. Production already had the same gap: the live December calendar’s `<img class="event-calendar-logo">` has no `data-astro-cid`, so the scoped rule never applied and raster logos drew at their intrinsic size. The event card already uses `:global(.event-host-logo)` for the same reason. The day cell now uses `:global(.event-calendar-logo)`. The square stays `1rem`; it is not enlarged.

The Currie source art is a white plate with the skeleton cut out. Recoloring the opaque pixels would have drawn a dark square. The picture file inverts that plate so the skeleton strokes are the dark mark.

## Open questions

None. Runthrough decisions are in `decisions.md`.

## Assumptions

Same as the requirements file. The contrast check uses “darkest opaque pixels are near-white” so white-field crests still pass. See `decisions.md`.
