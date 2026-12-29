# Project previews

The six JSON scenes in `public/diagrams/` are the editable originals. Each matching SVG is a generated preview. Visitors get the preview without downloading the editor. Use **View diagram** to enlarge it, then **Download Excalidraw source** to get the scene.

1. Open a `.excalidraw` file from `public/diagrams` in [Excalidraw](https://excalidraw.com). Nodes and labels are grouped; double-click a label to edit it.
2. Save the scene back over the same file. Keep the filename, and update the equivalent text alternative in `src/content/projects.ts` or `src/components/sections/thinking-section.tsx` when a flow changes.
3. On first use run `pnpm install --frozen-lockfile` and `pnpm exec playwright install chromium`. Run `pnpm diagrams` after each edit. This uses the official Excalidraw exporter offline in Chromium.
4. Check the card and enlarged view locally. Commit the JSON and SVG together. Hosting only needs the generated files.

`public/work/strategy.webp` comes from [the Strategy Labs workspace](https://github.com/unnamed-lab/solana-strategy-labs/blob/main/docs/submission/graphics-source/assets/screens/lab.png). The other WebPs capture the public sites listed in `src/content/projects.ts` (Inverge, Herald and Chatter). Replace them with clean public captures at 1440×960 or larger. Do not capture account, wallet or customer data.
