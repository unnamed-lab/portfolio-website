import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ reducedMotion: "no-preference", viewport: { width: 1440, height: 900 } });

test('#given the foreground fold #when reversing past the gallery #then corners reopen and the preview stays interactive',async({page})=>{
  await page.goto('/');
  await expect(page.locator('.mascot-journey')).toHaveAttribute('data-renderer','model',{timeout:20000});
  const canvasBox=await page.locator('canvas').boundingBox();
  expect(canvasBox).toMatchObject({x:0,y:0,width:1440,height:900});
  const scrim=await page.locator('#home h1').evaluate(el=>{
    const style=getComputedStyle(el,'::before');
    return [style.content,style.backgroundImage,style.backdropFilter];
  });
   expect(scrim[0]).toBe('none');
   expect(scrim[2]).toBe('none');
   await expect(page.locator('[data-film]')).not.toHaveCSS('mask-image','none');
  const portrait=page.locator('#home .portrait-card');
  const frames=page.locator('#work [data-frame]');
  const work=await page.locator('#work article').first().evaluate(el=>Math.round(el.getBoundingClientRect().top+scrollY-460));
  await expect(portrait).not.toHaveCSS('mask-image','none');
  for(const offset of [-90,12,120,12]){
    await scroll(page,work+offset);
    await expect(portrait).toHaveCSS('mask-image','none');
    for(const frame of [frames.first(),frames.nth(1)]){
      if(offset===12) await expect(frame).not.toHaveCSS('mask-image','none');
      else await expect(frame).toHaveCSS('mask-image','none');
    }
  }
  await frames.nth(1).click({position:{x:6,y:8}});
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await scroll(page,0);
  await expect(portrait).not.toHaveCSS('mask-image','none');
});

test('#given the original childhood concept #when visiting the hero #then the portrait carries a legible pinned reference',async({page})=>{
  await page.goto('/');
  const patch=page.getByRole('figure',{name:'Original mascot concept art'});
  await expect(patch).toBeVisible();
  await expect(patch.locator('img')).toHaveAttribute('src',/mascot-concept\.webp/);
  await expect(patch.getByText('From the sketchbook')).toBeVisible();
  const portraitBox=await page.locator('#home .portrait-card').boundingBox();
  const patchBox=await patch.boundingBox();
  expect(patchBox!.y).toBeLessThan(portraitBox!.y);
  await expect(page.locator('canvas')).toHaveAttribute('data-heading','0',{timeout:20000});
});

test('#given the portrait and sketch #when opened with pointer or keyboard #then both can be inspected and dismissed',async({page})=>{
  await page.goto('/');
  await page.getByRole('button',{name:'View portrait full size'}).click();
  await expect(page.getByRole('dialog',{name:'Portrait of Anuoluwa'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog',{name:'Portrait of Anuoluwa'})).toBeHidden();
  const sketch=page.getByRole('button',{name:'View original mascot sketch'});
  await sketch.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog',{name:'Original mascot sketch'})).toBeVisible();
  await page.getByRole('dialog',{name:'Original mascot sketch'}).getByRole('button',{name:'Close'}).click();
  await expect(sketch).toBeFocused();
});

test('#given the landscape map #when navigating in isolation after reflow #then every station matches the homepage route',async({page})=>{
  await page.goto('/mascot-preview/landscape');
  const map=page.getByRole('combobox',{name:'Path station'});
  await expect(map).toBeVisible();
  const canvas=page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-distance','0.0000',{timeout:20000});
  await page.locator('#work summary').click();
  await page.getByRole('button',{name:'Landscape only'}).click();
  await expect(page.locator('#home')).toBeHidden();
  for(const station of [0,6,16,22,27,33,37,41,37,33,27,22,16,6,0]){
    await map.selectOption(String(station));
    await expect.poll(async()=>Math.abs(Number(await canvas.getAttribute('data-distance'))-station)).toBeLessThan(.02);
  }
  await page.getByRole('button',{name:'Show page'}).click();
  await expect(page.locator('#home')).toBeVisible();
});

test('#given the standalone landscape #when reversing and pausing #then the rendered path returns to the same distance',async({page})=>{
  await page.goto('/mascot-preview/landscape');
  const canvas=page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-distance','0.0000',{timeout:20000});
  await scroll(page,540);
  await expect(canvas).not.toHaveAttribute('data-distance','0.0000');
  const forward=await canvas.getAttribute('data-distance');
  await scroll(page,1400);
  await expect(canvas).not.toHaveAttribute('data-distance',forward!);
  await scroll(page,540);
  await expect(canvas).toHaveAttribute('data-distance',forward!);
  await expect(canvas).toHaveAttribute('data-clip','Idle');
  const report=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(report.violations).toEqual([]);
});

test('#given the archive and an engineering note #when their height changes #then the same chapter is still grounded', async({page})=>{
  await page.goto('/');
  const canvas=page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-distance','0.0000',{timeout:20000});
  for(const open of [false,true,false]){
    await page.evaluate(value=>{
      for(const selector of ['#work details','#thinking details']){
        document.querySelector<HTMLDetailsElement>(selector)!.open=value;
      }
    },open);
    const y=await page.locator('#about').evaluate(el=>el.getBoundingClientRect().top+scrollY-innerHeight*.55);
    await scroll(page,y);
    await expect.poll(async()=>Number(await canvas.getAttribute('data-distance'))).toBeCloseTo(27,2);
  }
  await page.reload();
  await expect(canvas).toHaveAttribute('data-distance',/^2[67]\./,{timeout:20000});
  await expect.poll(async()=>Number(await canvas.getAttribute('data-distance'))).toBeCloseTo(27,2);
  await expect(page.locator('canvas')).toHaveCount(1);
});

test('#given a parked desktop model #when switching to phone then reduced motion #then no stale moving frame survives',async({page})=>{
  await page.goto('/#thinking');
  await expect(page.locator('canvas')).toHaveAttribute('data-distance',/^2[01]\./,{timeout:20000});
  await page.setViewportSize({width:390,height:844});
  await expect(page.locator('.mascot-journey img')).toHaveAttribute('src',/mascot-front/);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('.mascot-static-hero')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
});

test("#given the two-column tablet breakpoint #when inspecting work #then the rig stays in the centre gutter", async ({ page }) => {
  await page.setViewportSize({width: 768, height: 1024});
  await page.goto("/");
  const actor = page.locator(".mascot-journey");
  await expect(actor).toHaveAttribute("data-renderer", "model", {timeout: 20000});
  const first = page.locator("#work article").first();
  await scroll(page, await first.evaluate(el => el.getBoundingClientRect().top + window.scrollY - 460));
  await expect.poll(() => actor.evaluate(el => {
    const box = el.getBoundingClientRect();
    return Math.round(box.left + box.width / 2);
  })).toBe(384);
});

test("#given a phone #when rotating into landscape #then keep lightweight frames and no model request", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, viewport: { width: 390, height: 844 } });
  const models: string[] = [];
  page.on("request", r => { if (r.url().endsWith("/mascot.glb")) models.push(r.url()); });
  try {
    await page.goto("/");
    await expect(page.locator(".mascot-journey")).toHaveAttribute("data-renderer", "frames");
    await page.setViewportSize({ width: 844, height: 390 });
    await scroll(page, 530);
    await expect(page.locator(".mascot-journey")).toHaveAttribute("data-renderer", "frames");
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator("canvas")).toHaveCount(0);
    expect(models).toEqual([]);
  } finally { await page.close(); }
});

test("#given an open menu #when returning through browser history #then close the overlay", async ({page}) => {
  await page.setViewportSize({width:390, height:844});
  await page.goto("/");
  await page.locator('#home a[href="#work"]').click();
  await expect(page).toHaveURL(/#work$/);
  await page.getByRole("button",{name:"Open menu"}).click();
  await expect(page.locator("#mobile-menu")).toBeVisible();
  await page.goBack();
  await expect(page.locator("#mobile-menu")).toBeHidden();
});

test("#given the hero to work boundary #when scrolling in either direction #then the landscape reserve never jumps", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".mascot-journey")).toHaveAttribute("data-renderer", "model", { timeout: 20000 });
  const trip = async (from: number, to: number): Promise<Map<number, number>> => {
    const values = new Map<number, number>();
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
    const step = from < to ? 25 : -25;
    for (let y = from; step > 0 ? y <= to : y >= to; y += step) {
      await scroll(page, y);
      const safe = await page.locator(".mascot-journey").evaluate(el => parseFloat(el.style.getPropertyValue("--world-safe-top") || "0"));
      values.set(y, safe);
    }
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = ""; });
    return values;
  };
  const forward = await trip(0, 1300);
  const backward = await trip(1300, 0);
  let previous = forward.get(0)!;
  for (let y = 25; y <= 1300; y += 25) {
    const current = forward.get(y)!;
    expect(Math.abs(current - previous)).toBeLessThanOrEqual(100);
    expect(Math.abs(backward.get(y)! - current)).toBeLessThanOrEqual(4);
    previous = current;
  }
});

async function scroll(page: Page, top: number): Promise<void> {
  await page.evaluate(async y => {
    window.scrollTo({ top: y, behavior: "instant" });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, top);
}

test("#given motion is disabled during reading #when changing sections #then all headings and final values are immediately visible", async ({ page }) => {
  await page.setViewportSize({width:390, height:844});
  await page.goto("/");
  await expect(page.getByRole("button", {name:"Open menu"})).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("#about h2")).toBeVisible();
  await expect(page.locator("#impact dd")).toHaveText(["60","46","15"]);
  await expect(page.locator(".mascot-static-hero")).toHaveAttribute("src", /mascot-front/);
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("#given a case study round trip #when returning #then one rig follows scroll in either direction and handles context loss", async ({page}) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/");
   const actor = page.locator(".mascot-journey");
  await expect(actor.locator("canvas")).toBeVisible({timeout:20000});
  await expect(actor).toHaveAttribute("data-renderer", "model", {timeout:20000});
  await expect(actor).toHaveCSS("pointer-events", "none");
  await page.getByRole("navigation",{name:"Primary"}).getByText("Work").click();
  await expect(page.locator('nav[aria-label=Primary] [aria-current=location]')).toHaveText("Work");
  const project = page.getByRole("link",{name:"Read case study: Strategy Labs"});
  await project.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/work\/strategy-labs$/);
  await expect(page.locator("canvas:visible")).toHaveCount(0);
  await page.goBack();
  await expect(actor).toHaveAttribute("data-renderer", "model", {timeout:20000});
  await expect(page.locator("canvas")).toHaveCount(1);
  await scroll(page, 1100);
  const first = await actor.boundingBox();
  await scroll(page, 3600);
  expect(await actor.boundingBox()).not.toEqual(first);
  await scroll(page, 1100);
  expect(await actor.boundingBox()).toEqual(first);
  await page.locator("canvas").evaluate(c => (c as HTMLCanvasElement).getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext());
  await expect(actor.locator("img")).toBeVisible();
  await expect(actor.locator("canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("#given a failed model request #when navigating to the end #then the stills and contact controls work", async ({page}) => {
  await page.route("**/mascot.glb", route => route.abort());
  await page.goto("/");
   const actor = page.locator(".mascot-journey");
  await expect(actor).toHaveAttribute("data-renderer", "frames", {timeout:20000});
  await scroll(page, 100000);
  await expect(actor.locator("img")).toHaveAttribute("src", /pose-wave/);
  await expect(page.getByRole("button",{name:"Copy email"})).toBeInViewport();
  await expect(actor.locator("img")).toHaveAttribute("src", /mascot-front/);
});
