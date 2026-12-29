import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function audit(page: Page): Promise<void> {
  const {violations} = await new AxeBuilder({page}).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
}

test("#given the gallery #when inspecting a diagram #then download editable data and return focus", async ({page}) => {
  await page.goto("/");
  const trigger = page.getByRole("button", {name: "View diagram: Loan Eligibility System"});
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", {name: "Loan Eligibility System"});
  await expect(dialog).toBeVisible();
  await dialog.locator("img").evaluate(img => (img as HTMLImageElement).decode());
  const [download] = await Promise.all([page.waitForEvent("download"), dialog.getByText("Download Excalidraw source").click()]);
  const scene = JSON.parse(await readFile(await download.path(), "utf8"));
  expect(scene.elements).toContainEqual(expect.objectContaining({type:"text", text:"XGBoost"}));
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("#given a case study #when navigating to contact #then copy the displayed address", async ({page,context}) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await page.goto("/work/inverge");
  await audit(page);
  await page.getByRole("navigation", {name: "Primary"}).getByText("Contact").click();
  await expect(page.locator("#contact")).toBeInViewport();
  const mail = page.locator('a[href^="mailto:"]');
  const email = await mail.innerText();
  await expect(mail).toHaveAttribute("href", `mailto:${email}`);
  await page.getByRole("button", {name: "Copy email"}).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(email);
});

test("#given pending scripts #when opening the mobile menu #then Stack is reachable on the first tap", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  let release!: () => void;
  const scripts = new Promise<void>(resolve => {release = resolve;});
  await page.route("**/*.js*", async route => {
    await scripts;
    await route.continue();
  });
  try {
    await page.goto("/", {waitUntil:"commit"});
    await page.getByRole("link",{name:"Open menu"}).click();
    const nav = page.getByRole("navigation",{name:"Mobile"});
    await expect(nav).toBeVisible();
    if (process.env.CAPTURE_QA) await page.screenshot({path:"docs/qa/menu-open-390.jpg",quality:88});
    await nav.getByRole("link", {name:"Stack"}).click();
    await expect(page).toHaveURL(/\/#stack$/);
    await expect(page.locator("#stack h3")).toBeInViewport();
    await expect(nav).toBeHidden();
    expect(await page.locator("#stack h3").evaluate(el => {
      const rect = el.getBoundingClientRect();
      return document.elementFromPoint(rect.left + 12, rect.top + 12) === el;
    })).toBe(true);
    if (process.env.CAPTURE_QA) await page.screenshot({path:"docs/qa/menu-after-390.jpg",quality:88});
  } finally {
    release();
    await page.waitForLoadState("load");
  }
});

test("#given no JavaScript #when using section links #then the mobile menu can be reopened and dismissed", async ({browser, baseURL}) => {
  const page = await browser.newPage({baseURL, javaScriptEnabled:false, hasTouch:true, reducedMotion:"reduce", viewport:{width:360,height:800}});
  try {
    await page.goto("/");
    const menu = page.getByRole("navigation", {name:"Mobile"});
    const trigger = page.getByRole("link", {name:"Open menu"});
    await expect(menu).toBeHidden();
    await trigger.tap();
    await menu.getByRole("link",{name:"Work"}).tap();
    await expect(menu).toBeHidden();
    await trigger.tap();
    await page.getByRole("link",{name:"Close menu"}).tap();
    await expect(menu).toBeHidden();
  } finally {await page.close();}
});

test("#given small touch screens #when changing motion preferences #then only one decorative mascot remains", async ({browser}) => {
  const page = await browser.newPage({ viewport: {width:390,height:844}, hasTouch:true, reducedMotion:"no-preference", baseURL: test.info().project.use.baseURL });
  try {
    await page.goto("/");
    const menu = page.getByRole("button", {name:"Open menu"});
    await menu.tap();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await menu.tap();
    await page.getByRole("navigation", {name:"Mobile"}).getByText("Work").tap();
    await expect(page.locator("#work h2").first()).toBeInViewport();
    await expect(page.locator("main > [aria-hidden=true] img")).toBeVisible();
    await page.emulateMedia({reducedMotion:"reduce"});
    await expect(page.locator(".mascot-static-hero")).toBeVisible();
    await expect(page.locator("main > [aria-hidden=true] img")).toBeHidden();
  } finally { await page.close(); }
});

test("#given no WebGL #when scrolling stops #then the fallback stops moving", async ({page}) => {
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.addInitScript(() => Object.defineProperty(window, "WebGL2RenderingContext", {value:undefined}));
  await page.goto("/");
  await expect(page.locator("main > [aria-hidden=true] img")).toBeVisible();
  // A single wheel event can start and stop the animation between Playwright polls.
  const fallback = page.locator("main > [aria-hidden=true]");
  const started = await fallback.evaluateHandle((element) => {
    const observed = { bobbing: false };
    element.addEventListener("animationstart", (event) => {
      if (event instanceof AnimationEvent && event.animationName === "mascot-bob") {
        observed.bobbing = true;
      }
    });
    return observed;
  });
  await page.mouse.wheel(0,900);
  await expect.poll(() => started.evaluate(state => state.bobbing)).toBe(true);
  await expect.poll(() => fallback.evaluate(element => element.getAnimations({subtree: true}).length)).toBe(0);
  await started.dispose();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("#given responsive layouts #when viewing work #then all previews load without overflow", async ({page}) => {
  const errors:string[]=[];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => { if(response.status() >= 400) errors.push(response.url()); });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator("main button img").evaluateAll(images => Promise.all(images.map(image => {
    const img = image as HTMLImageElement;
    img.loading = "eager";
    return img.decode();
  })));
  await audit(page);
  for(const [width,height] of [[1440,900],[1280,800],[1024,800],[820,1024],[768,1024],[390,844],[360,800],[320,800]]) {
    await page.setViewportSize({width,height});
    await page.locator("#work h2").first().evaluate(el => el.scrollIntoView({block:"start"}));
    await page.evaluate(()=>window.scrollBy(0,-85));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth), String(width)).toBeLessThanOrEqual(width);
    if(process.env.CAPTURE_QA) {
      await page.screenshot({path:`docs/qa/work-${width}.jpg`,quality:88});
      if (width === 1440 || width === 390) {
        for (const id of ["thinking", "stack", "contact"]) {
          await page.locator(`#${id}`).evaluate(el => el.scrollIntoView({block:"start"}));
          await page.screenshot({path:`docs/qa/${id}-${width}.jpg`,quality:88});
        }
      }
    }
  }
  expect(errors).toEqual([]);
});
