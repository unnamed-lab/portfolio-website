# Portfolio Entrance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a full-screen Canopy Trail loader that leaves as soon as the homepage is ready, followed by a visual-only code-to-readable hero text reveal.

**Architecture:** Render the real server-side hero and controls unchanged. A tiny early inline bootstrap opts JavaScript-enabled browsers into the server-rendered overlay; without JS, CSS leaves it hidden. A client entrance controller removes it at hydration and owns a one-time visual-only hero glyph presentation; CSS draws the folded path. Readiness is hydration, not a GLB or image fetch, and a bounded escape hatch handles failure.

**Tech Stack:** Next.js 16.5.3 App Router, React 19, Tailwind 4, existing CSS and GSAP motion infrastructure; no new dependencies.

**Spec:** [portfolio entrance design](../specs/2026-12-30-portfolio-entrance-design.md)

## Global Constraints

- Homepage only; no artificial minimum delay or wait for the 3D model.
- Preserve server-rendered text, links, heading semantics, focus and selected work interaction.
- No-JS and reduced-motion visitors get immediately readable content.
- Leave extensive pre-existing uncommitted Canopy Trail work intact; do not stage or commit unrelated files.

## Review Focus

1. Fast cached load: no fixed wait or flash that stalls navigation — test homepage hydration and exit.
2. JavaScript absent or reduced motion: headline and CTA remain readable and no overlay remains — browser tests.
3. Deep link or history return: do not scroll to top or replay the overlay — browser tests.
4. Delayed/failed GLB or portrait media: overlay still exits and page stays interactive — browser test.
5. Interrupted animation/unmount: no timer/RAF keeps changing detached DOM — component cleanup and browser navigation test.

---

### Task 1: Entrance controller and visual state

**Files:** Create `src/components/motion/portfolio-entrance.tsx`; modify `src/app/layout.tsx`, `src/app/page.tsx`, `src/components/sections/hero-section.tsx`, `src/app/globals.css`; test `tests/entrance.spec.ts`.

**Interfaces:** `PortfolioEntrance` is a homepage-only client component; hero heading and intro remain authoritative SSR strings. It orchestrates overlay exit and visual-only glyph reveal; CSS owns the path drawing and avoids layout shifts.

- [ ] Write failing browser tests for initial overlay/handoff, semantic text throughout, reduced-motion and no-JS, media failure, and deep-link/back behavior.
- [ ] Run the focused tests and confirm the missing behavior fails.
- [ ] Implement the controller and matching CSS; use a bounded visual glyph sequence, skip it when reduced motion is active, and guarantee cleanup.
- [ ] Run the focused tests and confirm they pass.

### Task 2: Production and design verification

**Files:** Update `DESIGN.md`, `docs/MOTION_IMPLEMENTATION_PLAN.md` if the new entrance changes the motion contract; test `tests/motion.spec.ts`, `tests/entrance.spec.ts`.

**Interfaces:** No additional runtime interface; document actual checked states and remaining gaps.

- [ ] Run unit tests, lint, typecheck and production build.
- [ ] Run the full browser suite against the production build and fix in-scope failures.
- [ ] Inspect desktop and mobile in the live browser, including reduced motion, console and network; review 320px overflow and keyboard paths.
- [ ] Record evidence and unresolved limitations without claiming unrun checks passed.

---

## Revision task — "The Trail Wakes Up" rework

**Goal:** Replace the dark forest overlay with the warm-paper Trail Wakes Up sequence (line → arch → mascot run/settle → reveal), driven by real readiness (hydration + fonts), with skip control and accessible status. Keep the binary text handoff and all bypass rules.

**Files:** Rewrite `src/components/motion/portfolio-entrance.tsx` (GSAP timeline, MotionPath mascot on pre-rendered stride frames, readiness hold, skip/status state) and the entrance CSS in `src/app/globals.css`; extend `tests/entrance.spec.ts` (binary-only samples already added; slow-fonts hold + skip; case-study return without replay); document in `DESIGN.md`, `docs/MOTION_IMPLEMENTATION_PLAN.md` and new `docs/LOADING_EXPERIENCE.md`.

- [ ] Add failing skip/slow-asset and return-navigation tests; watch them fail.
- [ ] Implement the timeline with explicit loading → revealing → complete states, kill-on-cleanup, and bounded fonts readiness.
- [ ] Run entrance spec, the previously flaky case-study round-trip test, then the full suite on the production build.
- [ ] Browser-verify desktop/mobile loader and reveal, reduced motion, console/network, 320px overflow; record actual results in `docs/LOADING_EXPERIENCE.md`.
