# Requirements

## Objective

Contributors can commit content-only changes with the Conventional Commit type `content`, and that type is accepted by commitlint the same way the project already treats it for releases: like a fix (patch), not like a feature (minor).

## Background

This repository enforces Conventional Commits with commitlint through the Husky `commit-msg` hook (`.husky/commit-msg`). The commitlint config (`.commitlintrc`) currently only extends `@commitlint/config-conventional`, whose default `type-enum` allows: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, and `test`. It does not allow `content`.

Meanwhile, the rest of the project already assumes a `content` type exists:

- `README.md` lists `content: add october field trip` as a valid example and states that `fix` and `content` bump the patch version while `feat` bumps the minor version.
- ADR 0001 and the implement-feature skill say the same release rules.
- `release-please-config.json` already maps `content` to a “Content” changelog section.
- Recent history and `CHANGELOG.md` already contain many `content:` commits and “Content” release notes that opened patch releases (for example 1.223.1, 1.223.2, and 1.223.3).

Affected workflows are contributor and agent commit workflows for events, bulletins, announcements, and other site content under the content collections and related static assets. Public site visitors are not affected.

Issue: [#118](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/118).

## Root Cause

Reproduced by piping `content: add october field trip` into the local commitlint binary against the current `.commitlintrc`. Commitlint fails with:

`type must be one of [build, chore, ci, docs, feat, fix, perf, refactor, revert, style, test] [type-enum]`

The same messages with `fix:` and `feat:` pass. The failure is caused by `.commitlintrc` extending `@commitlint/config-conventional` without adding `content` to the allowed type enum. Release-please and the docs already recognize `content`; only commitlint rejects it.

## Functional Requirements

1. **Requested.** Commit messages that use the type `content` are accepted by commitlint.
2. **Requested.** A `content` commit behaves like a `fix` for versioning, not like a `feat`: it opens a patch release, not a minor release. Existing release-please Content-section and patch behaviour already satisfies this; keep that behaviour and make the patch level explicit in the release-please configuration so it cannot regress if defaults change.
3. **Requested.** An automated check proves that `content:` passes commitlint and that an unknown type still fails, so the allowed type list cannot silently drift from the README and release-please config.
4. **Requested.** The commit-conventions docs state that content-only work should use `content` rather than `feat` or `chore`.
5. **Implied.** The existing Conventional Commit types already allowed by the project remain accepted.
6. **Implied.** A `content` commit continues to appear in the release changelog under a Content section, as release-please already does today.
7. **Implied.** A `BREAKING CHANGE` footer on a `content` commit still opens a major release, the same rule that already applies to other release-opening types.
8. **Implied.** Commit messages that are not among the allowed types, including mistyped variants of `content`, continue to be rejected by commitlint.
9. **Implied.** No other custom Conventional Commit types are added for this issue; `content` is the only addition.

## Non-functional Requirements

1. Contributors who have the Husky `commit-msg` hook installed can create a `content:` commit without bypassing the hook.
2. The documented commit examples that use `content:` remain valid against the enforced commitlint rules.

## Business Rules

1. `content` is the Conventional Commit type for adding or updating site content (events, bulletins, announcements, and similar content-collection or content-asset changes) without a product feature or bug fix.
2. `content` opens a patch release, matching `fix`.
3. `feat` remains the only ordinary type that opens a minor release.
4. Types that do not open a release today (`chore`, `docs`, and the other non-release types already documented) keep that behaviour.
5. Content-only work uses `content`, not `feat` or `chore`.

## Acceptance Criteria

1. `content: add october field trip` passes commitlint.
2. `content(events): add october field trip` passes commitlint when a scope is present.
3. `fix: update october meeting interstitial` still passes commitlint.
4. `feat: add symposium page` still passes commitlint.
5. An unknown type such as `contnt: add october field trip` still fails commitlint.
6. A release that contains only `content` commits, and no `feat` or breaking change, is a patch bump, not a minor bump.
7. A release that contains a `feat` commit is still a minor bump when there is no breaking change.
8. `content` commits continue to appear under a Content heading in `CHANGELOG.md` for the release that includes them.
9. An automated check fails if `content` is removed from the allowed commitlint types, or if an unknown type starts passing.
10. The release-please configuration states explicitly that `content` is a patch-level type.
11. The commit-conventions docs tell contributors to use `content` for content-only work instead of `feat` or `chore`.

## Edge Cases

1. `content` with a scope, body, or footer is accepted as long as the type is `content` and the message otherwise satisfies the existing conventional rules.
2. A commit that mixes content changes with a feature or fix is out of this requirement’s naming rule; the author chooses the type that matches the primary change, as with today’s Conventional Commits practice.
3. Historical `content:` commits already on `main` do not need to be rewritten.

## Out of Scope

1. Changing public site pages, content collections, or visitor-facing behaviour.
2. Replacing or removing any existing Conventional Commit type.
3. Changing how `feat`, `fix`, or `BREAKING CHANGE` bump versions.
4. Migrating past commits that used `chore`, `fix`, or `feat` for content-only work.
5. Adding a new interactive commit prompt or commitizen adapter.
6. Changing Netlify deployment behaviour.
7. Adding any custom Conventional Commit type other than `content`.

## Suggested Improvements

None remaining. The three earlier suggestions were accepted and moved into Functional Requirements.

## Open Questions

None. Answers recorded:

1. `content` is the only custom type to add for this issue.
2. Existing release-please Content-section and patch behaviour is accepted; apart from the commitlint rejection, no release behaviour change is required beyond making the patch level explicit so it cannot regress.

## Assumptions

1. **Assumption.** “Behave like a fix, not a feature” means patch version bumps and changelog inclusion comparable to `fix`, not minor bumps comparable to `feat`.
2. **Assumption.** Release-please’s current handling of `content` (Content section, patch-only releases such as 1.223.1–1.223.3) already meets that versioning intent; the remaining gap is commitlint acceptance, plus an explicit patch setting and docs/tests that lock the intended behaviour in.
3. **Assumption.** No new public visitor workflow is required; this is contributor tooling only.
4. **Non-binding suggestion from current practice.** Recent commits already use `content:` widely; the specification treats that as evidence of intended behaviour, not as a requirement to rewrite history.

## Change log

- 2026-12-03: Initial specification from issue #118, with root-cause reproduction of the commitlint `type-enum` rejection.
- 2026-12-03: Human confirmed `content` is the only new type, existing release-please behaviour is fine apart from the rejection, and accepted all suggested improvements. Moved those into Functional Requirements; cleared Open Questions.
