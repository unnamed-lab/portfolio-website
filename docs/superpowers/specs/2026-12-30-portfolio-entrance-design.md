# Portfolio entrance design

## Intent

Give the portfolio a brief, memorable sci-fi entrance: a full-screen animation on an initial visit followed by a machine-code-to-readable reveal of the hero text. Recruiters must never wait for the decorative 3D world to load before reading or using the page.

## Goals and boundaries

- Show a full-viewport paper-and-forest loader only while the initial homepage is becoming interactive. No fixed minimum duration, fake percentage, or waiting for the GLB.
- Trace abstract code-like lines into the existing Canopy Trail motif; transition to the actual hero without introducing a different visual system.
- Resolve only the hero's visible heading and short introduction from transient glyphs into their real wording. Preserve the real text in server-rendered HTML for selection, screen readers and no-JS users; preserve emphasis and wrapping.
- Never gate case studies, deep links, back/forward navigation or repeat navigation. Do not trap keyboard focus or hide the skip link.
- Respect reduced motion (no loader motion or scrambled copy), render the normal page if JavaScript is absent or fails, and end the overlay even if noncritical media fails.

## Approaches

1. **Chosen: a lightweight DOM/CSS overlay plus a visual-only glyph layer.** The overlay exits on hydration/readiness; code-like strokes use existing paper and forest tokens. The real text stays in the DOM, while the visual layer temporarily masks its appearance. This has no extra 3D/network dependency.
2. A second WebGL loading scene: more spectacle but slows first render and duplicates the renderer that the loader should precede.
3. Animate all DOM text in place: broad coverage but reflows the page, disrupts navigation and makes text inaccessible or unreadable for longer.

## Builder calls

- Scope the effect to the homepage hero; no loader for case studies.
- Use existing Geist Mono and Instrument Serif, the paper/forest palette, and the folded-path line language. Avoid dense terminal wallpaper and bright neon.
- Ensure the overlay is an enhancement: SSR content remains visible without JavaScript; on a fast load the loader may be nearly imperceptible rather than forcing a delay.
- The loader's exit and visual-only text reveal may overlap, but underlying accessible copy is never replaced with scrambled characters.

## Revision — "The Trail Wakes Up" (2026-12-30, supersedes the dark-screen direction above)

The owner replaced the dark full-screen concept with a warm-paper introduction that is a natural extension of the homepage (tokens unchanged: paper `#F5F1E8`, alternate paper `#ECE6DA`, ink `#191C19`, forest `#174B38`, deep forest `#102E24`, muted `#65665C`, rule `#D8D1C5`).

Storyboard: (A) a fine forest SVG line draws across warm paper along the trail curve; (B) the curve rises into an organic arch — ivory outer arch, deep-green inner arch, soft ground shadow — unfolding from the ground line; (C) the small mascot (pre-rendered stride frames, the same lightweight asset set the existing fallback uses) runs along the trail to the arch mouth and settles beside it, occasionally bobbing rather than running in place; (D) progress is real: the finale waits for hydration plus `document.fonts.ready` (bounded), never a fake percentage and never the GLB — the existing scene already swaps its poster for the real model in place, so the loader deliberately does not duplicate the renderer or model; (E) the mascot steps into the arch, the arch/overlay recedes, and the hero is revealed beneath with the binary text handoff.

Rules carried over and strengthened: homepage-only, first unanchored visit per tab; no-JS, reduced-motion, deep-link and repeat visits bypass entirely; a keyboard-accessible "Skip intro" button appears if still loading after ~1.2s and finishes immediately; an accessible visually-hidden status announces loading; a 4s inline escape hatch and component safety timeout guarantee the overlay can never strand; stages overlap and the timeline is time-scaled up when fonts are already loaded, so a fast cached visit resolves in roughly a second rather than forcing every stage at full length. The decode glyphs are now pure binary: unread characters cycle bits from their own character code in one left-to-right sweep (heading, then intro), replacing the earlier mixed-symbol scramble the owner found weird.

Approaches considered: (1) chosen — GSAP-t DOM/SVG overlay reusing pre-rendered mascot frames, one MAScotJourney renderer untouched; (2) a second loader canvas rendering the real GLB — rejected: duplicate renderer/model, blocks the first paint the loader exists to introduce; (3) CSS-only timeline — rejected: the hold-for-readiness and finale need event-driven control, which GSAP timelines express cleanly with kill-on-cleanup.
