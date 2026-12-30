import { expect, test } from "@playwright/test";

test.describe("Portfolio entrance", () => {
  test.use({ reducedMotion: "no-preference" });

  test("#given delayed hydration #when the initial HTML paints #then a full-screen route drawing covers the page", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    let releaseScripts: () => void = () => {};
    const scriptsReady = new Promise<void>(resolve => { releaseScripts = resolve; });
    await page.route("**/_next/static/chunks/*.js", async route => {
      await scriptsReady;
      await route.continue();
    });
    try {
      await page.goto("/", { waitUntil: "commit" });
      await expect(page.locator("#portfolio-entrance")).toBeVisible();
      await expect(page.locator("#portfolio-entrance")).toContainText("SETTING THE SCENE");
      await expect(page.locator("#portfolio-entrance")).toContainText("00 / INTRO");
      await expect(page.locator("#portfolio-entrance")).toContainText("41 / CONTACT");
      await expect(page.locator("#portfolio-entrance")).toHaveCSS("position", "fixed");
      await expect(page.locator("#portfolio-entrance .entrance-trail")).toBeVisible();
      await expect(page.locator("#portfolio-entrance img")).toHaveCount(1);
      await expect(page.locator("#portfolio-entrance img")).toHaveAttribute("src", /mascot-stride-0/);
      await page.screenshot({ path: "docs/qa/entrance-loader-1440.png" });
    } finally {
      releaseScripts();
    }
  });

  test("#given delayed hydration on a phone viewport #when the loader paints #then the route fits the screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    let releaseScripts: () => void = () => {};
    const scriptsReady = new Promise<void>(resolve => { releaseScripts = resolve; });
    await page.route("**/_next/static/chunks/*.js", async route => {
      await scriptsReady;
      await route.continue();
    });
    try {
      await page.goto("/", { waitUntil: "commit" });
      await expect(page.locator("#portfolio-entrance")).toBeVisible();
      await expect(page.locator(".entrance-route text").first()).toHaveCSS("font-size", "28px");
      await page.screenshot({ path: "docs/qa/entrance-loader-390.png" });
    } finally {
      releaseScripts();
    }
  });

  test("#given a first homepage visit #when hydration finishes #then the trail overlay clears without delaying the hero", async ({ page }) => {
    await page.addInitScript(() => {
      const phases: string[] = [];
      const samples: string[] = [];
      Object.assign(window, { __entrancePhases: phases, __decodeSamples: samples });
      document.addEventListener("DOMContentLoaded", () => {
        const root = document.documentElement;
        phases.push(root.dataset.entranceState ?? "none");
        new MutationObserver(() => phases.push(root.dataset.entranceState ?? "none"))
          .observe(root, { attributes: true, attributeFilter: ["data-entrance-state"] });
        const ghost = document.querySelector('.decode-ghost[data-target="thoughtful"]');
        if (ghost) new MutationObserver(() => { if (ghost.textContent) samples.push(ghost.textContent); })
          .observe(ghost, { childList: true, characterData: true, subtree: true });
      });
    });
    await page.goto("/");
    await expect(page.locator("#portfolio-entrance")).toHaveCount(1);
    await expect(page.locator("html")).toHaveAttribute("data-entrance-state", "complete", { timeout: 15000 });
    await expect(page.locator("#portfolio-entrance")).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("I build thoughtful software for ambitious ideas.");
    expect(await page.locator("#home h1").evaluate(node => node.textContent?.replace(/\s+/g, " ").trim())).toBe("I build thoughtful software for ambitious ideas.");
    expect(await page.evaluate(() => (window as unknown as { __entrancePhases: string[] }).__entrancePhases)).toContain("revealing");
    const samples = await page.evaluate(() => (window as unknown as { __decodeSamples: string[] }).__decodeSamples);
    expect(samples.length).toBeGreaterThan(0);
    expect(samples.every(sample => /^[a-z01.]+$/.test(sample))).toBe(true);
    expect(samples.some(sample => /[01]/.test(sample))).toBe(true);
  });

  test("#given the text handoff #when glyphs are resolving #then the source heading stays visible to assistive technology", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => { document.documentElement.dataset.entranceState = "revealing"; });
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("I build thoughtful software for ambitious ideas.");
    await expect(page.locator("#home .decode-real").first()).not.toHaveCSS("visibility", "hidden");
  });

  test("#given reduced motion #when opening the homepage #then the entrance does not hide readable copy", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("#portfolio-entrance")).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("thoughtful software");
  });

  test("#given scripts unavailable #when opening the homepage #then copy and links remain available", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    try {
      await page.goto("/");
      await expect(page.locator("#portfolio-entrance")).toBeHidden();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByRole("link", { name: "Explore selected work" })).toBeVisible();
    } finally {
      await context.close();
    }
  });

  test("#given a deep link #when opening work directly #then no entrance or scroll reset interrupts reading", async ({ page }) => {
    await page.goto("/#work");
    await expect(page.locator("#portfolio-entrance")).toBeHidden();
    await expect(page.locator("#work")).toBeInViewport();
  });

  test("#given slow critical fonts #when the intro is still holding #then a skip button finishes it immediately", async ({ page }) => {
    await page.route("**/*.woff2", async route => {
      await new Promise(resolve => setTimeout(resolve, 8000));
      await route.continue();
    });
    await page.route("**/mascot.glb", route => route.abort());
    await page.goto("/", { waitUntil: "commit" });
    await expect(page.locator("#portfolio-entrance")).toBeVisible();
    const skip = page.getByRole("button", { name: "Skip intro" });
    await expect(skip).toBeVisible({ timeout: 10000 });
    await expect(page.locator("html")).toHaveAttribute("data-entrance-state", "loading");
    await skip.click({ timeout: 5000 });
    await expect(page.locator("html")).toHaveAttribute("data-entrance-state", "complete");
    await expect(page.locator("#portfolio-entrance")).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("#given a case study visit #when returning home #then the loader does not replay", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-entrance-state", "complete", { timeout: 15000 });
    await page.goto("/work/strategy-labs");
    await page.goBack();
    await expect(page.locator("#portfolio-entrance")).toBeHidden();
    await expect(page.locator("html")).not.toHaveAttribute("data-entrance-state", "loading");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("#given a failed decorative model #when the homepage hydrates #then the entrance still clears", async ({ page }) => {
    await page.route("**/mascot.glb", route => route.abort());
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-entrance-state", "complete", { timeout: 15000 });
    await expect(page.getByRole("link", { name: "Get in touch" })).toBeVisible();
  });
});
