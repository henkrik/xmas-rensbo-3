# Agent Guidelines

## Debug Logging
When I say "debug log", I mean logging a message to the on-screen `DebugConsole` rectangle (which is displayed when the `?debug` URL query flag is active) by calling `debugLog(message)` from [`src/core/debugConsole.ts`](src/core/debugConsole.ts) (also available globally as `globalThis.debugLog(message)`).

## Visual Verification (`npm run snap`)
Do **not** launch a browser subagent to walk around and play the game just to visually inspect 3D models, materials, or level areas. Instead, use the zero-token headless CLI snapshotter (`npm run snap`, implemented in [`scripts/snapshot.mjs`](scripts/snapshot.mjs)):

- **Inspecting an individual 3D asset (4-angle turnaround sheet in 1 image):**
  `npm run snap -- --studio=<assetId> --views=4`
  (Run `npm run snap -- --studio=list` for all asset IDs, including `materials` for the 24-tile PBR swatch board.)
- **Inspecting multiple level areas in 1 contact sheet:**
  `npm run snap -- --shots=outside-hero,basement-lounge,upstairs-tree --grid`
  (Run `npm run snap -- --shots=list` for all preset IDs, or use `--cam=x,y,z,tx,ty,tz --level=<levelId>` for arbitrary angles.)
- **Checking both renderers:** pass `--renderer=webgl` or default WebGPU.

Swarm workers editing separate asset modules under `src/rendering/models/` or `src/rendering/textures/` can run `--studio=<assetId> --views=4` independently against their own output directory (e.g., `--out=.snapshots/<worker>`).
