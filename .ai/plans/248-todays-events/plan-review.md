# Plan Review

## Blocking Issues

None.

## Important Issues

1. **Component prop shape.** The plan names “pass the filtered list” but should state that items are the `withRegistrationDeadlines` list-item shape (`remarkPluginFrontmatter`, `Content`, `anchorId`, `sourceSlug`, `sourceTitle`, `isRegistrationDeadline`) so `TodaysEvents` can forward the same props pages already pass to `Event`. Without that, implementers may drop deadline props.

2. **Home data pipeline.** Findings note the Next Event time filter must not gate today. The checklist should explicitly say: build APS + `withRegistrationDeadlines` once (or reuse that pool) for today, and keep the existing Next Event candidate filter separate. As written, a hurried implementer could pass `nextEvent`’s prefiltered upcoming-by-instant list into today and miss in-progress multi-day events.

## Generalization Opportunities

### Recommended

None beyond what the plan already does (shared overlap helper + shared component). Using `eventOverlapsDate` inside the API’s private range helper is optional and not required for this feature.

### Not Recommended

- A generic “event listing section” framework for upcoming/past/today.
- Adding type/host filter props to `TodaysEvents` for hypothetical reuse.
- Changing **Next Event** to prefer today.

## Questions

None that block implementation. Requirements answers are already reflected in the plan.

## Suggested Changes

1. In `plan.md` / `checklist.md`, name the list-item fields `TodaysEvents` must forward to `Event`.
2. In `checklist.md`, split the home task: APS + deadlines pool for today vs unchanged Next Event filter.
3. In tests, include a fixture whose frontmatter dates look like a derived deadline day (same start/end calendar date, arbitrary title) so deadline-day overlap is locked without importing `registrationDeadline`.

## Missing Tests

- Overlap helper cases in the plan are sufficient for Medium+ regression risk.
- Optional: one filter test with two items where only one overlaps — already implied by “filter helper returns only overlapping items.”
- No page-level Astro tests expected (matches repo practice).

## Positive Findings

- Aligns with resolved requirements (keep Next Event, keep upcoming duplicates, include deadline entries via existing `withRegistrationDeadlines`).
- Correctly replaces the broken client `TodaysEvents` instead of enabling it.
- Puts overlap next to `getStartDate`/`getEndDate` rather than inventing a parallel date stack.
- TDD order in the checklist is correct.
- Scope stays off API/schema/symposium.

## Recommendation

approve

Fix the two Important Issues in the plan/checklist as small edits, then implement. No re-run of `/plan-feature` needed.
