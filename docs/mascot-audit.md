# Phase A — Mascot & stack audit (2026-12-29)

## Reference asset
- `public/profile.png` (1200×1200) is the supplied mascot verbatim: dark-brown skin,
  very short black hair with a straight low hairline, large brown eyes, small open
  smile, blue short-sleeved open shirt with white collar and rolled white cuffs over
  a white tee, dark-navy baggy trousers, black sneakers with pale soles.
  Chibi proportions: head ≈ 40% of total height.
- `public/headshot.png` is a photograph of the owner — not used for the mascot.

## Sampled colours (PIL, 2026-12-29)
| Part | Value |
|---|---|
| Skin (cheek/arm) | `#8C5B3F` / `#87573E` |
| Hair | `#0E0E0F` |
| Shirt | `#52A9C3` |
| Collar/cuffs | `#DDEDF0` |
| Inner tee | `#FFFFFF` |
| Trousers | `#302F56` |
| Shoes | `#0D0F0F`, sole pale grey-white |
| Iris / brow | `#613320` / `#6F4638` |

## Existing stack
Next.js 14.2.3, React 18, Tailwind 3, framer-motion 11 (devDep), Vercel
Analytics/Speed Insights. No three.js, R3F, or GSAP installed yet. Sections:
hero (no id), `#about`, `#work`, `#skill`, `#project`, `#review` (see
`src/components/views/`). Page is a single-page portfolio (`src/app/page.tsx`).

## Tooling available
- Blender 5.3 at `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe` ✔
- Node v22.14, pnpm 12.11 ✔
- No image-to-3D service credentials — procedural Blender pipeline chosen
  (see `docs/superpowers/specs/2026-12-29-mascot-3d-design.md`).

## Known limitations (stated honestly)
- The character is modelled procedurally (shaped primitives + smooth shading),
  not hand-sculpted. It will read as a clean stylised 3D chibi at its intended
  56–76px size; it is not a film-production sculpt.
- Hands are mitten-style with a thumb; fingers are implied by pose at display size.
- Root motion is in-place; horizontal travel is owned by the web scroll controller.
