# Verification

13 December 2026, America/Edmonton.

## Tests

`npx vitest run src/utility/filters.test.ts` failed first because `./hostLogoContrast` did not exist yet. After the module, the map, and the picture files, the same file passed (6 tests). A later run also checks that `public/logos/pjcdm-logo.svg` is at least 3 times as wide as it is tall. That run passed.

`npx vitest run` (one shot, excluding `.commitlintrc.test.ts`) passed: 18 files, 184 tests.

`.commitlintrc.test.ts` fails in this environment while `@commitlint/load` starts ts-node: `state.conditions.includes is not a function`. The stack is inside TypeScript’s module resolver, not the logo change. The workflow’s test job is commented out. Not treated as a regression of this change.

## Build

`npm run build` completed. `generate-optimized-images` generated the four new logos and skipped 313 existing files. Astro build completed. The `:global()` logo rule was added after that build and checked in the dev server, which is the same component CSS the build emits.

## Rendered calendar

Dev server at `http://127.0.0.1:4321`.

| Month         | What was checked                                                                                                                                                                                                                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| December 2026 | Currie chips use `/logos/hosts/pjcdm-troodon.png` and “Hosted by Philip J. Currie Dinosaur Museum”. APS meeting and fossil-sorting chips use `/logos/aps-logo.gif` and “Hosted by APS”. Event cards still say “External - hosted by Philip J. Currie Dinosaur Museum” and use the same troodon file. |
| March 2026    | RAM chips use `ram-mammoth.png` and “Hosted by Royal Alberta Museum”. Tyrrell chips use `tyrrell-dinosaur.png` and “Hosted by Royal Tyrrell Museum of Palaeontology”.                                                                                                                                |
| July 2026     | Devil’s Coulee uses `devils-coulee-icon.png` and “Hosted by Devil's Coulee Dinosaur Heritage Museum”. Dino Day (Devil’s Coulee and Legend Art Gallery) has no logo and still has “Hosted by Devil's Coulee Dinosaur Heritage Museum & Legend Art Gallery”.                                           |
| November 2026 | The 29 November registration-deadline chip uses the Tumbler Ridge logo and “Hosted by Tumbler Ridge Museum”.                                                                                                                                                                                         |

Logo `alt` stays empty. Computed size of `.event-calendar-logo` is 16×16 px on desktop (1280) and on a 390 px viewport. Screenshots of the December, March, and July chips show a dark troodon, a red mammoth, a black dinosaur, a dark circular icon, the APS seal on the blue meeting chip, and no logo on Dino Day. The original wordmark files are not referenced by those chips.

## 15 December 2026

`npx vitest run src/utility/filters.test.ts` passed (7 tests), including the restored mammoth aspect and transparent pixels in the two university files. `generate-optimized-images` rewrote the RAM derivatives and added the two crests.

March 2026 on the dev server: the RAM event card shows the full mammoth (hindquarters included) at `object-fit: contain` inside the 5rem box. The University of Alberta and University of Saskatchewan cards show the crests on the tan page with no white or black field. The calendar chips for those three hosts use the same files at 16×16 px.
