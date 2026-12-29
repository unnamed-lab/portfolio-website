# SEO Social Cards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Give the homepage and all nine case studies correct project-specific metadata and generated 1200×630 share images using real portfolio assets.

**Architecture:** Add pure SEO copy helpers, a Node-only Sharp asset loader that converts portrait/screenshot/diagram sources to PNG data URIs, and a shared Satori-compatible share-card component. Wire complete Open Graph and Twitter metadata into each case-study route and generate the image from the corresponding `/work/[slug]` segment. Refresh the homepage image route to use the same card system with the portrait.

**Tech Stack:** Next.js 16.5.3 Metadata API, `next/og`/`ImageResponse`, React Server Components, Sharp 0.35.6, TypeScript, Node test runner, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-29-seo-social-cards-design.md`

## Global Constraints

- Preserve all unrelated uncommitted work in the shared checkout; stage only files named in this plan.
- Use only existing evidence and copy from `src/content/projects.ts` and `src/content/profile.ts`; invent no role, metric, date, or capability.
- Every generated share image is exactly 1200×630 PNG.
- Every case study keeps its existing canonical `/work/<slug>` URL.
- Visible homepage and case-study copy does not change.
- Verify in an isolated candidate snapshot when the shared checkout is dirty.

## Review Focus

- Longest title, `Solana Stablecoin Standard`, overflows or is clipped — pinned by the visual check in Task 5.
- SVG diagram fails to rasterize or becomes illegible — pinned by the diagram image fetch and visual check in Tasks 2 and 5.
- Nested case-study metadata loses locale/site name or emits duplicate images — pinned by the metadata assertions in Task 4.
- Relative image URL is not resolved to the configured site origin — pinned by URL and HTML assertions in Task 4.
- Portrait crop cuts off the face or text overlaps the visual — pinned by the homepage visual check in Task 5.

## File Structure

- Create `src/lib/seo.ts`: pure share title, description, site-name, and image-alt helpers.
- Create `src/lib/seo.test.ts`: unit coverage for all nine projects and truncation behaviour.
- Create `src/lib/og-assets.ts`: filesystem and Sharp conversion for public portrait, screenshot, and diagram assets.
- Create `src/components/seo/share-card.tsx`: shared inline-style Satori layout for homepage and case-study cards.
- Create `src/app/work/[slug]/opengraph-image.tsx`: dynamic case-study image route.
- Modify `src/app/work/[slug]/page.tsx`: complete case-study metadata.
- Modify `src/app/opengraph-image.tsx`: portrait-led homepage card using the shared renderer.
- Create `tests/seo.spec.ts`: rendered metadata assertions for homepage and case studies.
- Modify `docs/qa-report.md` only if implementation produces a measured result that belongs in the existing QA record.

---

### Task 1: Share-copy helpers

**Files:**
- Create: `src/lib/seo.ts`
- Create: `src/lib/seo.test.ts`

**Interfaces:**
- Consumes: `CaseStudy` from `src/content/projects.ts`; `profile` from `src/content/profile.ts`.
- Produces:
  - `shareTitleForProject(project: Pick<CaseStudy, "title">): string`
  - `shareDescription(summary: string): string`
  - `shareSiteName(): string`
  - `shareImageAlt(project: Pick<CaseStudy, "title" | "alt">): string`

- [x] **Step 1: Write the failing unit tests**

Cover:
- every case study gets `<title> case study`;
- every share description is non-empty and no longer than 160 characters;
- truncation ends on a complete word plus `…` when truncation is required;
- site name is `Anuoluwa S. Adebayo (Unnamed)`;
- image alt includes the project title and its existing descriptive alt text.

- [x] **Step 2: Run the test and verify it fails**

Run: `pnpm test:unit`
Expected: FAIL because `src/lib/seo.ts` does not exist.

- [x] **Step 3: Implement the helpers**

`shareDescription` trims, returns strings up to 160 characters unchanged, otherwise cuts at the last space before character 159 and appends `…`. Do not mutate project content.

- [x] **Step 4: Run unit tests**

Run: `pnpm test:unit`
Expected: PASS.

---

### Task 2: OG asset loader and shared card

**Files:**
- Create: `src/lib/og-assets.ts`
- Create: `src/components/seo/share-card.tsx`

**Interfaces:**
- Consumes: `profile`, `CaseStudy`, Sharp, `node:fs/promises`, `node:path`.
- Produces:
  - `projectVisualPath(project: Pick<CaseStudy, "visual" | "media">): string`
  - `loadProjectVisualDataUri(project: CaseStudy): Promise<string>`
  - `loadPortraitDataUri(): Promise<string>`
  - `ShareCard(props: { eyebrow: string; title: string; description?: string; imageSrc: string; imageAlt: string; footerLeft: string; footerRight: string })`

- [x] **Step 1: Add a failing path-mapping assertion**

Extend Task 1 tests or a small OG asset test to assert:
- screen project `strategy-labs` maps to `public/work/strategy.webp`;
- diagram project `solana-stablecoin-standard` maps to `public/diagrams/stablecoin.svg`;
- the portrait maps to `public/headshot.jpg`.

If the existing unit glob cannot cover the server loader cleanly, keep only the pure path assertion in `src/lib/seo.test.ts` and verify Sharp conversion through the generated route in Task 5.

- [x] **Step 2: Run the test and verify it fails**

Run: `pnpm test:unit`
Expected: FAIL because the path helper is missing.

- [x] **Step 3: Implement the loader**

Read files below `process.cwd()/public`. Use Sharp to produce PNG buffers and return `data:image/png;base64,...` URIs:
- screenshots: resize to 880×560 with `fit: "cover"`, position `top`;
- diagrams: resize to 880×560 with `fit: "contain"`, paper/card background `#FFFEFA`;
- portrait: resize to 480×630 with `fit: "cover"`, position `top`.

- [x] **Step 4: Implement the shared card**

Use only inline styles supported by Satori. Layout:
- 1200×630, paper background `#F5F1E8`, 64px padding;
- left text column and right visual frame;
- eyebrow in forest monospace;
- title in Georgia/serif;
- description in sans/monospace fallback stack;
- thin rule and footer row;
- image `object-fit` matching the already-preprocessed asset (`cover` for screenshots/portrait, `contain` for diagrams via a `visualFit` prop if needed).

Add `visualFit: "cover" | "contain"` to `ShareCardProps` in Step 3 if the diagram check requires it; keep the public prop name exactly `visualFit`.

- [x] **Step 5: Run typecheck and unit tests**

Run: `pnpm typecheck && pnpm test:unit`
Expected: PASS.

---

### Task 3: Case-study metadata

**Files:**
- Modify: `src/app/work/[slug]/page.tsx`
- Test: `src/lib/seo.test.ts`

**Interfaces:**
- Consumes: Task 1 helpers, `profile`, `getCaseStudy`.
- Produces: complete `generateMetadata` output for every case study.

- [x] **Step 1: Extend tests for metadata values**

Assert for representative projects and iterate all `caseStudies`:
- title through template is `<Project> case study - Anuoluwa S. Adebayo`;
- share title is `<Project> case study`;
- canonical remains `/work/<slug>`;
- Open Graph type is `article`, locale is `en_GB`, site name is the shared site name;
- Twitter card is `summary_large_image`;
- image URL is `/work/<slug>/opengraph-image` before resolution;
- image dimensions are 1200×630 and alt is project-specific.

- [x] **Step 2: Run the test and verify it fails**

Run: `pnpm test:unit`
Expected: FAIL against the current metadata shape.

- [x] **Step 3: Implement metadata**

In `generateMetadata`, import `profile` and the Task 1 helpers. Return:
- `title: shareTitleForProject(project)`
- `description: shareDescription(project.summary)`
- existing canonical
- complete `openGraph`, including explicit `images`
- complete `twitter`, including explicit `images`
- existing index/follow robots behaviour from the root layout (do not add a conflicting robots object).

- [x] **Step 4: Run lint, typecheck, and unit tests**

Run: `pnpm lint && pnpm typecheck && pnpm test:unit`
Expected: PASS.

---

### Task 4: Dynamic case-study and homepage images

**Files:**
- Create: `src/app/work/[slug]/opengraph-image.tsx`
- Modify: `src/app/opengraph-image.tsx`
- Test: `tests/seo.spec.ts`

**Interfaces:**
- Consumes: Task 2 loader/card, Task 1 helpers, `getCaseStudy`, `profile`.
- Produces: PNG responses at `/opengraph-image` and `/work/<slug>/opengraph-image`.

- [x] **Step 1: Write failing browser metadata tests**

Create Playwright tests that request the homepage, `/work/inverge`, `/work/herald-protocol`, and `/work/solana-stablecoin-standard` and assert:
- exactly one `og:image` and one `twitter:image`;
- both URLs resolve under the configured site origin in production output;
- Twitter title/description are project-specific, not homepage copy;
- `og:image:width` and `og:image:height` are `1200` and `630`;
- image alt is present and project-specific;
- canonical URL matches the requested case study.

- [x] **Step 2: Run the browser test and verify it fails**

Run: `pnpm test:e2e -- tests/seo.spec.ts`
Expected: FAIL because case-study image tags are absent.

- [x] **Step 3: Implement the case-study image route**

Export `size = { width: 1200, height: 630 }` and `contentType = "image/png"`. Accept `params` as a Promise according to the installed Next.js 16 docs. Resolve the project with `getCaseStudy`; for a missing project, render the portrait fallback card. Load the project visual with Task 2 and return `new ImageResponse(<ShareCard ... />, size)`.

- [x] **Step 4: Refresh the homepage image route**

Load the portrait and render:
- eyebrow: `profile.roleLine`
- title: `profile.name`
- description: `aka Unnamed — Software Engineer`
- footer left: host derived from `profile.siteUrl`
- footer right: `Strategy Labs · Inverge · Engineering case studies`

- [x] **Step 5: Run the browser metadata test**

Run: `pnpm test:e2e -- tests/seo.spec.ts`
Expected: PASS. If duplicate image tags appear, remove explicit metadata `images` only after confirming the file convention emits both tags once.

---

### Task 5: Production, visual, and regression verification

**Files:**
- Modify only if a measured QA result belongs there: `docs/qa-report.md`

**Interfaces:**
- Consumes: Tasks 1–4.
- Produces: evidence that every public route has correct metadata and a valid image.

- [x] **Step 1: Build production output**

Run sequentially:
`pnpm lint`
`pnpm typecheck`
`pnpm test:unit`
`pnpm build`
Expected: all PASS; build lists all nine `/work/<slug>` routes.

- [x] **Step 2: Verify rendered metadata programmatically**

Inspect `.next/server/app/index.html` and all `.next/server/app/work/*.html` files. Assert for each public page:
- one `og:image`;
- one `twitter:image`;
- project-specific Twitter title/description on case studies;
- canonical URL;
- 1200×630 image dimensions.

- [x] **Step 3: Fetch and inspect generated images**

Start the production server on a free port, request:
- `/opengraph-image`;
- `/work/strategy-labs/opengraph-image`;
- `/work/herald-protocol/opengraph-image`;
- `/work/solana-stablecoin-standard/opengraph-image`;
- `/work/loan-eligibility-system/opengraph-image`.

Verify HTTP 200, `image/png`, and 1200×630 dimensions. Save screenshots and visually inspect homepage, screenshot, longest-title, and diagram cards for clipping, illegibility, or portrait crop failures.

- [x] **Step 4: Run the full browser suite**

Run: `pnpm test:e2e`
Expected: PASS. If the shared checkout’s port 3187 is occupied by an unrelated server, run the same suite in the isolated candidate snapshot—or with a temporary port-shifted Playwright config—and report which route was used.

- [x] **Step 5: Commit only this feature**

Stage only:
- `docs/superpowers/specs/2026-12-29-seo-social-cards-design.md`
- `docs/superpowers/plans/2026-12-29-seo-social-cards.md`
- `src/lib/seo.ts`
- `src/lib/seo.test.ts`
- `src/lib/og-assets.ts`
- `src/components/seo/share-card.tsx`
- `src/app/opengraph-image.tsx`
- `src/app/work/[slug]/page.tsx`
- `src/app/work/[slug]/opengraph-image.tsx`
- `tests/seo.spec.ts`

Run `git diff --cached --check && git diff --cached --stat` before committing. Do not use `git add -A`.

## Self-Review

- Spec coverage: homepage portrait card, nine dynamic case-study cards, complete nested metadata, real assets, PNG conversion, alt text, canonical preservation, and visual verification each map to Tasks 1–5.
- Step scan: every step names an exact file, command, assertion, or deliverable; no task requires inventing copy or routes.
- Type consistency: helper and component names are defined in Task 1/2 and reused unchanged in Tasks 3–4.
- Review Focus coverage: long-title, diagram, metadata inheritance, URL resolution, and portrait-crop risks are each pinned by a named test or visual check.
- Proportion: five tasks for one metadata/image subsystem; no unrelated schema, deployment, or redesign work is included.
