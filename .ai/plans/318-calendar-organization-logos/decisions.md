# Decisions

## 2026-12-13 — Continue on the requirements branch

**Decision.** Implement on `cursor/iss-318-calendar-org-logos-ac64`, the branch that already holds the requirements and pull request #320.

**Alternatives.** A second branch from `main` would split the spec from the code. Renaming to drop the `-ac64` suffix would fight this environment’s branch rule.

**Why.** One reviewable change set for issue #318.

## 2026-12-13 — New picture files, originals kept

**Decision.** Write cropped marks under `public/logos/hosts/` and change only `HOST_LOGO_MAP`. Do not edit `aps-logo.gif` or overwrite the original lockups.

**Alternatives.** Replace `pjcdm-logo.svg`, `devils_coulee_logo.png`, `ram_logo.png`, and `rtmp_logo.jpg` in place. That deletes the source art and risks the header if the APS file were included by mistake.

**Why.** The header, favicon, and interstitials share the APS GIF. The other originals are the only source for the crops. Leaving them unused is reversible.

## 2026-12-13 — Contrast metric is the darkest opaque pixels

**Decision.** A mark fails the automated check when its darkest opaque pixels are still near-white. A white field with dark or saturated drawing passes.

**Alternatives.** Fail when most pixels are near-white. That would reject the U of A crest and a Tyrrell dinosaur that still sits on white, both of which the requirements say must pass.

**Why.** It matches the reproduced bug (white artwork on transparency) without flagging crests that are already visible.

## 2026-12-13 — Host name is visually hidden on the chip

**Decision.** Put “Hosted by {calendarHostLabel}” in the chip after the title, clipped so it is available to assistive tech and not a second visible line.

**Alternatives.** Visible host text on every chip, which crowds the `1rem` square the requirements leave unchanged. An `aria-label` on the link that replaces the title, which is easier to get out of date than text in the chip.

**Why.** The requirements ask for the host without seeing the image, and they forbid a new action or a rewrite of the event title. The event card already shows the host when one is set, so this text is only added on the chip.

## 2026-12-13 — Picture aspect ratio under 3

**Assumption.** A picture file at least 3 times as wide as it is tall still contains a wordmark strip. The four new files must stay under that ratio.

**Alternatives.** A 2.5 cap. The Tyrrell dinosaur’s dark pixels measure about 696×271, which is 2.57:1, so 2.5 would reject a correct crop. No ratio check at all would let a wide crop pass the contrast check and still shrink in the square.

**Why.** The requirements say the wordmark must not remain in a way that shrinks the picture to a thin strip. The current lockups are about 5:1 (Currie and Devil's Coulee) or about 2.7:1 (RAM letters). Under 3 keeps the dinosaur and rejects those strips.

## 2026-12-13 — Logo size rule is global

**Decision.** Style `.event-calendar-logo` with `:global()`, the same way `Event.astro` styles `.event-host-logo`.

**Alternatives.** Leave the scoped rule. It does not match the `<img>` that `ProgressiveImage` renders, so the new rasters draw at hundreds of pixels and blow out the chip. Moving the rule into `ProgressiveImage` would size every logo that component renders, including the header.

**Why.** The requirements keep the calendar mark at about `1rem`. The scoped rule never did that. `:global()` makes the existing size apply only to this class.

## 2026-12-13 — Currie mark is the skeleton, not the plate

**Decision.** The Currie picture is the troodon skeleton in near-black strokes on transparency.

**Alternatives.** Recolor the SVG’s opaque pixels. Those pixels are the plate around the skeleton, so that produces a dark square with the animal as holes, which at `1rem` reads as a blob.

**Why.** The requirements ask for the troodon image, dark, without the wordmark.

## 2026-12-15 — Restore the RAM mammoth’s rear

**Decision.** The picture includes both red pieces of the mammoth and fills the gap where the letter R crossed the body.

**Alternatives.** Keep only the largest red piece. That drops the hindquarters, so the body looks narrow next to the tusks. Leave the gap unfilled. That keeps a thick slash through the animal, which is the letter stroke, not part of the picture.

**Why.** The isolated mark should be the mammoth at the proportions it has in the original lockup.

## 2026-12-15 — University crests on transparent backgrounds

**Decision.** Add `uofa-palaeo.png` and `usask-palaeo.png` and point the map at them. Leave the original JPEGs in place.

**Alternatives.** Edit `UofAPS_logo.jpg` and `usask_pbio_logo.jpg` in place. Those are the only copies of the source art. Paint a flat colour behind them instead of transparency. The chips are not all the same colour, so a baked background would show on at least one of them.

**Why.** The white and black fields are part of the file, not of the crest. Transparency lets the chip colour show through.
