# Verification — 31 links page link/description

## Commands

- `npm run test -- --run` — 100 passed (including `groupLinksBySection.test.ts` and `isHttpOrHttpsUrl.test.ts`)
- `npm run build` — succeeded; `/resources/links/index.html` generated; disclaimer required at build via `data.id === "external"`

## Follow-up after code review

- Restrict link URLs to http/https via `isHttpOrHttpsUrl`
- Section titles are `h2`; disclaimer title is a styled paragraph (not a heading parent)
- Build throws if the external-links disclaimer entry is missing
- Renamed truncated UAlberta vertebrate palaeontology YAML filename

## Browser / HTML spot-check

Built `dist/resources/links/index.html` includes:

- Disclaimer title “Links to Other Websites” and non-endorsement body
- Split examples: `Talking Rock Tours` + description; `Royal Alberta Museum` + formerly…; short-name-only `Tourism Calgary` with no description
- External anchors use `target="_blank"` and `rel="noopener"`
- Books section omitted after Paleo Publications removal (empty section)

## URL review outcomes

### Removed

| Title                                          | Original                                        | Reason                                                         |
| ---------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------- |
| Paleo Publications                             | `http://www.paleopubs.com/index.htm`            | Host unreachable                                               |
| Map and Boundaries of Dinosaur Provincial Park | `http://www.albertaparks.ca/media/2881/246.PDF` | PDF 404; Dinosaur Provincial Park entry already lists the park |

### Updated (selected)

| Title                                      | Change                                                                      |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| Most former `http://` entries              | HTTPS (or current canonical host)                                           |
| Talking Rock Tours video                   | Normalized double slash on youtu.be                                         |
| Alberta Geological Survey                  | `https://ags.aer.ca/`                                                       |
| Dinosaur Provincial Park                   | Current Alberta Parks park page                                             |
| UAlberta vertebrate / palaeobotany         | Current museum collection URLs                                              |
| Peace Region Palaeontology Research Centre | `https://www.trmf.ca/` (PRPRC host returns 403; TRMF is the successor site) |
| Links for Palaeobotanists                  | `https://www.equisetites.de/palbot1.html`                                   |
| CLAMP                                      | `https://www.plantplus.cn/clamp/`                                           |
| Colorado Plateau maps                      | `https://deeptimemaps.com/` (Ron Blakey Deep Time Maps)                     |
| Smithsonian NMNH                           | `https://naturalhistory.si.edu/`                                            |
| American Journal of Botany                 | Wiley journal URL                                                           |
| PALAIOS                                    | GeoscienceWorld pubs URL                                                    |
| DRI grants page                            | DRI home (`…/4%20Grants.htm` gone)                                          |

### Left as working HTTPS (or already HTTPS)

City of Drumheller, PJCDM, RAM, UCalgary geoscience/Gallagher, McAbee, Courtenay museum, National Geographic education link, Palaeontologia Electronica, Fundy Geological Museum, and other entries that were already on working HTTPS or upgraded cleanly without a host change beyond http→https.
