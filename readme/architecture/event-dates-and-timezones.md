---
paths:
    - src/utility/functions.ts
    - src/utility/dates.ts
    - src/utility/eventSorting.ts
    - netlify.toml
    - .nvmrc
    - package.json
---

# Event dates and timezones

## Purpose

How the site stores event times, formats them for visitors, and which Node/tzdata constraints that depends on.

## Invariants

- Timed events use `start` / `end` ISO datetimes with an explicit offset (for example `2026-11-20T19:30:00-06:00`). Date-only events use `startDate` / `endDate` as `YYYY-MM-DD`.
- Visitor-facing timed headings are formatted in `America/Edmonton` via `generateEventDateTimeString` / `dateToDisplayFormat` in `src/utility/functions.ts`.
- Alberta stays on permanent UTC-6 (“Alberta Time”). IANA tzdata **2026c** or later is required so `America/Edmonton` does not fall back to UTC-7 after the old 1 November clock change. Node embeds that data in ICU (`process.versions.tz`).
- Build, Netlify SSR/functions, local development, and CI share Node **22** (see `.nvmrc`, `package.json` `engines` `>=22.23.4`, and `NODE_VERSION` in `netlify.toml`). A Vitest check fails if `process.versions.tz` is older than `2026c`.
- Production process timezone is `America/Edmonton` (`TZ` in `netlify.toml`). Local `npm run dev` uses `TZ=UTC` so “today” filtering can differ from production calendar dates during development.

## Flow

1. Authors write offsets that match Alberta rules for the event’s date (UTC-6 after permanent time; UTC-7 for earlier winter dates still stored that way).
2. SSR formats timed events with `Intl` / `toLocale*String` in `America/Edmonton`.
3. Netlify Functions normally inherit the build Node version when it is a valid Lambda runtime. If SSR times ever look one hour early again, set `AWS_LAMBDA_JS_RUNTIME=nodejs22.x` in the Netlify UI (that variable cannot live in `netlify.toml`) and redeploy.

## Related

- Issue [#297](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/297) (Node pin; removed stale-tzdata display band-aid)
- Requirements: `.ai/requirements/297-node-timezone-update.md`
- Broader display cleanup remains open as issue [#51](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/51)
