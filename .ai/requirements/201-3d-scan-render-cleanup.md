# Requirements

## Objective

When a visitor closes a 3D fossil scan dialog on the fossil collection page, the browser stops rendering that scan so CPU usage returns to the level it had before the dialog was opened.

## Background

Public visitors browse `/resources/fossilcollection`. Fossils with 3D scans show an Open button in the Scans column. Opening a scan shows a modal dialog with the accession number, description, a Three.js WebGL canvas of the `.glb` model under `/fossilCollection/3dScans/`, and an attribution line. Visitors close the dialog with Escape or the dialog’s close control.

Issue [#201](https://github.com/EricRobertCampbell/alberta-paleontological-society-website/issues/201) is a YouTube comment screenshot: after opening a scan, CPU went from about 15% to 100%, stayed at 100% after Escape, and only recovered when the whole site tab was closed. AlbertaPaleo replied that the report would be looked into.

The dialog is implemented in `ThreeDScanDialog.astro`. Opening a scan calls `displayScan`, which creates a Three.js scene, camera, lights, `WebGLRenderer` bound to the dialog canvas, `OrbitControls`, loads the `.glb`, and starts continuous rendering with `renderer.setAnimationLoop(animate)`.

## Root Cause

Reproduced on 3 December 2026 against a local `astro dev` at `/resources/fossilcollection`:

1. Open the first Open button so a scan dialog is shown and the model loads.
2. Measure `requestAnimationFrame` callbacks over one second while the dialog is open: about 60 frames per second; the dialog has the `open` attribute.
3. Press Escape so the dialog closes (`dialog[open]` is gone).
4. Measure again over one second: about 60 frames per second still fire.
5. Open the same scan again, wait for load, press Escape again.
6. Measure again: about 120 frames per second while the dialog remains closed.

Cause: `displayScan` starts `renderer.setAnimationLoop(animate)` and never cancels that loop when the dialog closes. Escape and the close button only dismiss the native `<dialog>`; nothing stops the animation loop, disposes the renderer, or tears down the scene. Each new Open starts another `displayScan` and another loop on top of any still-running ones, so CPU cost stacks until the page is unloaded.

## Functional Requirements

1. **Requested.** After a visitor closes a 3D scan dialog (Escape or the dialog close control), that scan is no longer continuously rendered.
2. **Requested.** After the dialog is closed, CPU usage attributable to that scan returns to approximately the level observed before the dialog was opened, without requiring the visitor to leave or reload the page.
3. **Implied.** Closing the dialog stops the continuous render loop for that scan before or as the dialog finishes closing.
4. **Implied.** Opening the same or another scan after a previous close does not leave an earlier scan’s render loop running in the background.
5. **Implied.** While the dialog is open, the scan still renders and orbit controls still work as they do today.
6. **Implied.** Fossils with more than one scan (multiple Open buttons) each stop rendering when their own dialog is closed.
7. **Requested.** On close, Three.js GPU resources for that scan (geometries, materials, renderer, and related controls) are disposed so repeated open/close cycles do not leave orphaned WebGL resources.

## Non-functional Requirements

1. Closing a scan must not require a full page reload or closing the browser tab to recover normal CPU behaviour.
2. Closing a scan should not leave orphaned WebGL contexts or unbounded animation loops from earlier opens of that scan.

## Business Rules

1. 3D scans remain available on `/resources/fossilcollection` for fossils that already declare them.
2. The visitor still opens a scan from the Scans column and closes it with Escape or the dialog close control.

## Acceptance Criteria

1. Open a 3D scan on `/resources/fossilcollection`, wait until the model is visible, then close the dialog with Escape. Continuous rendering for that scan stops; measured animation-frame activity returns to approximately the pre-open baseline without navigating away.
2. Open a 3D scan, close it with the dialog close control. Continuous rendering for that scan stops the same way.
3. Open a scan, close it, open the same or a different scan, close that one. No earlier scan’s render loop remains active after its dialog is closed. Animation-frame activity after the final close matches approximately the pre-open baseline, not a multiple of open/close cycles.
4. While a scan dialog is open, the model remains visible and interactive (orbit/zoom) as before this change.

## Edge Cases

1. The visitor opens a scan and closes it before the `.glb` finishes loading. Continuous rendering still does not continue after close; a late load completion does not restart a background loop for a closed dialog.
2. The visitor opens scan A, closes it, then opens scan B on another fossil or another scan on the same fossil. Only the open dialog’s scan renders; A’s loop is not still running.
3. The visitor opens the same scan repeatedly without a full page reload. Each close stops that open’s rendering; loops do not accumulate.
4. A fossil has multiple scans (`(1/N)`, `(2/N)`, …). Closing one dialog does not leave that scan rendering; other closed dialogs stay stopped.

## Out of Scope

- Replacing Three.js or redesigning the fossil collection table layout.
- Changing which fossils have scans, scan file formats, or scan hosting paths.
- The instructional YouTube video linked from the fossil collection page.
- Fixing model framing, lighting, or camera placement unrelated to stopping render after close.
- Measuring or guaranteeing a specific CPU percentage on every device; the requirement is that scan rendering stops after close so usage returns toward the pre-open baseline.

## Suggested Improvements

1. **Technical.** Surface load and error states in the dialog (progress or a clear failure message). Today load progress and errors are only console-side, so failed loads are hard for visitors to understand.
2. **User experience.** Show a short loading indicator in the dialog until the model first paints, so a slow `.glb` is not mistaken for a blank or broken viewer.
3. **Technical.** Reuse or reset a single renderer per dialog across opens instead of constructing a new full stack every click once cleanup exists, to reduce open latency and context churn. Non-binding suggestion only.

## Open Questions

None that block planning. Root cause is known from reproduction above.

## Assumptions

1. The issue screenshot’s “clicking escape” means dismissing the native scan `<dialog>` with Escape; the dialog close control is the same close path for this requirement.
2. “The website might be rendering the scans even after clicking escape” is accepted as the product problem; the measured leftover animation loops are that problem’s mechanism.
3. Approximate return to the pre-open baseline is enough; exact CPU percentages vary by device and are not part of acceptance.
4. No change is required to the set of fossils or `.glb` files themselves.

## Update

3 December 2026. During `/runthrough-feature`, the technical suggestion to dispose Three.js GPU resources on close was accepted and moved into Functional Requirements. Load/error UI, a loading indicator, and renderer reuse remain suggestions only. Plan and review-plan were skipped as a disproportionate process for this isolated bug fix.
