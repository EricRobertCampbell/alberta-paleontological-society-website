# Plan Review

## Blocking Issues

None.

## Important Issues

1. **ICS identity and filename.** The plan builds an ICS string but does not say how `UID` / `FILENAME` are chosen. Implementation should use a stable `UID` derived from the event slug (or content id) and a sensible download name such as `{slug}.ics`, so re-imports do not multiply anonymous events unnecessarily. This does not change the approach.

2. **How iCal download works in SSR Astro.** Prefer a progressive enhancement that still works without a heavy client island: for example an `<a download>` whose `href` is a `data:text/calendar` URI built at render time for typical bodies, or a tiny inline script that creates a Blob on click. Document the chosen mechanism in `verification.md`. Avoid adding a React/Vue island solely for this.

3. **Deadline cards and `bodyMarkdown`.** Pages must pass body only for real events; deadline list items from `withRegistrationDeadlines` may lack `bodyMarkdown`. `Event.astro` must treat the prop as optional and still hide actions via `isRegistrationDeadline` even if a body were present.

## Generalization Opportunities

### Recommended

None beyond the plan’s optional shared `{ ...rendered, slug, id, bodyMarkdown }` mapper. That mapper is warranted only if it stays a few lines and is reused by every event page; do not invent a rendering framework.

### Not Recommended

- A calendar-export plugin system or subscribed webcal feed “for later.”
- Changing the events REST API for this UI feature.

## Questions

None blocking. Past-label wording is already decided in `decisions.md`.

## Suggested Changes

1. In implementation notes / `verification.md`, record ICS `UID` and download filename rules.
2. Prefer no new UI framework dependency for the download click.
3. Keep `bodyMarkdown` optional on `Event.astro`.

## Missing Tests

The planned Vitest matrix covers the behaviour that can hide regressions (exportability, description, timed offsets, all-day exclusive end, markdown links). No Medium gap identified. UI gating for `isRegistrationDeadline` is markup-conditional; browser spot-check in the checklist is enough unless a pure helper `shouldShowCalendarActions({ isRegistrationDeadline, frontmatter })` is extracted — if extracted, unit-test it.

## Positive Findings

- Requirements are complete and mapped into scope/out-of-scope.
- Utility-first design matches timezone risk and existing Vitest layout.
- Correctly keeps day-grid chips and deadline cards out of the button UI.
- Avoids overloading display formatters for machine calendar formats.
- TDD order is explicit in the checklist.

## Recommendation

approve
