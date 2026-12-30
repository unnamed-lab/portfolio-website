# Portfolio design reference

The project screens and technical diagrams carry the story. Use the warm paper background, forest links and fine rules defined in `src/app/globals.css`. Instrument Serif sets display text; Geist Sans and Mono set reading text and metadata. Hugeicons supplies interface icons.

- Keep section content inside the shared 1360px shell. Preserve the 20px small-screen and 40px desktop gutters. Use native scrolling, visible keyboard focus and space for the sticky header at anchor destinations.
- Lead with public captures. Keep the full image visible and offer a full-size view. Technical previews come from [editable Excalidraw sources](docs/project-previews.md). Keep meaningful text alternatives alongside them.
- Project notes use native disclosures. The stack groups tools by use and distinguishes the owner's AI tools from AI features inside products.
- The mascot is decorative and cannot intercept input. Preserve the mobile fallback and a single static placement under reduced motion. The first headline is readable immediately.
- Keep email and copy actions together. The footer is a short row for attribution, social links and the return link.

## Motion

The homepage uses a single folded paper path with a forest inlay and soft contact shadow. Open the view by the portrait, first gallery gutter and research bridge. Keep the path in the outside margin for dense reading. The transparent Three.js strip is masked away from hero and gallery reading zones, sits below foreground prints and copy, and never takes input. The original concept drawing is pinned to the portrait's upper-right corner; both prints open in native dialogs and return focus to their triggers. Use `/mascot-preview/landscape` to inspect the curve independently. Phones use the WebP sequence on a short CSS shelf; reduced motion uses a still.

On a first, unanchored homepage visit per tab, "The Trail Wakes Up" plays on a warm paper overlay: a fine forest trail draws itself, an ivory-and-deep-forest arch unfolds at its end, and the small mascot runs the trail on pre-rendered stride frames before stepping into the arch and revealing the hero. The finale waits for real readiness (hydration plus fonts, bounded) — never the 3D model, never a fake percentage — and a keyboard-accessible Skip intro appears if it holds. The hero heading and introduction then resolve left-to-right from binary glyphs (bits of each unread character) in a visual-only layer; the real server-rendered text stays in place and accessible throughout. Direct anchors, return visits, reduced motion and no-JavaScript reading bypass the loader entirely. See [the loading experience record](docs/LOADING_EXPERIENCE.md).

Use `--motion-feedback` (160ms), `--motion-control` (220ms), `--motion-image` (380ms), `--motion-enter` (500ms) and `--motion-step` (60ms). `Reveal` coordinates the numbered rule, title and image frame once; essential content is visible in the HTML. Use `aria-current="location"` for the current chapter. See [the motion ledger](docs/MOTION_IMPLEMENTATION_PLAN.md) for the measured character path, motion preferences and layering.
