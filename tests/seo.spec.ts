import { expect, test } from "@playwright/test";
import { caseStudies } from "../src/content/projects";

type MetaMap = Map<string, string[]>;

async function metaMap(page: import("@playwright/test").Page): Promise<MetaMap> {
  const entries = await page.evaluate(() => {
    const map = new Map<string, string[]>();
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[property^="og:"], meta[name^="twitter:"]')) {
      const key = meta.getAttribute("property") ?? meta.getAttribute("name");
      if (!key) continue;
      map.set(key, [...(map.get(key) ?? []), meta.content]);
    }
    return [...map.entries()];
  });
  return new Map(entries);
}

async function assertPngSize(
  request: import("@playwright/test").APIRequestContext,
  path: string,
): Promise<void> {
  const response = await request.get(path);
  expect(response.status(), path).toBe(200);
  expect(response.headers()["content-type"], path).toContain("image/png");
  const bytes = new Uint8Array(await response.body());
  expect(bytes.length, path).toBeGreaterThan(1024);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  expect(view.getUint32(16), `${path} width`).toBe(1200);
  expect(view.getUint32(20), `${path} height`).toBe(630);
}

test("#given a case study #when shared #then Open Graph and X use the project metadata and image", async ({ page }) => {
  for (const project of caseStudies) {
    await page.goto(`/work/${project.slug}`);
    const meta = await metaMap(page);

    expect(meta.get("og:image")?.length, project.slug).toBe(1);
    expect(meta.get("twitter:image")?.length, project.slug).toBe(1);
    expect(meta.get("twitter:title"), project.slug).toEqual([`${project.title} case study`]);
    expect(meta.get("og:title"), project.slug).toEqual([`${project.title} case study`]);
    expect(meta.get("og:type"), project.slug).toEqual(["article"]);
    expect(meta.get("og:site_name"), project.slug).toEqual(["Anuoluwa S. Adebayo (Unnamed)"]);
    expect(meta.get("og:image:width"), project.slug).toEqual(["1200"]);
    expect(meta.get("og:image:height"), project.slug).toEqual(["630"]);
    expect(meta.get("og:image:alt")?.[0], project.slug).toContain(`${project.title} case study preview`);
    expect(meta.get("twitter:image:alt")?.[0], project.slug).toContain(`${project.title} case study preview`);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical, project.slug).toContain(`/work/${project.slug}`);

    const ogImage = meta.get("og:image")?.[0];
    expect(ogImage, project.slug).toContain(`/work/${project.slug}/opengraph-image`);
  }
});

test("#given the homepage #when shared #then the portrait card is the social image", async ({ page }) => {
  await page.goto("/");
  const meta = await metaMap(page);

  expect(meta.get("og:image")?.length).toBe(1);
  expect(meta.get("twitter:image")?.length).toBe(1);
  expect(meta.get("og:image:width")).toEqual(["1200"]);
  expect(meta.get("og:image:height")).toEqual(["630"]);
  expect(meta.get("og:image")?.[0]).toContain("/opengraph-image");
});

test("#given generated share endpoints #when fetched #then each returns a 1200 by 630 PNG", async ({ request }) => {
  for (const path of [
    "/opengraph-image",
    "/work/strategy-labs/opengraph-image",
    "/work/herald-protocol/opengraph-image",
    "/work/loan-eligibility-system/opengraph-image",
    "/work/solana-stablecoin-standard/opengraph-image",
  ]) {
    await assertPngSize(request, path);
  }
});
