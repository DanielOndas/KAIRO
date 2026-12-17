# KAIRO STUDIO
Local web configurator for the Concept 001 visualization model. This is a material and assembly design study, not a product listing, a manufacturing tool or a firmware simulator.

## Preview
From the website worktree run `python3 -m http.server 8765 --bind 127.0.0.1`, then open http://127.0.0.1:8765/studio/. No external CDN or API is required. The GLB and Three.js 0.187.0 (MIT license included) live alongside the application.

## Features
Four material presets, six independently configurable material groups, surface roughness, orbit/zoom and fixed camera views, animated exploded assembly, enclosure visibility, auto-rotation, light/dark studio, browser-local state, shareable URLs, PNG screenshots and versioned JSON import/export. Shared links become available to other people only when the website is hosted at a reachable URL.

## Model source
The GLB was exported from the original `design/concept-001/KAIRO_Concept_001.blend` on the main worktree at frame 1. `export_model.py` exports only the device hierarchy and does not save to the Blender master. The runtime batches repeated geometry inside each assembly layer. Transparent plastic, screen cover and other procedural Blender materials use real-time approximations; the OLED imagery is not operational firmware.

Re-export with Blender:
```sh
/Applications/Blender.app/Contents/MacOS/Blender -b ../../KAIRO/design/concept-001/KAIRO_Concept_001.blend --python-exit-code 1 --python export_model.py
```
Run it from the studio directory in the sibling website worktree.

## Test
With the local preview running and Playwright installed, run `node tests/smoke.cjs`. Optionally set `PLAYWRIGHT_MODULE` to an existing Playwright module path and `CHROME_PATH` to an installed Chrome executable. The smoke test checks model readiness, preset/configuration sharing, import, narrow viewport and homepage navigation. The initial local Chrome review also exercised PNG/JSON downloads, reset and browser persistence.

## Manual assembly interaction
Quickly dragging anywhere on the model rotates the camera. Click to highlight a part, or hold it nearly still for 450 ms (550 ms on touch), then drag freely in the camera plane. A movement of more than 7 px (11 px on touch) before the hold finishes cancels the grab and starts orbiting. A wheel or second finger cancels the pending hold. Use a camera preset to move parts along a different plane. The Assembly selector also selects occluded layers, and Return selected / Return all parts restore manual offsets. Assemble restores both the exploded view and manual offsets. Individual fasteners, buttons, and circuit components are grouped by their exported assembly layer. Offsets are included in saved designs and shared configuration links.

To test direct part selection, dragging, persistence, return, and Escape deselection, run `node tests/parts.cjs` with the same environment variables as the smoke test.

Run `node tests/touch.cjs` to verify emulated phone swipe, pinch and hold gestures.
