# Loading experience — "The Trail Wakes Up"

Implementation and measured results for the portfolio entrance loader (2026-12-30). Design record: [spec](superpowers/specs/2026-12-30-portfolio-entrance-design.md); motion ledger: [MOTION_IMPLEMENTATION_PLAN.md](MOTION_IMPLEMENTATION_PLAN.md) §J–K.

## What the visitor sees

On a first, unanchored homepage visit in a tab (warm paper `#F5F1E8`, existing tokens only):

1. **The line draws itself** — a fine forest SVG trail draws left-to-right along the Canopy Trail curve (~0.85s nominal, timeline runs at 1.4×).
2. **The arch unfolds** — at the trail's end an ivory outer arch with a deep-forest inner arch rises from the ground line (scaleY from the ground, ~0.65s, overlapping the draw), with a soft ground shadow and the intro/work/contact station markers fading in.
3. **The mascot runs the trail** — the small pre-rendered mascot (the same stride-frame WebPs the no-WebGL fallback uses, cycled at 90ms while running) travels the SVG path on a GSAP MotionPath, feet aligned to the line, and settles at the arch mouth.
4. **Hold, only if needed** — if fonts are not ready, the timeline pauses at the settle point. No fake percentage, no spinner. A keyboard-accessible **Skip intro** button appears after 1.2s and finishes immediately.
5. **Reveal** — the mascot steps into the arch and fades, the arch expands slightly, the paper overlay fades, and the hero heading/introduction resolve left-to-right from binary glyphs (each unread character cycles bits from its own character code, 700ms) over the real server-rendered text, which never leaves the DOM.

Before JavaScript runs, the server-rendered static scene (trail, mascot at the trailhead, labels) is already painted; hydration replaces it with the animated sequence.

## Readiness and safety rules

- **Ready = hydration + `document.fonts.ready`**, raced against 6s. The GLB, portrait and lazy images are never gates.
- **States** are explicit on `<html data-entrance-state>`: `loading` → `revealing` → `complete`. The component also tracks its own phase for the skip button and status.
- **Skip**: visible after 1.2s while loading; pointer and keyboard operable; finishing is immediate and idempotent.
- **Escape hatch**: an early inline script completes the entrance after 4s *only if React never hydrated* (`data-entrance-hydrated`); the component has its own 6s safety finish. The overlay can never strand.
- **Bypasses**: direct anchors (`/#work`), repeat visits in the tab (`sessionStorage`), internal navigation and case-study returns, `prefers-reduced-motion` (no overlay, readable immediately), no JavaScript (overlay stays `display:none` by default), and failed GLB/WebGL (poster fallback in the existing scene).
- **Accessibility**: the visual composition is `aria-hidden`; a visually-hidden `role="status"` announces "Loading portfolio" while loading; the skip button is a real button with a visible focus ring; the heading's accessible name is unchanged during the binary decode (real text is transparent, never `visibility:hidden`, and the ghost layer is `aria-hidden` and `user-select:none`).
- **One renderer**: the loader has no canvas. `MascotJourney`'s canvas mount is deferred to `requestIdleCallback` (1.5s timeout, 400ms fallback) so Three.js chunk parsing never competes with hydration or the timeline; the existing scene still swaps its poster for the real model in place.
- **Cleanup**: GSAP timeline, stride interval, timers, RAF and listeners are all killed/removed on unmount; the `revealing` remount path (StrictMode, return navigation) restarts only the decode.

## Why it can feel slow (and what was done about it)

Measured on this machine, hydration itself took ~3s in the headless test browser (trace: fonts pending at 433ms, effect start ~3.2s). Until hydration, the static scene cannot animate, so the perceived wait is *hydration delay + timeline*, not the timeline alone. Mitigations shipped:

- Timeline time-scaled to 1.4× with overlapping stages; decode overlaps the overlay fade.
- Inline escape no longer cuts the intro mid-flight once React has hydrated.
- WebGL canvas mount deferred to idle (see Lighthouse TBT below).

On a warm cache the full sequence resolves in roughly 2s from navigation. A slow device still gets the skip button at 1.2s after hydration and a guaranteed finish.

## Responsive behaviour

Desktop and tablet use the full composition; phones use the same scene with larger SVG marker type (28px user units under 640px) and a smaller mascot. No horizontal overflow was introduced (covered by the existing responsive layout test at 320–1440px and the phone-viewport loader test). Reduced-motion and coarse-pointer phone visitors never download the GLB, as before.

## Verification (production build, this machine)

- `pnpm test:unit` — **32/32** (includes the `landscapeSafeTop` continuity test from §K).
- `pnpm lint`, `pnpm typecheck`, `pnpm build` — clean.
- `pnpm exec playwright test --workers=1` — **40/40**:
  - `tests/entrance.spec.ts` (10): delayed-hydration full-screen cover (1440 + 390 captures), normal handoff with binary-only ghost samples and reading-order sweep, accessible-name preservation mid-decode, reduced motion, no-JavaScript, deep link, slow fonts + skip, case-study return without replay, failed GLB.
  - `tests/motion.spec.ts` (14): includes the hero→work reserve-continuity trip (forward/reverse agreement) and the case-study round trip.
  - `tests/mascot.spec.ts`, `tests/portfolio.spec.ts`, `tests/seo.spec.ts` (16): cursor reaction with the idle-deferred canvas, no-WebGL/no-JS fallbacks, responsive overflow, share metadata.
- Screenshots: [pre-hydration scene 1440](qa/entrance-loader-1440.png) · [390](qa/entrance-loader-390.png) · [hero→work transition](qa/hero-work-transition-150.png). Mid-animation frames were not captured: Playwright's screenshot waits for fonts, by which point the intro has finished; the settled composition is covered by element assertions instead.
- Impeccable detector on changed files: no findings. 21st design check on the loader markup: no findings.

### Lighthouse (local production server, this machine)

| Run | Performance | Accessibility | Best Practices | SEO | LCP | CLS | FCP | TBT | TTI |
|---|---|---|---|---|---|---|---|---|---|
| Desktop, before idle-defer | 64 | 100 | 100 | 92 | 0.7s | 0 | 0.5s | 5,350ms | — |
| Desktop, after idle-defer | **67** | **100** | **100** | **100** | **0.7s** | **0** | **0.3s** | **630ms** | **2.4s** |
| Mobile (default preset) | 68 | 100 | 100 | 100 | 1.2s | 0 | 1.2s | 11,340ms | 13.0s |

Notes: the first desktop run's SEO 92 was a localhost-vs-production-host sitemap mismatch in the audit, not a robots.txt defect (the mobile run and the second desktop run score 100). Remaining performance cost is main-thread JavaScript execution (React + GSAP + the 3D stack on desktop; hydration alone on throttled mobile), which is architectural to this portfolio and unchanged by the loader. Localhost numbers overstate network cost and understate device variance; treat them as deltas, not field scores.

## Known limitations

- Physical devices, Safari/Firefox, screen readers and GPU frame-time checks remain outstanding (same gaps as the motion ledger).
- The loader mascot is the pre-rendered stride set, not the live GLB; the existing scene swaps poster→model in place, so there is no visible jump on reveal, but the loader itself never renders the real model (by design: one renderer, no duplicate model load).
- If hydration takes longer than ~4s, the static scene holds until React starts; the skip button can only appear after hydration.
- StrictMode double-mount was verified by code-path review (kill-on-cleanup, `revealing` remount branch) and production tests, not by a dedicated dev-server run.
