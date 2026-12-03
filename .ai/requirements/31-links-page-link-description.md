# Requirements

## Objective

On the public Links page, each listed resource presents a link that is separate from a description, and editors can add or change descriptions easily without editing page markup.

## Background

Public visitors open `/resources/links` from Resources → Links in the site navigation. The page introduces a curated collection of palaeontology-related links selected by APS members, then lists them under fixed section headings:

- Alberta and Tourism
- Alberta Museums, Parks, Universities, and Organizations
- Amateur and Professional Palaeontology Links and Society Listings
- General Paleontology, Science, and Museums
- Fossil Classification, Identification, and Programmes
- Grants for students in Palaeontology
- Books

Every entry is a single list item whose entire label is the clickable anchor text. There is no separate description element. Some labels are short names (for example “Tourism Calgary”). Others pack a name and explanatory detail into the same anchor (for example “Talking Rock Tours, an educational hiking and sightseeing adventure company based in Edmonton” and “Paleo Publications, rare out of print used Geology, Natural History, Paleontology books, Journals and Magazines”).

The page is static markup in `src/pages/resources/links.astro`. It is not driven by a content collection. External destinations generally open in a new tab with `rel="noopener"`. The site has a “Links to Other Websites” disclaimer in the disclaimers collection, shown on the privacy policy page; that disclaimer is not shown on the Links page itself.

Issue: [#31](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/31).

## Functional Requirements

1. **Requested.** On the Links page, each entry’s link is separate from its description.
2. **Requested.** Entries that need a description have a description.
3. **Requested.** Link entries are stored as structured content so an editor can set a title, URL, optional description, and section without editing page markup.
4. **Requested.** While the list is being moved into that structure, destinations that are broken, redirected, or still on `http://` are reviewed and updated to working HTTPS (or otherwise current) URLs where a replacement is clear.
5. **Requested.** The Links page shows the existing “Links to Other Websites” disclaimer (or the site’s equivalent non-endorsement links disclaimer) on or near the list.
6. **Implied.** The clickable portion is the resource’s link label (name or short title), not the full descriptive sentence.
7. **Implied.** Description text appears with the entry and is not part of the hyperlink.
8. **Implied.** An entry may omit a description when none is needed.
9. **Implied.** Existing section headings and the set of destinations already listed on the page remain, unless a curation decision during the URL review removes or replaces an entry.
10. **Implied.** Where today’s anchor text already mixes a name with explanatory wording, that wording becomes the description (or part of it) and the link label becomes the short name.
11. **Implied.** This work does not invent new description copy for entries that today have only a short name. Adding those descriptions later is supported by the structured content and is left for a later edit.

## Non-functional Requirements

1. The separation of link and description remains clear on both desktop and mobile viewports used by the public site.
2. Link destinations continue to open in a new tab for external sites, consistent with the page’s current behaviour.
3. Adding or changing a description later does not require changing the Links page component beyond ordinary content edits.

## Business Rules

1. The Links page remains a public, curated list of third-party resources for visitors.
2. A description explains what the linked resource is; it does not replace the link label.
3. Descriptions are optional per entry. Absence of a description is valid when the link label is enough.
4. Listing a link does not constitute APS endorsement. That existing society rule is unchanged by this work; the Links page surfaces the existing disclaimer so visitors see it there.

## Acceptance Criteria

1. On `/resources/links`, a visitor can tell the link label apart from any description for an entry that has both.
2. For an entry that has a description, activating the link does not treat the description text as part of the clickable label.
3. At least the entries that today bury explanatory detail inside the anchor text show that detail as description text beside a shorter link label.
4. An entry that only needs a short name can appear with a link and no description.
5. The existing section structure on the Links page is still present after the change.
6. External link destinations still open in a new tab.
7. An editor can add or change a link’s title, URL, optional description, and section without editing the Links page markup.
8. Destinations that were broken, redirected, or `http://` at the time of the migration are updated when a clear current URL exists; unresolved cases are removed or noted rather than left silently broken.
9. A visitor on `/resources/links` sees the “Links to Other Websites” (or equivalent non-endorsement) disclaimer on or near the list.
10. No new description prose is required for entries that today have only a short name.

## Edge Cases

1. An entry whose current label is only a short name and that needs no extra explanation keeps a link with no description.
2. An entry whose current label is only a short name stays without a new invented description in this work; an editor can add one later through structured content.
3. An entry whose current label is a long sentence that starts with a proper name is split into that name (or an equivalent short title) as the link and the remainder as the description.
4. Duplicate destinations that appear under more than one section today (for example the Society for the Preservation of Natural History Collections) keep the same link/description treatment in each place they remain listed.
5. A description may mention location or former names (for example “formerly Provincial Museum of Alberta”) without those details living inside the hyperlink.
6. A destination with no clear working replacement after review is not left as a silent dead `http://` link; it is updated, removed, or otherwise handled so the curated list stays usable.

## Out of Scope

- Redesigning the Resources section or other resource pages (FAQ, bulletin, library, fossil collection, and so on).
- Changing site-wide navigation labels or the Links page’s place in the menu.
- Writing new one-line descriptions for short-name-only entries that have no embedded explanation today.
- Adding or removing whole sections, or a large new set of links, beyond what the migration and URL review require.
- Rewriting the disclaimer text itself; reuse the existing disclaimer content.

## Suggested Improvements

None remain.

## Open Questions

1. **Medium.** For mixed labels, is the preferred short link label always the organization or resource’s proper name (for example “Talking Rock Tours”), or may editors choose a different short title?
2. **Low.** Should duplicate listings of the same destination be deduplicated as part of this work, or left as they are?

## Assumptions

1. “Links page” means the public page at `/resources/links`.
2. “Link” means the clickable label and its URL; “description” means adjacent explanatory text that is not inside the anchor.
3. Splitting today’s mixed anchor text into a short label plus description satisfies the request for those entries; net-new prose for name-only entries is not part of this work.
4. Descriptions may stay empty for entries that do not need them.
5. “Easy to do” for future descriptions means structured content an editor can change without editing page markup.
6. “Links to Other Websites” in the disclaimers collection is the disclaimer to show unless planning finds the non-endorsement disclaimer is the one already used for this purpose.
7. URL review covers the current list during migration; it is not an ongoing monitoring system.

## Update

3 December 2026. Open question on which entries need new description copy: do not invent that copy in this work; set the list up so descriptions are easy to add later. Accepted suggested improvements: structured content for title / URL / optional description / section; review broken, redirected, or `http://` destinations during that migration; show the existing links disclaimer on the Links page. Rejected suggested improvement: writing new short descriptions for name-only entries that lack embedded explanation today.
