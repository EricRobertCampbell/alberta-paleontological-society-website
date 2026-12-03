# Requirements

## Objective

On the public Links page, each listed resource presents a link that is separate from a description, and entries that need a description get one.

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
3. **Implied.** The clickable portion is the resource’s link label (name or short title), not the full descriptive sentence.
4. **Implied.** Description text appears with the entry and is not part of the hyperlink.
5. **Implied.** An entry may omit a description when none is needed.
6. **Implied.** Existing section headings and the set of destinations already listed on the page remain, unless a separate curation decision removes or replaces an entry.
7. **Implied.** Where today’s anchor text already mixes a name with explanatory wording, that wording becomes the description (or part of it) and the link label becomes the short name.

## Non-functional Requirements

1. The separation of link and description remains clear on both desktop and mobile viewports used by the public site.
2. Link destinations continue to open in a new tab for external sites, consistent with the page’s current behaviour.

## Business Rules

1. The Links page remains a public, curated list of third-party resources for visitors.
2. A description explains what the linked resource is; it does not replace the link label.
3. Descriptions are optional per entry. Absence of a description is valid when the link label is enough.
4. Listing a link does not constitute APS endorsement. That existing society rule is unchanged by this work.

## Acceptance Criteria

1. On `/resources/links`, a visitor can tell the link label apart from any description for an entry that has both.
2. For an entry that has a description, activating the link does not treat the description text as part of the clickable label.
3. At least the entries that today bury explanatory detail inside the anchor text show that detail as description text beside a shorter link label.
4. An entry that only needs a short name can appear with a link and no description.
5. The existing section structure on the Links page is still present after the change.
6. External link destinations still open in a new tab.

## Edge Cases

1. An entry whose current label is only a short name and that needs no extra explanation keeps a link with no description.
2. An entry whose current label is only a short name but that needs explanation gains a description; the short name stays the link label.
3. An entry whose current label is a long sentence that starts with a proper name is split into that name (or an equivalent short title) as the link and the remainder as the description.
4. Duplicate destinations that appear under more than one section today (for example the Society for the Preservation of Natural History Collections) keep the same link/description treatment in each place they remain listed.
5. A description may mention location or former names (for example “formerly Provincial Museum of Alberta”) without those details living inside the hyperlink.

## Out of Scope

- Redesigning the Resources section or other resource pages (FAQ, bulletin, library, fossil collection, and so on).
- Changing site-wide navigation labels or the Links page’s place in the menu.
- A full audit or rewrite of every listed URL for correctness, HTTPS, or link rot, except where a split of label and description incidentally requires a clearer short name.
- Adding or removing whole sections, or a large new set of links, beyond what is required to separate link and description for the current list.
- Showing or rewriting legal disclaimers on the Links page (tracked only as a suggested improvement below).

## Suggested Improvements

1. **Technical.** Move the link list into a content collection (or similar structured content) so editors can add a title, URL, optional description, and section without editing page markup. Matters for this issue because every entry now needs two fields, and hardcoding both in Astro will be harder to maintain as descriptions are added.
2. **User experience.** Add short descriptions for well-known destinations that today have only a name, when a one-line explanation would help a visitor decide whether to follow the link. Matters because the issue calls out that some entries need descriptions, and many short-name-only entries give no context.
3. **Technical / user experience.** Review destinations for broken, redirected, or `http://` URLs while the list is being edited. Matters because visitors will re-read the list when descriptions appear, and outdated links undermine the curated list.
4. **User experience.** Show the existing “Links to Other Websites” (or non-endorsement) disclaimer on or near the Links page. Matters because the page is explicitly a third-party link list and the disclaimer already exists elsewhere on the site.

## Open Questions

1. **High.** Which specific entries must receive new description copy in this work, and who supplies that copy? The issue says some “definitely need a description” but does not name them or provide text. Without that, planning can structure link-versus-description presentation and split mixed labels, but cannot finish net-new descriptions.
2. **Medium.** For mixed labels, is the preferred short link label always the organization or resource’s proper name (for example “Talking Rock Tours”), or may editors choose a different short title?
3. **Low.** Should duplicate listings of the same destination be deduplicated as part of this work, or left as they are?

## Assumptions

1. “Links page” means the public page at `/resources/links`.
2. “Link” means the clickable label and its URL; “description” means adjacent explanatory text that is not inside the anchor.
3. Splitting today’s mixed anchor text into a short label plus description satisfies the request for those entries, even before any brand-new prose is written.
4. Descriptions may stay empty for entries that do not need them.
5. Stakeholder interest in better descriptions is a content goal; inventing full copy for every link without human review is not required by the issue text alone.
6. Storing links in a content collection is a non-binding suggestion (see Suggested Improvements), not a mandatory design.
