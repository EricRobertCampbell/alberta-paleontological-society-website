# Comment triage

## Summary

- Address: none
- Band-aid: none
- Defer: none
- Ignore: none

## Items

Code review of the calendar host-logo diff found no actionable defects.

Reviews run: general, frontend, accessibility, content, testing.

Skipped: API (no route change). Security (logo paths are constants, host text is Astro text, no new URL or HTML sink).

Architecture: `readme/architecture/event-dates-and-timezones.md` does not match these paths. ADR `0001-release-please.md` is satisfied by the `fix` commit.

The day-cell host string is covered by the rendered calendar check in `verification.md`. Vitest covers `calendarHostLabel`, the map, contrast, and aspect ratio, which is where a regression can hide.
