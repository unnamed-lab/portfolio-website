import assert from "node:assert/strict";
import { test } from "node:test";
import { caseStudies, getCaseStudy } from "@/content/projects";
import {
  shareDescription,
  shareImageAlt,
  shareSiteName,
  shareTitleForProject,
} from "./seo";

test("#given a case study #when preparing share metadata #then the title names the case study", () => {
  for (const project of caseStudies) {
    assert.equal(shareTitleForProject(project), `${project.title} case study`, project.slug);
  }
});

test("#given a case study #when preparing share metadata #then the description fits social cards", () => {
  for (const project of caseStudies) {
    const description = shareDescription(project.summary);
    assert.ok(description.length > 0 && description.length <= 160, project.slug);
  }
});

test("#given a long summary #when preparing share metadata #then truncation ends at a word boundary", () => {
  const description = shareDescription("alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigma tau upsilon phi chi psi omega repeated words make this summary longer than the share limit");
  assert.ok(description.length <= 160);
  assert.match(description, /[a-z]…$/);
});

test("#given the portfolio identity #when preparing share metadata #then the site name is stable", () => {
  assert.equal(shareSiteName(), "Anuoluwa S. Adebayo (Unnamed)");
});

test("#given the Stablecoin Standard #when preparing its share image #then the alt text is project-specific", () => {
  const project = getCaseStudy("solana-stablecoin-standard");
  assert.ok(project);
  assert.match(shareImageAlt(project), /^Solana Stablecoin Standard case study preview:/);
});

test("#given a diagram project #when locating its OG source #then it uses the generated SVG diagram", async () => {
  const { projectVisualPath } = await import("./og-assets");
  const project = getCaseStudy("solana-stablecoin-standard");
  assert.ok(project);
  assert.equal(projectVisualPath(project), "public/diagrams/stablecoin.svg");
});

test("#given a screenshot project #when locating its OG source #then it uses the product capture", async () => {
  const { projectVisualPath } = await import("./og-assets");
  const project = getCaseStudy("strategy-labs");
  assert.ok(project);
  assert.equal(projectVisualPath(project), "public/work/strategy.webp");
});
