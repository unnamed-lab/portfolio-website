# Portfolio mascot: multi-view production design

This updates the earlier procedural mascot design for the current Next 16 / React 19 portfolio. The illustration in `public/profile.png` is the authority for character identity. `docs/PORTFOLIO_DESIGN_SPEC.md` §§5–6 and `docs/FRONTEND_AGENT_HANDOFF.md` guide the editorial layout and motion.

## Intent and scope

Let employers and collaborators follow one recognisable signature character between real works. The headline, photography, projects and contact actions lead. Preserve the existing site, reading order, native scroll and accessible HTML. Do not add accessories, logos, game controls or an opening sequence that delays reading. No deployment or unrelated content changes.

## Approaches

- **Chosen: multi-view Meshy references, one textured mesh, local Blender production.** The original pose obscures the hands, shirt and hips. Front, side and back views resolve those areas before spending on geometry. The owner chose this route with a visual checkpoint. The reference task cost 12 credits. After approval, one standard textured Multi-Image to 3D task is estimated at 30 more ([API prices](https://docs.meshy.ai/api/pricing), 2026-12-29). Additional generations or paid rigging require separate agreement.
- **Single-image Smart Topology** would cost an estimated 15 credits and allow a direct triangle target, but leaves more depth and hidden garments to inference.
- **Existing procedural build** is reproducible and already exports nine named actions. Its projecting eyes, round mouth, short shirt and distorted joints in the previous pose sheet make it an unsuitable likeness. Keep it as a recoverable baseline; reuse only suitable animation work.

## Character

![The owner's illustration and the three neutral Meshy reference images](../../mascot/turnaround/meshy-reference-v1.png)

Use the original three-quarter illustration alongside the front, profile and back studies. Judge head scale in the original stance with one hand at the pocket and opposite fist raised. The drawing projects the head at about 32% of total height; the neutral front study is closer to 29%. Favour the drawing. Keep the short black crop with squared temples, tapered jaw, brown eyes with defined upper lids, asymmetric brows, tiny nose and narrow tilted smile. Match dark brown skin and blue shirt to the drawing under neutral light. Preserve white collar points, rolled white sleeve cuffs, white tee, navy trouser folds and black shoes with pale soles. Soften the generated ankle bands into folds. Keep the back plain.

## Production and review

1. Use the three consistent neutral images from Meshy task `01a2c212-255d-7711-be1c-986b8bba5af4` after owner review. If the task expires, use the local PNGs, front first. Preserve the original download and provenance separately from the web build. No regeneration is needed for a download failure.
2. Inspect a free-turn preview before detailed modelling. In Blender 5.3, correct proportions and colours, separate fused hands or clothing, repair topology, preserve UVs or rebake maps and set a feet-centred origin. Keep matte fabric and restrained eye highlights. Target 20–35k triangles with small texture maps. Keep editable source, individual texture maps and reproducible export instructions under `assets/mascot` and `tools/blender`. Validate the new asset before promoting it to `public/models/mascot.glb`.
3. Rig hips, spine, neck, head, shoulders, elbows, wrists, hands, knees, ankles and feet. Provide blink and subtle gaze via facial controls where suitable. Check actual weighted deformation at motion extremes, especially the collar, elbows, waist, fingers and shoes. Loop Idle (breath and blink), Run and Walk. Author Jump, Land, Slide, Inspect, Point and Wave as bounded actions. Match takeoff/landing poses and crossfade interruptions. Keep travel in the controller. Render front, three-quarter, profile, back and Idle/Run/Jump/Land from the actual asset. Check the saved Blender file, GLB skin, maps, clips, loop seams and browser playback.
4. Exercise the exported GLB in the isolated preview first. Use the same motion controller as the homepage for a two-section curved run, jump, landing and rest. Verify slow, fast and reversed scroll, keyboard movement, stopping mid-action and waking from idle before expanding to all sections.

## Choreography and rendering

Use the current Fiber 9 canvas, Three.js mixer and GSAP ScrollTrigger. One scoped controller maps native scroll to measured section marks, updating refs and the decorative wrapper transform rather than rerendering React on each frame. Refresh after layout changes, fonts and breakpoint changes. Follow measured gutters and short SVG curves at section boundaries; stay outside text, navigation, screenshots, numbers and controls. When space runs out use the nearest clear margin, or hide the character for that interval. Crossing an actual work divider is the main motion accent.

| Location | Action |
| --- | --- |
| Hero | Enter beside the portrait, glance towards the introduction, set off with scroll. |
| Selected work | Slow beside the featured project, inspect it, hop once across a rule and land. |
| How I think | Approach the architecture drawing and point to a node. Walk through Experience. |
| Beyond the code | Slow beside the founder or research panel. |
| Impact | Short run along the baseline; settle facing the figures as they count up. |
| Contact | Turn, wave once and rest clear of the links. |

Use actual distance and direction for stride and yaw. Complete one-shots and settle even if scroll events stop. Reverse travel should turn naturally; jumps to anchors should resolve the destination directly. Use a roughly 5–8vw desktop frame with 56–76px visible height in normal travel and ≤90px for a hop. On tablets reduce motion and pixel density. On phones use a lightweight rendered sequence at 40–52px height with shorter movements. Use a poster while loading and on data saver, WebGL failure or model error. For reduced motion, retain one static hero placement. Keep decorations hidden from assistive technology and transparent to pointer input. Lazy-load the client-side canvas, cap DPR at 1.5, request frames only when needed and pause when hidden or offscreen. Clean up timers, media listeners and triggers on unmount.

### Cursor interaction: PushAway

Add a tenth, locally authored `PushAway` clip. With a fine hovering mouse over his visible silhouette for about 180 ms while settled, he glances at the pointer, turns towards its side, bends his knees and presses out with both open palms. His weight shifts back a little on contact. Hold briefly, then ease back to the current section's rest state. One gesture per entry; use a small exit margin so the pose itself cannot retrigger the action. Cancel on resumed travel, blur or lost visibility. Keep total duration near one second.

Observe passive window pointer events against the visible character, excluding canvas padding, page controls and drags. The wrapper remains `pointer-events: none`; keep native cursor position, focus and clicks intact. Ignore touch, reduced motion and image-only modes. Check both sides, quick fly-bys, a stationary pointer, re-entry, scroll interruption and underlying links in Playwright. Capture rest, contact and recovery frames.

## Acceptance

Compare actual renders to the reference both enlarged and at display size. Record GLB bytes, triangles, textures, draw calls, animation behaviour, frame pacing and any limitations. Use unit checks for path and action logic, then Playwright at 1440×900, 1280×800, 768×1024, 390×844 and 360×800. Check intermediate sizes, overlaps, keyboard and touch navigation, slow/error loading, reduced motion toggles, WebGL loss, repeated mount, console and network. Document browser evidence separately from physical device results. Run lint, typecheck, tests and build. Keep the original fallback available if the new mesh cannot pass review and report the precise remaining gap.

After the owner selects the reference sheet, the builder checks the actual mesh against it and Image 1 before rigging and reports the comparison. If the likeness or rig remains unsuitable after local corrections, use the original illustration for the homepage fallback and complete the integration layer separately. Report the failed checks and retain the new candidate for review. The builder owns topology repair method, rig implementation, compression choices, timing and exact waypoint offsets subject to these checks. Original likeness and the editorial hierarchy take precedence over adding effects.
