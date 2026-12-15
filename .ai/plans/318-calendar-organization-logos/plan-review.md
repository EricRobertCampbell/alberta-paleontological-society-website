# Plan Review

## Blocking Issues

None.

## Important Issues

None. The aspect cap was corrected from 2.5 to 3 before this review, because the Tyrrell dinosaur’s dark pixels measure about 2.57:1. A 2.5 cap would have failed a correct crop.

## Generalization Opportunities

### Recommended

None. The host-logo map and the two call sites already share one lookup. A new logo component would not remove duplication.

### Not Recommended

A per-chip light/dark swap, or a general image-cropping pipeline for every logo on the site. The requirements ask for one version per host, and only four files need a picture taken out of a wordmark.

## Questions

None.

## Suggested Changes

None required. Keep the contrast rule on the darkest opaque pixels so the U of A crest, which is dark drawing on a white field, still passes.

## Missing Tests

The day-cell markup is not a Vitest target. Forgetting the visually hidden host string would not fail `filters.test.ts`. The checklist covers that with a rendered calendar page. That is enough for this change. The behaviour that can regress in logic (which path, which label, which files count as visible) sits next to `filters.ts`.

## Positive Findings

The plan leaves `aps-logo.gif` alone, so the header and favicon stay put. It keeps one map, so the chip and the event card cannot drift. The contrast metric matches the actual bug instead of flagging every logo that has a white background. The RAM crop is specified as the red pixels, so a rectangular crop cannot keep the white letters.

## Recommendation

approve
