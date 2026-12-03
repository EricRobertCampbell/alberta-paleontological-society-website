# Requirements

## Objective

Run the Netlify site on a Node.js version whose bundled timezone data includes Alberta’s permanent UTC-6 rules, then remove the temporary display correction that compensates for older timezone data. Event times after 1 November 2026 must show the correct Alberta clock without that workaround.

## Background

Public visitors see event date and time strings on the home page’s next event, `/events/`, type listings (`/events/monthlymeetings`, `/events/fieldtrips`, `/events/fossilsorting`), the calendar and its event cards, announcement cards that include an event, and each event’s stable page. Those strings are produced by `generateEventDateTimeString` / `dateToDisplayFormat` in `src/utility/functions.ts`, which format `start` / `end` ISO datetimes in `America/Edmonton`.

Alberta moved to permanent UTC-6 (“Alberta Time”). IANA tzdata 2026c models `America/Edmonton` staying on UTC-6 after the old 1 November 2026 fallback. Node.js formats through ICU using a copy of tzdata embedded in the Node binary. Hosts whose Node still falls back to UTC-7 after that instant render a stored `…-06:00` meeting one hour early (for example 7:30 p.m. as 6:30 p.m.).

Pull request [#284](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/pull/284) added a temporary correction: when host zone data reports UTC-7 for instants on or after 1 November 2026, 02:00 (the old fallback), display formatting forces UTC-6. That logic lives in `edmontonDisplayOffsetMinutes` and is used by `dateToDisplayFormat`. Tests in `src/utility/functions.test.ts` cover both current and stale zone data.

The site deploys to Netlify with `@astrojs/netlify` SSR. `netlify.toml` sets `TZ=America/Edmonton` but does not pin a Node version. There is no `.nvmrc`, `.node-version`, or `package.json` `engines` field. Issue [#297](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/297) states that Netlify’s Node still lacks the updated Alberta timezone data, so the band-aid remains necessary in production until Node is upgraded.

Local development in this environment uses Node 22.23.5 with `process.versions.tz` of `2026e`, which already formats the November 2026 monthly meeting as 7:30 p.m. in `America/Edmonton`.

## Root Cause

Alberta’s permanent UTC-6 rules are in tzdata 2026c and later. The Netlify build/runtime Node for this site still uses older timezone data that falls back to UTC-7 after 1 November 2026. Without a correction, SSR display of `America/Edmonton` event datetimes for those instants is one hour early. The band-aid in `edmontonDisplayOffsetMinutes` compensates for that stale data; the lasting fix is a Netlify Node version that already includes the Alberta rules, after which the band-aid is unnecessary.

Evidence: issue #297; PR #284 and the comments/tests around `edmontonDisplayOffsetMinutes`; IANA 2026c release notes for `America/Edmonton`; local Node with tzdata 2026e formats the same meeting correctly without needing the stale-data path.

## Functional Requirements

1. **Requested.** The Netlify deployment uses a Node.js version whose bundled timezone data includes Alberta’s permanent UTC-6 rules for `America/Edmonton` (tzdata 2026c or later).
2. **Requested.** After that Node version is in use, the temporary Alberta timezone display correction (the band-aid introduced for stale host zone data) is removed.
3. **Implied.** Event datetime display for instants on or after Alberta’s permanent UTC-6 start continues to show the correct Alberta clock time (for example the 20 November 2026 monthly meeting at 7:30 p.m.–9:00 p.m.), without relying on the removed correction.
4. **Implied.** Event datetime display for instants before that change (for example a winter 2025 meeting stored at UTC-7) remains unchanged and still shows the correct Mountain Standard Time clock.
5. **Implied.** Places that already show event date/time strings keep showing them; this work does not add or remove event surfaces.

## Non-functional Requirements

1. Production SSR and build on Netlify use timezone data that matches Alberta’s permanent UTC-6 rules, so visitor-facing times do not depend on a custom offset override.
2. Removing the band-aid must not reintroduce one-hour-early display for post-change Alberta event times on the Netlify-hosted site.

## Business Rules

1. Alberta event clock times after the permanent UTC-6 change use UTC-6, not the pre-change winter fallback to UTC-7.
2. Stored event `start` / `end` values already carry an offset; this work does not change how events are authored or stored.
3. The temporary correction exists only to bridge hosts with outdated timezone data; once Netlify’s Node includes the Alberta rules, that correction is not kept.

## Acceptance Criteria

1. Netlify for this site runs a Node version whose `process.versions.tz` (or equivalent bundled tzdata) is 2026c or later for `America/Edmonton` permanent UTC-6.
2. The band-aid Alberta display-offset correction and its dedicated stale-zone tests are gone.
3. On the deployed site, a post–1 November 2026 Alberta event stored with a `-06:00` offset displays the intended local clock time (for example 7:30 p.m., not 6:30 p.m.).
4. A pre-change winter event stored with a `-07:00` offset still displays the intended local clock time (for example 7:30 p.m., not 8:30 p.m.).
5. Existing event listings and detail pages that already show date/time strings still show them correctly under the upgraded Node.

## Edge Cases

1. Instants exactly at the modeled permanent UTC-6 start (1 November 2026, 02:00 local / the old fallback instant) follow tzdata’s permanent UTC-6 rules on the upgraded Node.
2. Instants just before that start still use the pre-change winter offset when the stored datetime is UTC-7.
3. Invalid or unparseable date strings keep whatever existing non-Alberta-band-aid behaviour the formatter already has.
4. Date-only events (`startDate` / `endDate` without clock time) are outside the band-aid path today; their display must not regress as a side effect of removing it.

## Out of Scope

1. Broader cleanup of all timezone/date helpers site-wide (see open issue [#51](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/51)).
2. Changing event content, offsets written in markdown, or authoring conventions beyond what is needed to drop the band-aid.
3. Fixing timezone data on visitors’ browsers for client-only date logic (for example Fossil Friday’s client “today”); this issue is about Netlify’s Node and the SSR display band-aid.
4. Choosing a specific major Node line beyond “has the Alberta timezone rules,” unless the human answers the open question below.
5. Unrelated CI or lint workflow modernization, except where required to keep the Netlify Node upgrade coherent (see Suggested Improvements).

## Suggested Improvements

1. **Technical.** Pin the same Node major/minor (or exact version) in the repo (for example `engines` and/or `.nvmrc`) so local development, CI, and Netlify stay aligned with the tzdata-capable version. Reduces “works on my machine / fails on Netlify” timezone drift.
2. **Technical.** Add a small automated check that the runtime’s bundled tzdata is at least 2026c (for example assert `process.versions.tz`), so a future Netlify or image downgrade fails loudly before event times go wrong again.
3. **Technical.** Raise the GitHub Actions lint job from Node 16 to the same Node line used on Netlify, so formatting/CI is not on an unrelated old runtime.
4. **Technical.** Add a short architecture note under `readme/architecture/` for event date handling and Alberta permanent time, so the next timezone change does not require rediscovering PR #284 and issue #297.
5. **User experience.** None beyond correct clock times; the requested outcome is already the visitor-facing improvement.

## Open Questions

1. **Which Node version should Netlify use?** Any version whose bundled tzdata is 2026c+ for Edmonton is enough for the Alberta fix (for example recent Node 22.x or 24.x builds that ship 2026c/2026e). Prefer a specific LTS line and minimum patch, or “latest LTS Netlify supports”?
2. **Build vs Functions:** Should the pin apply to both Netlify build image Node and SSR/function runtime, or is one of those already correct and only the other needs changing?
3. **Should the repo pin Node for local/CI in the same change**, or only change Netlify’s version and remove the band-aid (Suggested Improvement 1)?
4. **Confirm current Netlify Node:** What Node version and `process.versions.tz` does production (or the latest deploy) actually report today? The issue asserts it lacks the new Alberta rules; an exact version would lock the acceptance check.

## Assumptions

1. **Assumption.** “The band-aid fix” in issue #297 is the `edmontonDisplayOffsetMinutes` / stale-zone path added in PR #284, not older timezone hard-coding elsewhere (for example issue #51).
2. **Assumption.** Correct Alberta display after the upgrade means trusting Node’s `America/Edmonton` ICU data once it is current, with no permanent custom offset override left in place.
3. **Assumption.** SSR on Netlify is the production path that must have current tzdata; visitor browsers are not the subject of this issue.
4. **Non-binding suggestion (stakeholder).** Update Netlify’s Node version — recorded as the requested outcome, not as a mandated config file or UI method for setting it.
