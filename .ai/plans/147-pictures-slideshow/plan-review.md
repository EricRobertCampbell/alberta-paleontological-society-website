# Plan Review

## Blocking Issues

None. Requirements are complete; findings match the repo (no reusable slideshow today; field-trip page is inline data; Vitest covers utilities only; Reveal/modal are correctly out of scope).

## Important Issues

1. **Multi-instance script init.** The plan correctly calls for `data-*` roots. Implementation must not use a single hardcoded element id, or only the first trip’s player will work.
2. **Single-slide UX.** With four one-picture trips, prev/next must be hidden or disabled and autoplay must not spin no-ops. The checklist mentions guards; the component acceptance path should treat this as first-class, not an afterthought.
3. **Transition lock.** Plan mentions syncing durations; implementers should also ignore or queue advances while a transition is in progress so dots cannot desync under rapid clicks (requirements edge case).

## Generalization Opportunities

### Recommended

None beyond what the plan already does (props-driven reusable component + structured content). That is the right level of reuse for the requirement.

### Not Recommended

- A general media carousel library or CMS.
- Refactoring fossil-sorting modal to share this component in the same delivery (out of scope; different interaction model).

## Questions

None blocking. Defaults in `decisions.md` (fade default, autoplay off under reduced motion, full-size static fallback) are acceptable.

## Suggested Changes

1. In the component checklist item, explicitly call out: hide/disable next/prev for `pictures.length <= 1`, and do not start autoplay when length < 2.
2. Document in verification that reverse end-mode can be smoke-tested by temporarily setting `endMode="reverse"` on one multi-slide set (or via unit tests only until a trip has 2+ photos — unit tests are sufficient for reverse until then).

## Missing Tests

Covered in checklist for pure utilities. No Medium gap for component DOM tests given repo conventions. Unit tests for reverse are required because the live page currently has no multi-slide trip.

## Positive Findings

- Clear separation of pure logic vs Astro vs content.
- Aligns with fossilFriday alt model and fossilSorting JSON loader pattern.
- Explicitly avoids Reveal.js and undefined gallery colour tokens.
- Static fallback grouping matches stakeholder C1.
- Security note against rendering content as HTML.

## Recommendation

approve
