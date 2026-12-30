# Editorial landscape · motion implementation plan

- [x] A — profile the existing production journey, reproduce jumps and audit the rig.
- [x] B — prove the camera, swept path and real GLB on an isolated scroll stage.
- [x] C — author the seven compositions and responsive route.
- [x] D — integrate with HTML, progressive loading, observers and fallbacks.
- [x] E — add bounded, reversible actions and idle reactions.
- [x] F — verify single-sample rendering, recheck the ink edge and repeat the production gates.
- [x] G - map the preview against the live homepage layout, with measured destinations and an isolated landscape view.
- [x] H - wrap the paper around the portrait and first project frames; protect caption and focus areas.
- [x] I - check the map and foreground in both directions, after reflow and on smaller screens. Record the actual placements and remaining visual-review gaps below.

## H–I · Canopy Trail follow-up (2026-12-30)

The hero and Selected Work copy now reserve paper-only reading zones by masking the transparent film strip instead of adding translucent or blurred panels behind words. `landscapeSafeTop` keeps the gallery introduction clear; portrait and first project frames still occlude the landscape naturally. The longitudinal road continues past the camera's visible crop; the hero view shows its lower continuation beyond the viewport rather than a capped end. The opening actor faces the camera. The original drawing in `public/profile.png` also appears as a cropped sketchbook print above the portrait's upper-right corner. Both prints open native dialogs; the desktop and mobile placements keep the sketch away from the face. Hover treatment remains restrained; essential viewing uses buttons and dialogs, not hover alone.

Fresh verification on the production build: `pnpm build`, `pnpm lint`, `pnpm typecheck`, `pnpm test:unit` (**31/31**), and `pnpm exec playwright test tests/motion.spec.ts --workers=1 --output=.playwright-mcp/canopy-check-2` (**13/13**). The browser suite covered the forward/reverse gallery masks, both dialogs with Escape and keyboard focus return, isolated station selection, expansion/reflow and reload, desktop/tablet/phone renderer choices, reduced motion, browser history, context loss and failed model loading. The first run had a test-only strict-selector failure because the concept print added a second `figure`; narrowing that selector to `.portrait-card` produced the clean rerun. Live production Chromium checks opened and closed the sketch dialog and confirmed focus returned to its trigger. [Desktop hero at 1440](qa/canopy-verified-hero-1440.png) · [Mobile portrait and print at 390](qa/canopy-verified-portrait-390.png).

Browser console: zero errors, two `THREE.Clock` deprecation warnings from the renderer bundle. Network: one cancelled stride-frame request after viewport changes (`ERR_ABORTED`), with no failed page or model request in the checked route. Visual checks covered 1440 and 390 in this pass; the automated tablet test covered 768 geometry but not a fresh visual screenshot. Full physical-device, Safari/Firefox, long-session memory, screen-reader and GPU frame-time verification remain outstanding. The entrance below is a later change and not included in these earlier results.

## J · Portfolio entrance (2026-12-30)

The first unanchored homepage visit gets a full-screen, non-interactive forest-paper overlay tracing the existing path, with intro/work/contact station markers. A tiny early script enables it only with JavaScript, motion allowed and no prior visit in the tab. Hydration ends the overlay immediately; a 4-second escape hatch prevents a stranded cover if hydration fails. The drawing may not complete on a fast connection: it deliberately does not delay the page. The hero heading and introduction then decode in a 480ms visual layer while the original SSR text remains present for accessibility, no-JS and copy selection. A 1.2-second safety timeout finishes an interrupted decode. The GLB and portrait are not readiness gates.

Browser checks cover the delayed hydration cover, normal handoff, reduced motion, no JavaScript, direct `#work` entry and a failed decorative model request in `tests/entrance.spec.ts`. The old mascot test's generic `main > [aria-hidden=true]` selector was narrowed to `.mascot-journey` because the entrance adds a second decorative child. This section's verification and remaining limitations are recorded separately from the earlier Canopy Trail run.

**Revision (same day, supersedes the two paragraphs above):** the owner replaced the dark overlay with the warm-paper "Trail Wakes Up" sequence — GSAP trail draw → arch unfold → mascot run on pre-rendered stride frames along a MotionPath → settle hold → arch reveal, with readiness = hydration + `document.fonts.ready` (bounded race), a Skip intro button after 1.2s, a visually-hidden loading status, and a pure-binary 700ms decode sweep. The inline 4s escape now only fires when React never hydrated (`data-entrance-hydrated`), so it cannot cut the intro mid-flight. The WebGL canvas mount in `MascotJourney` is deferred to browser idle so its parse never competes with hydration or the timeline. Full record: [LOADING_EXPERIENCE.md](LOADING_EXPERIENCE.md). Final verification: `pnpm test:unit` 32/32, full Playwright suite 40/40, Lighthouse desktop Performance 67 / Accessibility 100 / Best Practices 100 / SEO 100 (TBT 630ms after the idle defer, down from 5,350ms), mobile Performance 68 / Accessibility 100 / Best Practices 100 / SEO 100.

## K · Hero→work landscape disappearance fix (2026-12-30)

Owner report: scrolling from the hero into Selected Work, the 3D landscape seen in the hero suddenly disappeared. Root cause, verified by a stepped-scroll browser probe: `landscapeSafeTop` counted the `#work h2 + p` reading zone as soon as its top crossed the viewport bottom, capping the reserve at full height in a single frame (measured `--world-safe-top` 611px → 900px and the wrap jumping +160px between scrollY 80 and 160), which masked the whole film and clamped the camera down at once.

Fix in `mascot-layout.ts`: a zone carries no reserve until it is within a 240px approach below the fold, then ramps the reserve up proportionally as it nears (`height × (1 − overshoot/240)`), joining the in-view `bottom + 24` reserve continuously at the fold and leaving at zero when its bottom passes. The reserve is therefore a continuous function of scroll in both directions, and the strip sinks behind the approaching chapter instead of cutting out.

Evidence: new unit continuity test in `landscape.test.ts` (reserve change ≤40px per 10px scroll step, ends at 0) — `pnpm test:unit` **32/32**. New browser test in `tests/motion.spec.ts` stepping 25px RAF-by-RAF 0→1300→0 asserting ≤100px reserve change per step and forward/reverse agreement within 4px — passed on rerun after one model-ready timeout under machine load. Full `tests/motion.spec.ts` **14/14** on the production build, including the previously flaky case-study round trip. Headless capture mid-transition at scrollY 150: [hero→work transition](qa/hero-work-transition-150.png).

## A · Production diagnosis before changing the renderer

The earlier journey below is the baseline, **not** the new world. Rebuilt the actual dirty checkout (`pnpm build`), checked the binary with `node tools/check-mascot.mjs` and opened `/` in Playwright Chromium (headless, SwiftShader, localhost, DPR 1). [Unmodified hero](qa/before-hero-1440.jpg). The following route is reproducible: let the canvas park, take the first featured article top minus 460 as W, start W−300 and move ±10 CSS px per RAF for 45 steps each way. Record wrapper bounds, canvas clip and heading. Then step from 130px before to 90px past `#technical-work` top minus .55 viewport heights, wait 260ms; visit middle and footer.

- At 1440×900 the old `measureRoute` moved 680px (1400→720) in 160px of scroll; the cubic derivative peaks at 6.375. Measured up to **64px sideways per 10px**. It also ran in place on long constant-X spans. At scroll 669, Inspect was already playing at x=875; 50px later the actor was still inspecting at x=720. Heading changed with segment sign, including on the fixed-X stretch. This is a timing/space mismatch, not a faulty GLB.
- At divider+90 the canvas still reported Jump: the skipped-span branch played a timed jump *after* both scrub ranges. The settle timer also switched a stationary scrub to timed playback. A position, a scrubbed skeleton and a moving CSS shadow could imply three different ground levels. Walk/Run used elapsed time and ScrollTrigger velocity even where world travel was zero.
- No prolonged XY tween or duplicate homepage director found. `mascot-journey` wrote a CSS transform immediately; CSS `mascot-arrival` added a second independent translate for 500ms. R3F applied damped yaw and mixer weights later, with a .05s delta cap. At 1440 the original canvas was just 76×104, 23° perspective, centred on the character, not the page. There was **no** surface or shared camera. Independent frame delivery under load can show an old pose at a new location. Top, middle and footer had one canvas, zero running CSS animations and a coarse heap reading of 26MB. GLB fetch 441ms; RAF median/p95 50/433.3ms, 32 of 90 >50ms. 390×844: no GLB/canvas, 16.7/33.4ms, 3 >50ms. These are noisy browser scheduling samples, not isolated GPU costs or field FPS.
- Existing `ResizeObserver(main)`, image load and font hooks already remeasured. No evidence that every expansion went stale. But skipping out-of-order anchors, measuring translated reveal boxes, relying on total height alone and resampling synchronously on every image decode are avoidable hazards. Header scroll only owns navigation; Reveal and counter ScrollTriggers own DOM, not the rig. Native details, dialog and pre-sized images remain HTML. The current Suspense/loader cache, error boundary, visibility checks and skeleton clone are reusable.

## B · Design contract

Run `/mascot-preview/landscape` via `pnpm dev` for the [isolated study](qa/landscape-study.jpg). Before integrating, stepped a 1280×800 Chromium viewport 0→3→6→10→14→20→25→100→320→800→1400 then back via 800, 320, 25 and 0. Observed Idle, Walk and Run. Outbound/return distances at 25, 320 and 800 were .1526, 1.9532 and 4.8830m in both directions. Stopped after a wheel step, resized to 768×1024; Idle at 3.9903m vs expected 3.990326. Unit check projects the sole at the same pixel through changing pitch. This proved the core conductor before adding the editorial scenes.

Follow a folded sheet from the photograph through the print gutter to a quiet landing at the invitation. Recruiters and engineering peers can read, open work and reach contact without operating the scene. Scroll alone moves the world. Mouse dwell is optional, decorative and unavailable over controls; touch and keyboard use the real HTML. No pinning or simulated scroll.

- Continuous geography, metres, Y up, GLB 1.705m. Sweep a bevelled paper section on a 3D curve. Paper/alternate paper top, divider-coloured cut edges, forest hairline, deep-forest occlusion. Bake low-relief shading into vertex colours. Ambient 1.45, key 1.9, fill .55 for the existing rig. No HDR, particles, post chain, physics or shadow maps. Preserve fonts, shell and spacing.
- One orthographic camera, zero roll, shallow changing pitch, pan and zoom; render a cropped transparent film strip instead of shading empty page pixels. One native ScrollTrigger resolves semantic intervals into world distance. Only R3F writes live camera, ground, sole and shadow; distance controls stride. Bound the world to <50k triangles, <10 draws, DPR ≤1.5, no extra texture files, no idle loop. Aim for 16.7ms on hardware; check software separately.
- Portrait bend → preview saddle/Inspect and one expansion joint → straighter diagram landing → narrow outer ledge through work history → lifted research bridge → flat shelf/Point by dated metrics → low Wave landing. Narrow screens use less relief and shorter reach, phones a 2.5D inset, reduced motion one still. No travelling canvas in case studies.

## C–E · Shipped choreography and ownership

The homepage uses one `mascot-journey` ScrollTrigger. `measureLayout` reads document boxes on layout changes. `sampleLandscape` maps native scroll to a chapter and its fraction, then to a longitudinal distance on the same curve. No wheel accumulation, pin, time-based camera easing or per-frame React state. The old `createDirector.move` / waypoint sampler belongs to the separate manual clip viewer only.

| Reading position | Path station | Composition and action |
|---|---:|---|
| Introduction | 0 | A folded ridge below the portrait with the widest view of the paper. Idle; optional PushAway after a 180ms fine-pointer dwell away from controls. |
| Selected work | 6, 16 | Frame the two-column gutter, Inspect on pause. Preview frames cover the path on exit. Jump and Land scrub across a recessed joint by the technical subheading. |
| Engineering | 22 | Open the margin at the Herald figure. Point on pause, then keep the explanatory copy and stack clear. |
| Experience | 27 | Low, narrow outer ledge without entry-by-entry gestures. |
| Beyond | 33 | The paper lifts into a bridge and the camera tilts down to expose the second fold. |
| Impact | 37 | Level shelf beside the real GitHub snapshot. Point on pause. Counters use their own once-only HTML reveal. |
| Contact | 41 | A final low landing, one Wave on arrival, then Idle. Links, copy and footer stay in HTML. |

`paper-path.ts` sweeps a bevel and an ink inlay on a 3D curve and bakes the folds into one indexed mesh. The parameter is longitudinal distance, not exact spline arc length. `mascot-model.tsx` samples that curve for the orthographic lens, rig, surface slope and soft shader shadow. The lens changes pitch (.19–.34 rad) and zoom. A single masked, fixed film strip is at most 920×192 CSS pixels on the homepage. R3F positions the strip and camera together; the DOM silhouette box is only for pointer bounds and the loading/fallback image. Section paper sits below this non-interactive layer (10), editorial copy and frames above it (20), followed by navigation (50) and native top-layer dialogs. The prototype has its own route, not a second homepage renderer.

`landscape-control.ts` advances stride phase by absolute distance travelled, preserving phase on reversals. Run enters above 3.5 and exits below 2.2 path units/s. The rig takes yaw from the signed path tangent during strides and applies world slope independently of yaw. A 130ms blend smooths action changes. A pause of 180ms permits Inspect or Point only near the relevant station. The live rig holds a deterministic Jump (15.2–16) or Land (16–16.6) pose if stopped at the joint. Skipping both ranges never queues a later leap. Elsewhere, mixer completion releases one-shots. The demand loop parks after 3.2s of idle wall time and checks visibility; shared GLB resources stay in the loader cache, while cloned skeletons and generated path geometry are disposed per mount.

ResizeObserver watches the main box, sections, first project, diagram and metrics. Font completion, disclosure toggles, viewport refresh and persisted page restoration resample the route. Images reserve intrinsic space, with changed sizes picked up by observers. Initial fragments land before smooth anchor travel is enabled. Reduced motion leaves one still on the homepage. Phones, short coarse-pointer landscape windows, Save-Data and unavailable WebGL use WebPs on a CSS shelf. Model load failure and context loss also select this fallback. It uses timed frames, not live 3D or a continuously scrubbed pose. Tablet layouts use narrower framing and the smallest WebGL tier halves the spine subdivisions. Case studies keep reading-focused reveals.

## F · Final production evidence

- `pnpm build`: 19 static outputs. `pnpm lint`, `pnpm typecheck`, `git diff --check -- src tests DESIGN.md` passed. `pnpm test:unit`: **17/17**. `node tools/check-mascot.mjs`: ten clips, two materials, two meshes and 36 joints audited. `pnpm test:e2e --workers=1 --output=.playwright-mcp/landscape-final`: **22/22 in one run** (2.0 min). Includes prototype reversal, archive and note expansion/collapse, reload at depth, direct fragment entry, case-study return, click-through, keyboard dialog and focus, mobile menu/history, rotation, reduced motion, missing GLB, no WebGL, context loss, responsive overflow and automated axe checks. Earlier failed runs exposed a transparent foreground wrapper intercepting links, a stationary poster holding Land after resize, initial fragment travel interrupted by refresh and slow gesture completion. Fixed before the final run.
- Production Chromium round trips: scroll from top to bottom and back in steps of at most 80px per RAF. After two RAFs compare native scroll, rounded silhouette centre X and foot Y, and (on WebGL) renderer-reported distance to four decimals. **9/9 matches at each viewport**, including both sides of the joint; returned to scrollY 0. No observed console errors, uncaught page errors or HTTP responses ≥400 on these trips. This checks spatial state, not pixel identity, instantaneous latency or identical walking poses. The two rows of each strip are down and up, columns aligned by checkpoint.

| Production viewport | Hero | Gallery | Diagram | Bridge | Contact | Down / up |
|---|---|---|---|---|---|---|
| 1440×900 | [hero](qa/landscape-hero-1440.jpg) | [work](qa/landscape-work-1440.jpg) | [flow](qa/landscape-diagram-1440.jpg) | [bridge](qa/landscape-bridge-1440.jpg) | [end](qa/landscape-contact-1440.jpg) | [strip](qa/landscape-trip-1440.jpg) |
| 768×1024 | [hero](qa/landscape-hero-768.jpg) | [work](qa/landscape-work-768.jpg) | [flow](qa/landscape-diagram-768.jpg) | [bridge](qa/landscape-bridge-768.jpg) | [end](qa/landscape-contact-768.jpg) | [strip](qa/landscape-trip-768.jpg) |
| 390×844 | [hero](qa/landscape-hero-390.jpg) | [work](qa/landscape-work-390.jpg) | [flow](qa/landscape-diagram-390.jpg) | [bridge](qa/landscape-bridge-390.jpg) | [end](qa/landscape-contact-390.jpg) | [strip](qa/landscape-trip-390.jpg) |

Same 90-interval gallery probe as A, headless Chromium, local production, DPR 1, SwiftShader on desktop. One sample per build; timing is noisy. Peak X is the largest horizontal change of the silhouette proxy per 10px scroll step in this window.

| View | Median ms | p95 ms | >50ms | Peak X px |
|---|---:|---:|---:|---:|
| Desktop before | 50.0 | 433.3 | 32 | 64 |
| Desktop after | 66.6 | 66.7 | 57 | 20 |
| Phone before | 16.7 | 33.4 | 3 | 7 |
| Phone after | 16.7 | 16.7 | 0 | 4 |

The large lateral skip is smaller and the high-percentile desktop interval improved, but the **desktop median regressed** and more samples exceeded 50ms. Do not call this a 60fps pass. The desktop renderer reported 4 draws and 41,658 triangles; a 920×192 buffer instead of full-screen. Top, middle and footer showed one canvas and ~26MB coarse JS heap, with idle parking observed at both ends. GLB request 206.6ms on localhost, versus 441ms before for the same bytes; not evidence of a download optimization. Phone: no GLB or canvas, ~10MB coarse heap. These readings exclude GPU memory. The existing 2048² image is ~21.3 MiB decoded RGBA8 with mipmaps; no new environment texture download.

Remaining checks: representative hardware GPU profiling, physical touch devices, Safari, Firefox, screen readers, long-session memory and thermal behavior. Automated scans are not accessibility certification. No inverse kinematics or measured guarantee of zero foot slip on every frame.

## Previous implementation (historical baseline)

<details><summary>Superseded planning notes, asset measurements and pre-landscape test history</summary>

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give recruiters and engineering peers a continuous guide to the actual work without slowing down reading, inspection or contact.

**Architecture:** A single homepage ScrollTrigger samples a path measured in document pixels. A mutable director supplies one demand-rendered rig or the matching lightweight renders. Independent, once-only reveals enhance server content; native scrolling and routing own history.

**Tech Stack:** Next.js 16.5.3 App Router, React/DOM 19.3.1, Tailwind 4.3.5, GSAP 3.15.1, @gsap/react 2.1.2, Three 0.188.0, R3F 9.8.2, Drei 10.7.9 installed. ScrollTrigger is the existing plugin; no new packages needed.

**Spec:** User's Portfolio Motion System implementation brief, [design rules](../DESIGN.md) and [product context](../PRODUCT.md).

## Global constraints

- Preserve Instrument Serif, Geist, mono metadata, Hugeicons, paper/forest tokens, 1360px shell, 20/40px gutters and existing content. Tailwind sm/md/lg/xl are 640/768/1024/1280px.
- Keep native anchor scrolling, semantic links, dialogs, focus and disclosures. No pins, cursor replacement, loading gate, new sections, or new model. One static character when reduced; no WebGL on phones or Save-Data.
- Use the working tree's modified GLB, preview and untracked WebPs. Keep changes unstaged to avoid bundling the owner's unrelated work.

## Review focus

1. Reload at depth or reverse mid-gesture: same coordinates and no queued jumps.
2. Open archive/notes, swap orientation, or change fonts: retarget actual edges, not percentages.
3. Toggle reduced motion mid-count: exact numbers now, one still, no stale canvas.
4. Unsupported WebGL, context loss, late model or failed fetch: character fallback and fully usable page.
5. Back/forward between home and case study: no duplicate rig, trigger or menu state.

## Audit before implementation

`src/app/layout.tsx` owns the skip link, sticky `SiteHeader`, fragment-based pre-hydration menu, global footer, profile socials and scroll CSS. `src/app/page.tsx` orders Hero → Work (four featured, three technical, archive) → Thinking (Herald flow, notes and nested Stack) → Experience (`about`) → Beyond (startups and research) → Impact → Contact. `SectionHeading` carries a numbered rule. `ProjectVisual` uses fixed-aspect Next images and a native fullscreen dialog. Copy email uses a live region. Impact uses the repository's dated GitHub snapshot (`src/content/metrics.ts`: 60/46/15 on 2026-12-29), not live telemetry.

`/work/[slug]` generates case studies with a sticky summary, `Reveal` blocks and next link. `/mascot-preview` is already an isolated rig tester. Baseline `Reveal` only covers experience and case studies and reads motion preference once, as does the RAF counter. No custom smooth scroll. Homepage lazy Canvas already has Suspense, a local error boundary, intersection/visibility checks and demand rendering. Its legacy progress percentages cross content, the timer-based jump outlives navigation, and the preview has a separate unused-on-home director. The old `profile.png` fallback does not match the current glTF poses.

Baseline local Playwright (dev): 1440×900 work starts at y=820, featured previews y=1179 with 40px centre gap; at 390×844 work starts at 1327 with a single column. At 768×1024 contact starts at 9972, only 317px below metrics. Top/middle/end sampled one desktop canvas (GLB request 233ms on localhost) and no phone canvas; zero ongoing CSS animations after settling. Seven baseline unit tests pass.

### Asset and camera inventory

`node tools/check-mascot.mjs` plus GLB JSON, sharp metadata and Three GLTFLoader/AnimationMixer sampling (10 times per clip, skinned bounds, texture read separately) verified Blender glTF 2.0 binary `public/models/mascot.glb`, 2,591,604 bytes. Two skinned meshes `Mesh_0` and `Lip contour`, 30,496 indexed triangles, two double-sided nonmetal materials `Cotton and skin` / `Lip shadow` (roughness .78/.90). One embedded 2048² JPEG base color (919,334 bytes; ~21.3 MiB estimated RGBA8 with mipmaps). No additional environment, shadow map or post effects. Root Mascot has identity transform, feet pivot at origin, +Y up, +Z towards camera, unit scale. Idle bounds (-.316,0,-.248) to (.316,1.705,.249); sampled union (-.452,-.002,-.424) to (.453,1.836,.530). Keep 23° perspective from (0,.90,5), ambient 1.45, key 1.9 and fill .55. Cap DPR at 1.5. CSS contact shadow. Target two mesh draws; stop rendering when parked.

36 joints including Root/Hips, spine, articulated limbs, head, blink/gaze, brow, jaw and corners. Each action has 108 finite tracks. Loop endpoints match within 0.0001. The existing mixer crossfades but resets incoming weights on interruption; verify blended playback and parking in browser. No required role missing; no separate sit clip.

| Actual clip | Seconds | Use |
|---|---:|---|
| Idle | 3.233 | neutral, blink/gaze, park after a cycle |
| Walk | 1.100 | slower stretches and research |
| Run | .700 | energetic travel |
| Inspect | 1.633 | featured preview, quieter research stop |
| Jump / Land | .633 / .433 | reversible technical divider beat |
| Point | 1.433 | Herald flow and impact figures |
| Wave | 1.333 | closing greeting, return to idle |
| PushAway | 1.133 | one reaction after a fine mouse dwells on the resting silhouette for 180ms; drag and scroll cancel it |
| Slide | 1.033 | manual preview only; no suitable homepage target |

### Approaches and choreography

Use measured anchors instead of viewport-wide percentage sweeps (which miss narrow gutters) or pinned canvases (which interrupt reading). Keep the small transparent layer above section paper, below foreground photography, previews, navigation and native dialogs. No hit testing. Align feet with the hero curve, image edges and horizontal rules. Reserve narrower lanes alongside dense type and controls. Use the existing front, stride and pose WebPs when WebGL isn't appropriate. No synthesized gestures.

| Beat | Layout target and movement | Responsive adjustment |
|---|---|---|
| A | Headline immediately readable, then copy and actions; short arrival by portrait, arc into Work | Start beside actions above stacked portrait |
| B | Inspect first preview at the gutter, travel between cards, cross `technical-work` rule | Single column: follow outer trim, shorter excursions |
| C | Slow at Herald flow; follow notes and stack along outer edge | Inspect the top edge on small screens |
| D | Walk past experience, pause at Beyond rule by the research column | Stay outside narrow copy |
| E | Turn toward metrics as they appear, one count per value | Keep stacked values clear |
| F | Settle on contact divider facing closing message, wave then park | Keep mail, copy and footer clear |

Timing: interface 160–220ms, media 380ms, headings 500ms, section rules 650ms, stagger 60ms; ease-out UI, power3.out reveals, smoothstep travel with no timed positional lag. Reduced motion bypasses entrances, travel, idle and counting.

## Execution ledger

- [x] Phase 1: audit, baseline and specification above.
- [x] Phase 2: `src/components/motion/motion.ts`, `globals.css` tokens and scoped `reveal.tsx` lifecycle. Live preference test in `tests/motion.spec.ts`.
- [x] Phase 3: extended `src/components/mascot/mascot-control.ts` director and `mascot-model.tsx` mixer for interruption, parking and scrub. Divider reversal and gesture retention tests failed with the old controller, passed with the new one (9 unit tests).
- [x] Phase 4: `mascot-layout.ts` measures HTML → `Anchor[]`; `mascot-waypoints.ts` samples reversible coordinates; `mascot-journey.tsx` owns the transform. Observed `Inspect` and left-facing model at 720px in the desktop browser.
- [x] Phase 5: `site-header.tsx`, `section-shell.tsx`, hero, work entries, `project-visual.tsx`, `metric-counter.tsx`, copy and case study interactions. Verified keyboard, focus, anchors, exact counters and history.
- [x] Phase 6: `mascot-fallback.tsx`, still placement and responsive path tuning. Verified phone rotation, the 768px tablet boundary, live reduced preference, model failure, context loss and throttled scrolling.
- [ ] **In progress — Phase 7:** Production build, unit and browser tests, independent source review, QA captures and measurements below. Recheck native mobile anchors and transformed canvas sizing.

## Implementation and QA results

The homepage uses a fixed, non-interactive wrapper at z-index 10. Portrait and preview frames at 20 can occlude it; the sticky header at 50 and browser top-layer dialogs stay above it. `measureRoute` measures card and diagram edges, section rules and the contact heading. The sampler interpolates from native scroll position in either direction, tracking the document vertically on crossings. Small screens use shorter side trips. The diagram gesture on mobile is Inspect at the **outer edge**, rather than Point. The mobile Journey keeps the same positioning logic and uses eight stride images plus pose renders. A short coarse-pointer landscape window also stays on these images. Reduced motion uses a single hero still and no journey. The manual `/mascot-preview` is an explicit diagnostic viewer, separate from this homepage policy.

The director scrubs Jump for 104px before the technical divider and Land for 72px after. A stop of 170ms releases the playhead to complete the landing. Moving again cancels that release; an unchanged refresh does not restart the beat. One-shot gestures have an exit buffer. The rig blends from current action weights over 130ms and parks after 3.2s of simulated idle. Loader-owned geometry and texture are shared; skeletons are per mount. ScrollTrigger, media, observers, listeners and timers are scoped to their owners. Case study intros use CSS; native routing remains in charge of history. `Reveal` completes on keyboard focus, skips already-visible blocks, and GSAP media cleanup restores counter values immediately.

### Verification

- `node tools/check-mascot.mjs`: passed all ten clip, skin, map, facial track and loop-seam checks. No missing required clip or asset blocker.
- `pnpm typecheck`, `pnpm build` (18 static outputs), `pnpm test:unit` (10/10): passed. `pnpm lint`: 0 errors; one warning from the separate `.superpowers/sdd/2026-12-29-mascot-multiview/playwright.config.ts:5` scratch config. Impeccable detector returned no findings.
- `pnpm test:e2e --workers=1`: 15/17 in the final full run; the pointer's return to Idle and the small-touch Work anchor exceeded 5s. `pnpm exec playwright test --last-failed --workers=1 --trace retain-on-failure`: both passed unchanged. All 17 have passed on the build, but this was not a clean single run. Coverage includes homepage and Inverge axe WCAG 2.1 A/AA scans, keyboard dialog/return focus, clipboard, pre-hydration and no-JS menu, case-study return and canvas count, failure and context loss, reversed positions, preference switching, rotation and 320–1440px overflow checks. Automated scans are not full accessibility certification.
- Review found a landscape phone model request, repeat landing on refresh, stale mobile menu after Back and neutral-only loading poster. Reproduced the first three in tests and corrected all four. A separate Chromium check found `(max-width: 767.99px)` and `(min-width: 768px)` both matched at 768px. Replaced the former with `(width < 768px)`; the new 768px regression test verified WebGL and x=384 in the two-column gap.
- Headless Chromium, localhost production: 1440×900 one canvas, one 2,591,604-byte GLB request (507ms in one sample), no captured console/page/HTTP errors during the sampled route, final counters 60/46/15. At 820×1024 observed Inspect, Point and Wave with one model. At 390×844 touch, zero GLB requests and zero canvases. With 4× CPU throttling, 90 requestAnimationFrame intervals during scripted 16px reverse scrolling from the end: median 16.7ms, p95 33.4ms, one over 50ms. Switching to reduced motion yielded a visible still and zero browser animations. This is a short browser sample, not a GPU benchmark or a physical-device measurement. Safari, Firefox, physical devices and field performance remain unverified.

### Headless captures

[Hero, 1440](qa/motion-hero-1440.jpg) · [Selected work, 1440](qa/motion-work-1440.jpg) · [Selected work, 390](qa/motion-work-390.jpg) · [Impact and contact, 1440](qa/motion-contact-1440.jpg). The earlier `motion-thinking-768.jpg` shows the pre-fix fallback at the tablet boundary, not the corrected WebGL selection.

</details>
