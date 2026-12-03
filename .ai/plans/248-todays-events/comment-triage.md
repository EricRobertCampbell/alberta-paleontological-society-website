# Comment triage — 248 today’s events

Source: `/code-review` after implementation (2026-12-03).

## Reviews run

- general-review
- frontend-review
- accessibility-review
- content-review (utility changes)
- testing-review

## Reviews skipped

- api-review — no API changes
- security-review — no new HTML sinks, URL construction, or input validation beyond existing `Event` cards

## Consolidated findings

### 1. TodaysEventItem uses loose `any` fields

- **Severity:** Low (S4)
- **Likelihood:** L3 — does not change runtime behaviour
- **Effort:** E1
- **Location:** `src/components/TodaysEvents.astro`
- **Problem:** Props are typed with `any` instead of `RegistrationDeadlineListItem` / `EventFrontmatter`.
- **Recommendation:** ignore — matches surrounding page patterns; tightening types is polish.

### 2. Redundant end-date fallback in `eventOverlapsDate`

- **Severity:** Low (S4)
- **Likelihood:** L3
- **Effort:** E1
- **Location:** `src/utility/eventSorting.ts` (`getEndDate(...) || startDate`)
- **Problem:** `getEndDate` already falls back to the start date when end is missing.
- **Recommendation:** ignore — harmless clarity.

## Summary

| Id | Recommendation |
| -- | -------------- |
| 1  | ignore         |
| 2  | ignore         |

No **address** or **band-aid** items. No blocking findings.

## Counts

- Critical / High / Medium: none
- Low: 1, 2
- Blocking: none
