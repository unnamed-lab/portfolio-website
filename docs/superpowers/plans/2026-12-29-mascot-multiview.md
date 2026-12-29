# Portfolio Mascot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring the approved multi-view mascot to life across the portfolio with ten reusable clips.

**Architecture:** Retain the Meshy download as input to a repeatable Blender build. Share a demand-rendered, lazy R3F actor and one measured scroll controller across the prototype and homepage.

**Tech Stack:** Blender 5.3, Next 16, React 19, Fiber 9, Three, GSAP, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-29-mascot-multiview-design.md`

## Global Constraints

The owner approved one replacement using the corrected neutral mouth and Meshy rig (30 + 5 credits). Only local work afterwards. Original drawing and approved neutral sheet govern likeness. Target 20–35k triangles; 56–76px desktop, 40–52px mobile; DPR ≤1.5. Preserve native navigation, existing editorial work and unstaged changes.

## Review Focus

- Ensure wrists are free from hips, including during PushAway.
- Finish landings when scroll stops and recover after reverse scroll.
- Wake a parked renderer on a fresh gesture or movement.
- Ignore stationary hover repeats, drags and touch.
- Recompute anchors after responsive changes and respect live reduced motion.

### Task 1: Source and rig

Files: `assets/mascot/meshy_output/character-neutral/rigged.glb`, `tools/blender/produce.py`, `assets/mascot/mascot.blend`, `assets/mascot/textures`, `public/models/mascot.glb`, `tools/check-mascot.mjs`.

- [ ] Verify approved views and balance, submit once via CLI, download and inspect all sides and UVs. Record ID and charge.
- [ ] Check existing GLB with `node tools/check-mascot.mjs`; expect missing PushAway/maps. Require a skinned mesh, embedded texture, ten non-constant clips and matched walk/run loop endpoints.
- [ ] Build in Blender from the source, correct face scale and colours, fit and weight deform joints. Animate three loops and seven one-shots. Render comparison poses, check actual hand, hip and foot deformation. Export GLB facing +Z with ground at zero. Save packed blend and maps.
- [ ] Rerun GLB check and Blender QA. Check visible face and gait before promotion. Checkpoint only owned assets.

### Task 2: Isolated preview and actor

Files: `src/components/mascot/{mascot-control.ts,mascot-model.tsx,mascot-preview.tsx,mascot-waypoints.ts,mascot.test.ts}`, `src/app/mascot-preview/page.tsx`.

- [ ] Add `pnpm test:unit` checks for curved `sampleJourney` at endpoints and midpoints, mirrored direction and skip over divider. Confirm failure against fixed progress.
- [ ] Use pixel-space anchors. Share a `MascotControl` ref with clip, yaw, travel and wake signal. Crossfade actions via AnimationMixer. Invalidate on input and during bounded playback only. Expose all clips, wireframe and rotation for inspection.
- [ ] Run tests and exercise the preview with Playwright: stop after crossing, verify Jump → Land → Idle, reverse, wake after an idle pause. Inspect the rendered frames before homepage changes.

### Task 3: Editorial travel and pointer reaction

Files: `src/components/mascot/mascot-journey.tsx`, `src/components/mascot/mascot-fallback.tsx`, `tests/mascot.spec.ts`, `docs/mascot/production.md`.

- [ ] Add Playwright tests for 180ms hover, one push per entry from either side, drag exclusion and scroll cancellation. Expect missing gesture on current site.
- [ ] Scope one controller to the measured page. Tie travel to section boundaries, stop at work, point at Thinking, relax through Beyond, glance at Impact, wave at Contact. Block overlap, clean up listeners, handle visibility, resize, load errors and live preferences.
- [ ] Run Playwright and inspect screenshot sequences at desktop, tablet and phone sizes. Assert one static hero under reduced motion, zero mobile GLB requests and click-through. Verify console, network, accessibility, lint, typecheck, production build. Report evidence and limitations; preserve work already in flight.
