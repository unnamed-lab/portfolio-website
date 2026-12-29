import { readdir, readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { chromium } from "@playwright/test";

// Run the Excalidraw exporter in an isolated browser, never in the Next.js bundle.
const dir = new URL("../public/diagrams/", import.meta.url);
const files = (await readdir(dir)).filter(name => name.endsWith(".excalidraw"));
if (!files.length) throw new Error("No Excalidraw scenes found");
const bundle = await build({
  entryPoints: ["@excalidraw/utils"], bundle: true, write: false,
  platform: "browser", format: "iife", globalName: "Excalidraw",
  define: { "process.env.NODE_ENV": '"production"' },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage({offline: true});
  await page.addScriptTag({content: bundle.outputFiles[0].text});
  for (const name of files) {
    const scene = JSON.parse(await readFile(new URL(name, dir), "utf8"));
    if (scene.type !== "excalidraw" || !scene.elements?.some(el => !el.isDeleted)) {
      throw new Error(`Missing or empty scene: ${name}`);
    }
    const svg = await page.evaluate(async data => {
      const output = await window.Excalidraw.exportScene({
        type: "svg", data, config: {padding: 16, exportBackground: false},
      });
      return new XMLSerializer().serializeToString(output);
    }, scene);
    const target = name.replace(/\.excalidraw$/, ".svg");
    await writeFile(new URL(target, dir), `${svg}\n`);
    console.log(`${name} → ${target} (${Buffer.byteLength(svg)} bytes)`);
  }
} finally {
  await browser.close();
}
