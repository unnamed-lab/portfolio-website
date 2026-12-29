# 3D Mascot — Design (2026-12-29)

## Intent
Transform the existing 2D mascot (`public/profile.png`, identical to the supplied
reference) into a genuine rigged, animated 3D character that travels through the
portfolio as the visitor scrolls. Editorial portfolio first; mascot second and small
(56–76px desktop, 40–52px mobile visible height).

## Approaches considered
1. **Procedural Blender build (chosen).** A reproducible Python script
   (`tools/blender/build_mascot.py`) sculpts the chibi character from shaped
   primitives, skins it to an armature, authors nine named animation clips, and
   exports a lightweight GLB. Trade-off: it is a clean stylised interpretation, not a
   hand-sculpted film asset; likeness is validated against turnaround renders and
   iterated. Fully editable `.blend` is kept.
2. **External image-to-3D service.** Rejected: no API credentials available, output is
   a black box, typically unrigged or with no named clips, and not reproducible from
   the repo.
3. **2D sprite animation only.** Rejected as the sole approach (fails "genuine rigged
   3D model" requirement); retained as the mobile/reduced-motion/no-WebGL fallback,
   which the spec explicitly wants.

## Decisions made by the builder (from the task spec)
- Stack: keep Next.js 14 / React 18 baseline for this task (the Next 16 upgrade in
  `FRONTEND_AGENT_HANDOFF.md` is a separate redesign task); pair React Three Fiber v8
  with React 18. GSAP + ScrollTrigger for scroll choreography.
- One travelling transparent R3F canvas, `pointer-events: none`, lazy-loaded; the
  page renders fully without it.
- Scroll progress over the whole document drives waypoint position (smoothed with
  `gsap.quickTo`); segment determines the clip (Run/Walk travel, Inspect pauses,
  Jump/Land at dividers, Wave at contact). Facing flips with travel direction.
- Mobile (≤767px), `prefers-reduced-motion`, no-WebGL, and save-data: static 2D
  mascot image follows the same simplified path with no continuous WebGL.
- Character proportions/colours from sampled pixels of `profile.png`; back/side are
  conservative continuations (plain shirt back, hair cap, trouser backs, shoe soles).

## Non-goals
No full-site redesign, no Next upgrade, no invented personal data, no accessories
absent from the reference.
