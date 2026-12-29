import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { caseStudies, featuredProjects, getCaseStudy, secondaryProjects, archiveProjects } from "./projects";

test("#given the public selection #when browsing current work #then both startups lead", () => {
  assert.deepEqual(featuredProjects.slice(0, 2).map(p => p.title), ["Strategy Labs", "Inverge"]);
});

test("#given Herald #when reading its case study #then it is a personal project", () => {
  assert.equal(getCaseStudy("herald-protocol")?.status, "Passion project");
});

test("#given the inventory #when building public routes #then exclude private and unavailable work", () => {
  for (const p of [...caseStudies, ...archiveProjects]) {
    assert.ok(p.visibility === "public" && p.links.length > 0, p.slug);
  }
});

test("#given technical studies #when editing a scene #then the preview matches its labels", () => {
  for (const {visual} of secondaryProjects) {
    const base = `public/diagrams/${visual}`;
    assert.ok(existsSync(`${base}.excalidraw`), base);
    const scene = JSON.parse(readFileSync(`${base}.excalidraw`, "utf8"));
    const svg = readFileSync(`${base}.svg`, "utf8");
    assert.equal(scene.type, "excalidraw");
    for (const element of scene.elements) {
      if (element.type === "text" && !element.isDeleted) {
        assert.ok(svg.includes(element.text.split("\n")[0]), element.text);
      }
    }
  }
});
