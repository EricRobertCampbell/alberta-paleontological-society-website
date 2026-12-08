# Verification — 25 optimize pictures

## Commands

```text
npm run test -- --run
# 10 files / 112 tests passed (2026-12-03)

npm run generate-optimized-images
# Generated/skipped all sources; failed 0

npm run build
# generate-optimized-images + astro build Complete! (Unified markdown processor)
```

## Notes

- First generate pass required adaptive downscale for a handful of noisy photos to meet ≤200 KB WebP.
- Astro 7 default Sätteri rejected top-level `rehypePlugins`; switched to `unified()` processor.
- `public/_opt/` is committed; generate skip-if-fresh; PR CI commits updated derivatives back to the head branch.
