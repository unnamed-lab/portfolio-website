# Portfolio mascot: production notes

Open `/mascot-preview` to inspect the rig. Drag to turn, choose any clip, or toggle Wireframe. Arrow keys start a walk and Escape returns to rest. On `/`, scroll through Selected work and pause at the technical divider to see the landing. Rest a mouse over the character for about 180 ms to trigger a two-palm push.

[Approved reference](turnaround/neutral-reference.png) · [Four views](turnaround/views.png) · [Actions](turnaround/actions.png) · [Face controls](turnaround/expressions.png) · [Browser hover sequence](../qa/mascot-hover.png)

## Editing and optimisation

Open [the packed Blender file](../../assets/mascot/mascot.blend) in Blender 5.3. Select the armature, enter Pose Mode and choose an action in the Action Editor. The Meshy skeleton has corrected hand, hip and sleeve weights and local finger and thumb controls. The nine facial controls are `Jaw` and left/right pairs for `Corner`, `Blink`, `Gaze` and `Brow`. The separate lip surface follows the face. Keep the resting mouth level, closed and centred, with no teeth. The approved neutral study supersedes the original tilted smile.

[performances.py](../../tools/blender/performances.py) authors the looping `Idle`, `Walk` and `Run` and the bounded `Jump`, `Land`, `Slide`, `Inspect`, `Point`, `Wave` and `PushAway`. The site controller handles travel. When changing clip lengths, update `DURATION` in `mascot-control.ts`.

The [web GLB](../../public/models/mascot.glb) contains 30,496 triangles, two meshes/materials, one embedded image and 36 joints in 2,591,604 bytes. The source had 1,032,830 triangles, reduced to 30,100 before rigging and adding lips. The [texture folder](../../assets/mascot/textures/) contains a 2048² colour JPEG, a 1024² normal map and a 512² roughness map. Only the colour image ships inside the GLB.

## Source and costs

The starting illustration is [profile.png](../../public/profile.png). The historical Meshy jobs cost 77 credits in total. The last checked balance was 923. A local rebuild uses the archived results.

| Stage | Task | Credits |
| --- | --- | ---: |
| Multi-view references | `01a2c212-255d-7711-be1c-986b8bba5af4` | 12 |
| First textured candidate | `01a2c225-0fd7-7134-b465-42c5252ce6c2` | 30 |
| Replacement from neutral references | `01a2c252-277d-7266-b499-ced239134c24` | 30 |
| Replacement body rig | `01a2c271-9c4b-73ea-9a4c-a21e3c8d4ce2` | 5 |

`assets/mascot/meshy_output/character-v1/` preserves the first candidate. The sibling `character-neutral/` directory holds `source.glb`, `rig-input.glb`, `rigged.glb` and bundled walking/running downloads. The shipped clips were authored locally.

## Rebuild from the archived rig

Run in PowerShell at the repository root with Blender 5.3, Python with NumPy and Pillow, Node and pnpm. Back up manual Blender edits first: the build regenerates `mascot.blend`. Running `produce.py` with `-- --prepare` instead reproduces only the intermediate rig input.

```powershell
$blender = 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
python tools/blender/prepare_maps.py
& $blender -b --factory-startup --python-exit-code 1 -P tools/blender/produce.py -P tools/blender/check_poses.py
& $blender -b assets/mascot/mascot.blend --python-exit-code 1 -P tools/blender/portraits.py -- --sequence
python tools/blender/sheets.py
```

Stop on any failed command. Inspect the sheets for lip closure, lid position, sleeves, palm orientation and foot contact before replacing the public asset. `check_poses.py` checks edge growth and sole contact, not full self-intersection. Blender geometry QA found no unweighted vertices or vertices with more than four influences.

```powershell
Copy-Item assets/mascot/meshy_output/character-neutral/candidate.glb public/models/mascot.glb
node tools/check-mascot.mjs
pnpm lint
pnpm typecheck
pnpm test:unit
pnpm build
pnpm test:e2e --workers=1
```

## Runtime and verification

`mascot-layout.ts` measures the portrait, columns, diagram, section rules, counters and contact title. `mascot-journey.tsx` positions a decorative, pointer-transparent wrapper on native scroll. The shared director releases the scrubbed jump after 170 ms of stillness to complete the remaining landing. A push uses the latest mouse position, ignores touch, drags and controls, then restores the resting direction.

Each Three.js mixer owns actions on a cloned skeleton. Cleanup stops playback without uncaching bindings under reusable actions. Removing those bindings during React Strict Mode effect replay caused the original `_cacheIndex` failure. The demand renderer caps pixel ratio at 1.5, checks visibility and parks after 3.2 seconds of idle playback. The homepage uses a loading poster, WebP poses and eight stride frames on phones, data saver or failure, and one static hero for reduced motion.

- GLB validation, lint, typecheck, production build, 12 unit tests and 19 Playwright tests passed. The production run used port 3289 because 3187 was occupied. Coverage includes keyboard navigation, automated axe checks, route return, GLB failure, WebGL loss, touch, drag, hover, click-through and reduced motion.
- In the development browser, exercised every clip, repeated PushAway, keyboard direction, Escape, drag and wireframe. The GLB and sampled WebPs returned HTTP 200. The normal journey reported no console errors. Three.js emitted a clock deprecation warning during development.
- Inspected hero, work and contact at 1440×900, 768×1024 and 390×844. Desktop reduced motion changed one canvas to one static mascot, then restored one canvas. The layout suite also covers 1280, 1024, 820, 360 and 320px widths. Gutter scaling varies with the available space.
- Across 48 sampled animation-frame intervals on a scripted desktop walk, the browser recorded two indexed draws per frame, a 33.3 ms median interval and a 33.4 ms 95th percentile. Physical phones, manual screen-reader testing and a full frame-by-frame collision audit remain unverified.
