import { expect, test } from "@playwright/test";

test.describe("mascot cursor reaction", () => {
  test.use({ reducedMotion: "no-preference", viewport: { width: 1440, height: 900 } });

  test("reacts once on entry, ignores a drag, and cancels on scroll", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const mascot = page.locator("main > [aria-hidden=true]");
    await expect(mascot).toBeVisible();
    const canvas = mascot.locator('canvas');
    // The entrance translates the silhouette; aim at its resting position.
    await expect(canvas).toHaveAttribute('data-active','false',{timeout:18000});
    const box = await mascot.boundingBox();
    expect(box).not.toBeNull();
    const center = { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
    await page.mouse.move(box!.x+3,box!.y+3);
    await page.waitForTimeout(300);
    await expect(canvas).toHaveAttribute('data-clip','Idle');
    await page.mouse.move(center.x+4, center.y);
    await page.mouse.move(center.x-4, center.y);
    await expect(canvas).toHaveAttribute('data-clip','PushAway');
    await expect(canvas).toHaveAttribute('data-heading','-1');
    await expect(canvas).toHaveAttribute('data-clip','Idle');
    await page.mouse.move(center.x, center.y);
    await page.waitForTimeout(300);
    await expect(canvas).toHaveAttribute('data-clip','Idle');
    await page.mouse.move(8, 8);
    await expect.poll(() => page.locator("canvas").getAttribute("data-clip")).not.toBe("PushAway");
    await page.mouse.down();
    await page.mouse.move(center.x, center.y);
    await page.waitForTimeout(280);
    await expect(canvas).toHaveAttribute('data-clip','Idle');
    await page.mouse.move(center.x + 80, center.y + 10);
    await page.mouse.up();
    await page.waitForTimeout(230);
    await expect.poll(() => page.locator("canvas").getAttribute("data-clip")).not.toBe("PushAway");
    await page.mouse.move(center.x+4, center.y);
    await expect(canvas).toHaveAttribute('data-clip','PushAway');
    await expect(canvas).toHaveAttribute('data-heading','1');
    await page.mouse.wheel(0, 500);
    await expect(canvas).not.toHaveAttribute('data-clip', 'PushAway', {timeout: 800});
  });

  test('#given a fine pointer #when crossing quickly or using touch #then ignore the gesture and pass clicks through', async ({page}) => {
    await page.goto('/');
    const actor = page.locator('.mascot-journey');
    const canvas = actor.locator('canvas');
    await expect(canvas).toHaveAttribute('data-clip', 'Idle', {timeout: 20000});
    const { x, y } = await actor.evaluate(el => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await page.mouse.move(x, y);
    await page.mouse.move(5, 5);
    await page.waitForTimeout(300);
    await expect(canvas).toHaveAttribute('data-clip', 'Idle');
    await page.locator('main').dispatchEvent('pointermove', {pointerType:'touch', clientX:x, clientY:y});
    await page.waitForTimeout(300);
    await expect(canvas).toHaveAttribute('data-clip', 'Idle');
    // Place a real navigation target underneath the silhouette, behind the canvas.
    await page.evaluate(({x,y}) => {
      const link = document.createElement('a');
      link.href = '#work';
      link.textContent = 'Work';
      link.style.cssText = `position:fixed;z-index:5;left:${x-16}px;top:${y-16}px;width:44px;height:44px`;
      document.querySelector('main')!.append(link);
    }, {x,y});
    await page.mouse.move(x, y);
    await page.waitForTimeout(300);
    await expect(canvas).toHaveAttribute('data-clip', 'Idle');
    await page.mouse.click(x, y);
    await expect(page).toHaveURL(/#work$/);
  });

  test('#given the walking preview #when motion is reduced #then stop playback and ignore arrow shortcuts', async ({page}) => {
    await page.goto('/mascot-preview');
    const canvas = page.locator('canvas');
    await expect(canvas).toHaveAttribute('data-clip', 'Idle', { timeout: 20000 });
    await page.keyboard.press('ArrowRight');
    await expect(canvas).toHaveAttribute('data-clip', 'Walk');
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(canvas).toHaveAttribute('data-active', 'false');
    await page.keyboard.press('ArrowLeft');
    await expect(canvas).toHaveAttribute('data-clip', 'Idle');
  });

  test('a missing model leaves a neutral poster and usable navigation',async ({page})=>{
    await page.route('**/models/mascot.glb',route=>route.abort());
    await page.goto('/');
    const mascot = page.locator('main > [aria-hidden=true]');
    await expect(mascot.locator('img')).toHaveAttribute('src','/models/mascot-front.webp');
    await expect(mascot.locator('canvas')).toHaveCount(0);
    await page.getByRole('navigation',{name:'Primary'}).getByText('Contact').click();
    await expect(page.locator('#contact')).toBeInViewport();
  });

  test('preview can remount and wake after parking without stale mixer bindings',async ({page})=>{
    const errors:string[]=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto('/mascot-preview');
    const canvas=page.locator('canvas');
    await expect(canvas).toHaveAttribute('data-clip','Idle',{timeout:15000});
    await page.reload();
    await expect(canvas).toHaveAttribute('data-active','false',{timeout:18000});
    await page.getByRole('button',{name:'PushAway'}).click();
    await expect(canvas).toHaveAttribute('data-clip','PushAway');
    await expect(canvas).toHaveAttribute('data-clip','Idle');
    expect(errors).toEqual([]);
  });

  test("does not request the GLB on a phone or under reduced motion", async ({ browser, baseURL }) => {
    for (const reducedMotion of ["no-preference", "reduce"] as const) {
      const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, reducedMotion });
      const requests: string[] = [];
      page.on("request", request => requests.push(request.url()));
      await page.goto("/", { waitUntil: "networkidle" });
      expect(requests.some(url => url.endsWith("/models/mascot.glb"))).toBe(false);
      await page.close();
    }
  });
});
