# Requirements

## Objective

On the events calendar, each organization’s logo is a mark a visitor can see and recognize on the day chip. Where that logo is a picture plus a wordmark, the mark is the picture. The event card uses the same mark. The hosting organization can be known from the chip without seeing the image.

## Background

Issue: [#318](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/318).

Public visitors use `/events/calendar` to scan palaeontological events for a month. Each day cell lists the events on that day. When the event has a known host logo, a small image sits beside the title inside the colored chip. The chip links to the matching event card under the grid. The same host logo is also shown on the event card, larger, on the page background.

Host logos are chosen by the event’s `host` value. These hosts have a logo today:

| Host                                                            | Logo used on the calendar             |
| --------------------------------------------------------------- | ------------------------------------- |
| APS, or no host                                                 | Alberta Palaeontological Society seal |
| University of Alberta Palaeontological Society                  | U of A palaeontology crest            |
| University of Saskatchewan Palaeobiology Club                   | club crest on a black field           |
| Royal Tyrrell Museum of Palaeontology, and Royal Tyrrell Museum | Tyrrell dinosaur and wordmark         |
| Philip J. Currie Dinosaur Museum                                | white troodon plus the museum name    |
| Royal Alberta Museum                                            | “RAM” letters and a red mammoth       |
| Devil's Coulee Dinosaur Heritage Museum                         | light icon and wordmark               |
| Tumbler Ridge Museum                                            | colored museum badge                  |

Other host names on events have no logo, so those chips show the title only.

Chip color follows the event type, not the host:

- External and the default type use a light tan, `hsl(35, 50%, 77%)`, about `rgb(226, 201, 167)`. Hover lightens it to about `rgb(238, 225, 205)`, the same tan as the page background.
- Monthly meetings use a mid blue. Field trips and the symposium use a mid green. Fossil sorting uses a mid orange. Hover lightens each of those as well.

Every mapped organization above is filed as External, so those logos sit on the tan chip. APS events usually omit `host`. They still show the APS seal, on the chip color for that event type (blue, green, orange, or tan).

Registration-deadline entries on the calendar copy the original event’s host and type, so they show the same logo on the same kind of chip.

The event card already prints `hosted by` plus the host name when a host is set. The calendar chip’s text is the event title. The logo image has no text alternative, so the host is not available from the chip without seeing the image.

The reported screenshot is a calendar chip: the Currie museum logo is white on that tan, and the name in the logo makes the whole mark very wide.

## Root Cause

Reproduced from the calendar chip styles and the logo files, and by placing each raster logo on the external-chip tan at the chip’s logo size.

The day cell draws the host logo in a square about `1rem` on a side, with the whole image fitted inside that square. External chips paint the tan above. The Currie museum file is an SVG whose artwork is entirely white (`fill="#fff"`) on a transparent background, and the file is about 421 by 80. The troodon is the left portion; the rest is the museum name. White against the tan chip is about 1.60:1, and about 1.29:1 on hover and on the page background. On top of that, fitting the wide lockup into the square shrinks it to a short strip, so the troodon is only a small part of an already faint image.

The same white-on-tan failure shows up on two other logos:

- Devil's Coulee is light artwork on a transparent background (about four fifths of the pixels are transparent, and the opaque pixels are near-white). It is also about five times wider than it is tall, so the square chip shrinks it to a thin strip.
- The Royal Alberta Museum file is a transparent image. The “RAM” letters are white and disappear into the tan. The red mammoth stays visible. The file is wide, so the chip shrinks it as well.

These logos already show a dark or colored mark on the tan chip when composited the same way:

- APS seal: dark artwork on transparency. On the blue, green, and orange chips, black still contrasts (about 6.6:1 or better). A white seal would be weaker on those chips (about 3.2:1 or less, and worse on hover).
- University of Alberta Palaeontological Society: dark line art on a white field.
- University of Saskatchewan Palaeobiology Club: colored artwork on a black field.
- Royal Tyrrell Museum: black dinosaur and type on a white field. The mark is visible, and it is wide enough that the dinosaur is small in the square.
- Tumbler Ridge Museum: a colored badge that remains visible on the tan.

The code path is the calendar day cell, which asks for the host logo and paints it inside the event-type chip. The event card asks for that same logo. Nothing checks a host logo against that tan before it is shown.

## Functional Requirements

1. **Requested.** On the calendar day grid, every host logo is clearly visible against the chip it sits on, including that chip’s hover color, and recognizable as that organization’s picture at that size.
2. **Requested.** Each host logo uses either a light version or a dark version of that logo, chosen for that logo, so the mark contrasts with the chip backgrounds where that logo appears.
3. **Requested.** Where a host logo is a picture beside or above an organization-name wordmark, the mark is the picture only. The wordmark is not shown. That applies to:
    - Philip J. Currie Dinosaur Museum: the troodon, without the museum name.
    - Devil's Coulee Dinosaur Heritage Museum: the circular picture, without the “Devil's Coulee” and “Dinosaur Museum & Tours” wording.
    - Royal Alberta Museum: the mammoth, without the “RAM” letters.
    - Royal Tyrrell Museum of Palaeontology and Royal Tyrrell Museum: the dinosaur, without the “Royal Tyrrell Museum” wording.
4. **Requested.** Every host logo that the calendar shows today is checked. A logo that is already visible on its chips is not replaced by a version that is harder to see.
5. **Requested.** The calendar chip and the event card for a host show the same mark, including the picture-only marks above.
6. **Requested.** On a calendar day chip, the hosting organization can be known without seeing the logo image.
7. **Requested.** A host logo whose shown mark would not be visible on the tan external chip is caught before that mark is what visitors see on the calendar.
8. **Implied.** The Currie museum troodon is a dark version. Those events are External, and both the tan chip and its hover color are light.
9. **Implied.** The Devil's Coulee picture is a dark version of that circular picture, in place of the current light artwork.
10. **Implied.** The Royal Alberta Museum mammoth stays a mark that can be seen on the tan chip. The white “RAM” letters are not shown, so they are not left as white type on that chip.
11. **Implied.** The Tyrrell dinosaur stays a dark picture that can be seen on the tan chip.
12. **Implied.** The APS seal stays a dark seal, including its ring of words. It is shown on blue, green, orange, and tan chips, and a white seal is harder to see on those colors. The University of Alberta crest, the University of Saskatchewan crest, and the Tumbler Ridge Museum badge stay the compact marks they are, and remain visible on the tan external chip.
13. **Implied.** Event cards sit on the page’s light tan, so a dark picture that works on the external chip also works there.
14. **Implied.** A registration-deadline chip that copies a host shows that same mark, and the hosting organization can be known there without seeing the image.
15. **Implied.** A host with no logo still shows no logo. The two Royal Tyrrell host names keep a single shared dinosaur mark. When an event has a host and no logo, the chip still makes that host name available without an image.

## Non-functional Requirements

1. One version is chosen per host logo. The calendar does not switch that logo between light and dark as the visitor hovers or as the chip color changes.
2. The chosen mark stays visible on the chip’s hover color as well as its resting color.
3. The chip still links to the same event. The logo remains a mark beside the event title. Making the host available without the image does not add a separate action.
4. The contrast catch runs with the project’s automated checks, so a failing logo is reported without someone having to notice it on the calendar.

## Business Rules

1. External events use the tan chip. Logos for those hosts are chosen for that tan and for its lighter hover.
2. An event with no host, or with host APS, shows the APS seal on the chip color for that event’s type. The hosting organization available without the image is APS.
3. The Currie museum, Devil's Coulee, Royal Alberta Museum, and Royal Tyrrell Museum marks are the picture only: troodon, circular picture, mammoth, and dinosaur. The organization-name wordmark from those files is not shown.
4. The APS seal, the University of Alberta crest, the University of Saskatchewan crest, and the Tumbler Ridge Museum badge stay compact marks. Their lettering is part of that mark and stays.
5. A host logo that already contrasts with its chips stays a visible version of that logo, aside from dropping a separate wordmark where rule 3 applies.
6. Hosts that have no logo today still have no logo.
7. The calendar chip and the event card show one mark per host.
8. A shown mark that is white or near-white on the tan external chip is not published for visitors.

## Acceptance Criteria

1. On a calendar month that includes a Philip J. Currie Dinosaur Museum event, the day chip shows the troodon without the museum name, and the troodon can be seen and recognized on the tan chip and when that chip is hovered.
2. On a month that includes a Devil's Coulee Dinosaur Heritage Museum event, the chip shows the circular picture without the museum wording, in a dark version that can be seen on the tan chip and on hover.
3. On a month that includes a Royal Alberta Museum event, the chip shows the mammoth without the “RAM” letters, and the mammoth can be seen on the tan chip and on hover.
4. On a month that includes a Royal Tyrrell Museum event under either host name, the chip shows the dinosaur without the museum wording, and the dinosaur can be seen on the tan chip and on hover. Both host names show that same dinosaur.
5. APS, University of Alberta Palaeontological Society, University of Saskatchewan Palaeobiology Club, and Tumbler Ridge Museum chips still show their current kind of mark, visible on their chip colors, including hover. The APS seal is still the dark seal, including its ring of words, on monthly-meeting, field-trip, symposium, and fossil-sorting chips.
6. The event card for each of these hosts shows the same mark as the calendar chip, on the page background.
7. Without seeing the logo image, a visitor can tell the hosting organization of a calendar chip. For an event with a host, that name is the host. For an event with no host, the organization is APS.
8. A registration-deadline chip for one of these hosts shows that host’s mark, and the hosting organization can be known there without seeing the image.
9. An event whose host has no logo still has no logo on the chip or the card. If that event has a host, the chip still makes the host name available without an image.
10. A mapped host logo whose shown mark is white or near-white on the tan external chip causes an automated check to fail. The dark troodon, the dark Devil's Coulee picture, the mammoth, the Tyrrell dinosaur, and the other marks that already contrast with that tan do not fail that check for contrast.

## Edge Cases

1. The pointer rests on the chip and the chip lightens. The picture stays visible.
2. An event spans more than one day. Each of those day chips shows the same picture, and the host can be known on each chip without seeing the image.
3. A registration deadline falls in the viewed month and the event itself does not. The deadline chip still shows the host picture when that host has one, and the host can be known without the image.
4. An APS event has no `host` field. The chip shows the dark APS seal on that event type’s color, and the organization available without the image is APS.
5. A Devil's Coulee event whose host is the combined “Devil's Coulee Dinosaur Heritage Museum & Legend Art Gallery” name has no mapped logo. It still shows no logo, and the chip still makes that host name available without an image.
6. The Currie, Devil's Coulee, Royal Alberta Museum, and Tyrrell pictures are what fill the existing square. The wordmark is not left in the file in a way that shrinks the picture back to a thin strip.
7. The APS seal, University of Alberta crest, University of Saskatchewan crest, and Tumbler Ridge badge keep the lettering that is part of those compact marks. They are not reduced to a detail from inside the crest.
8. The Royal Alberta Museum mammoth is red. It stays recognizable on the tan. It is not redrawn as a different animal, and the white “RAM” letters are not brought back to carry the name.

## Out of Scope

- Header, favicon, social, and interstitial logos, including uses of the APS seal outside event chips and event cards.
- Adding logos for hosts that do not have one.
- Changing chip colors, event types, or the size of the calendar logo square.
- Removing lettering that is part of the APS seal, the University of Alberta crest, the University of Saskatchewan crest, or the Tumbler Ridge Museum badge.
- Changing the calendar legend, day layout, or event titles.
- Changing the event card’s existing “hosted by” line. The card already shows the host in text when a host is set. This work adds the missing host on the calendar chip; it does not rewrite that card line.

## Suggested Improvements

None. The three proposals from the first draft were accepted and are now functional requirements: picture instead of a separate wordmark, the host available from the calendar chip without the image, and a catch for a host logo that would disappear on the tan chip.

## Open Questions

None. The event card uses the same mark as the calendar chip.

## Assumptions

1. “Clearly visible” was not given as a contrast ratio. For this spec it means a person can see the mark on the chip and on hover, and can tell which organization’s picture it is. White or near-white artwork is not left on the tan external chip.
2. “Cutting out some of the text in favour of the pictorial element” applies where a separate picture sits beside or above an organization-name wordmark: the Currie museum troodon, the Devil's Coulee circular picture, the Royal Alberta Museum mammoth, and the Tyrrell dinosaur. Lettering that is part of a compact seal, crest, or badge stays with that mark.
3. The pictures can be taken from the logos the site already uses. No separate artwork files were supplied with the issue.
4. One version per host is what was asked (“the light or a dark version, depending on the individual logo”), not a logo that changes color per chip.
5. The event card uses that same version. Confirmed.
6. The calendar logo square stays the size it is. Recognition comes from showing the picture rather than from enlarging the square.
7. “Caught before visitors see it” means an automated check that fails for a shown mark that would not be visible on the tan external chip. No contrast ratio number was requested. The failing case is the one already measured: white or near-white artwork on that tan.

## Revision

13 December 2026. Confirmed the event card uses the same mark as the calendar chip, and accepted all three suggested improvements. Picture-only marks are now required for the Currie museum, Devil's Coulee, Royal Alberta Museum, and Royal Tyrrell Museum wordmarks. The earlier implied requirement that Royal Alberta Museum lettering stay visible is withdrawn, because that lettering is the wordmark this acceptance removes. The host must be available from the calendar chip without the image. A shown mark that would disappear on the tan chip must be caught by an automated check. Compact seals, crests, and the Tumbler Ridge badge keep their lettering.
