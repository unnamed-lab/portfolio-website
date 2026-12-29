# Editorial portfolio QA — 2026-12-29

**Release decision: hold.** The local production build and functional checks passed. The latest mobile Lighthouse run measured 5.2 s for largest contentful paint (LCP), above the 2.5 s target. No deployment, merge or push was performed.

Branch: `feat/editorial-portfolio-redesign`. Baseline: `9230fbf`; audit: `8379698`; framework upgrade: `e3c921f`. The [design specification](PORTFOLIO_DESIGN_SPEC.md) is subject to the [owner revisions](implementation-plan.md). See the [audit](portfolio-audit.md) for the original inventory.

## What was checked

| Check | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Passed with pnpm 12.11.2 and Node 22. |
| `pnpm lint`, `pnpm typecheck` | Both exited 0 when run sequentially. Avoid running typecheck during `next build`, which regenerates `.next/types`. |
| `pnpm test:unit` | 4/4 passed: current startup order, Herald status, public selection and diagram labels. |
| `pnpm diagrams` | Rendered six editable scenes to local SVGs. See [editing instructions](project-previews.md). |
| `pnpm build` | Passed. Next.js generated 18 static pages including nine case studies and the Open Graph image. All nine case-study routes returned HTTP 200 in a local smoke check. |
| `pnpm test:e2e` | 7/7 Chromium tests passed against `next start`. The suite starts its own server on port 3187 after a build. Set `CAPTURE_QA=1` to refresh the viewport captures. |
| Automated accessibility | No violations for the tested axe WCAG 2 A/AA and 2.1 A/AA tags on the homepage and Inverge case study. This covers two pages, not a full manual conformance audit. |

The browser tests cover keyboard activation, Escape and focus return, downloading and parsing the loan diagram, case-study navigation back to contact, copying the displayed address, delayed scripts, JavaScript disabled, touch navigation, motion preference changes, fallback animation stopping without WebGL, image decoding and horizontal overflow. Additional browser checks opened the project notes, the Herald preview, the project archive and the Stack link. The interactive run reported no console errors or failed requests and one `THREE.Clock` deprecation warning. Real iOS Safari, Firefox, screen readers, clipboard denial and external account sign-in were not tested.

Independent review identified two mobile menu failures. Before hydration the menu could cover the selected heading, and a browser without popover support could display it permanently. Both were reproduced in Chromium, the latter by removing the popover attribute. The revised menu uses fragment links before hydration and a keyboard-accessible toggle afterwards. The regression check now tests the element under a point on the Stack heading while scripts are held. [Before](qa/menu-before-390.jpg) · [Menu open](qa/menu-open-390.jpg) · [Destination](qa/menu-after-390.jpg)

## Screenshots

- Selected work: [1440×900](qa/work-1440.jpg), [1280×800](qa/work-1280.jpg), [768×1024](qa/work-768.jpg), [390×844](qa/work-390.jpg), [360×800](qa/work-360.jpg). Extra overflow checks: [1024](qa/work-1024.jpg), [820](qa/work-820.jpg), [320](qa/work-320.jpg).
- [How I think](qa/thinking-1440.jpg) · [Mobile](qa/thinking-390.jpg) · [Enlarged diagram](qa/diagram-1440.jpg)
- [Stack & AI tools](qa/stack-1440.jpg) · [Mobile](qa/stack-390.jpg) · [Contact and footer](qa/contact-1440.jpg) · [Mobile](qa/contact-390.jpg)

## Performance and asset scope

Lighthouse 12.8.2, mobile simulation, local Next production server, Chromium. Accessibility, best practices and SEO each scored 100 in all three runs. These are lab observations; field INP and production Core Web Vitals are unavailable.

| Run | Performance | First paint (FCP) | LCP | Total blocking time | CLS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Initial | 44 | 1.7 s | 4.7 s | 5,520 ms | 0 |
| Repeat | 41 | 3.4 s | 4.3 s | 4,780 ms | 0 |
| After headline, font and image changes | 45 | 1.3 s | 5.2 s | 3,420 ms | 0 |

The headline is now server-rendered without a hide-and-reveal animation. The last trace attributed 88% of LCP to render delay. The longest main-thread task (3,146 ms) was unattributed; the trace does not establish its cause. Script transfer totalled 214,150 bytes. Mobile used the 2D fallback, whose measured transfer fell from 224,405 to 2,740 bytes. The tighter image sizing did not resolve LCP. Profile the long task on representative mobile hardware before release and repeat with a clean checkout and the intended production assets.

Desktop uses a lazy WebGL canvas with on-demand rendering; mobile and non-WebGL browsers use the original cartoon. Reduced motion uses a static placement. The tracked GLB at the audit was 790,428 bytes. The shared working tree also contained an independently updated 2,600,264-byte GLB during testing. Those concurrent model and Blender changes are outside this portfolio change. Confirm the chosen GLB, visible character height, transitions and overlap on the final release checkout. The canvas check alone does not establish those visual details.

## Content and release notes

- Strategy Labs and Inverge lead the selection. Inverge's current public API describes idea validation; escrow and milestone disbursements are future work. Herald is a personal Solana project. The archive excludes SentryShield and private projects. FutoNav and Trading Analytics use source links because the available deployments led to a login and a suspended service respectively.
- The [GitHub snapshot](../src/content/metrics.ts) was collected at 2026-12-29T10:03:31Z from the GitHub user and public repositories endpoints: 60 public repos, 46 originals and 15 stars on the originals. The original 17-entry inventory was not a shipping count.
- Contact uses the approved email address, `mailto:` and browser clipboard. The compact footer provides social links and Back to top. There is no contact provider, API, form or résumé download.
- Next 16, React 19, Tailwind 4, GSAP, React Three Fiber 9 and Hugeicons replace the older shell and icon set. Excalidraw utilities, esbuild and Playwright are development tools. The earlier formatting command failed because `.prettierrc` references an uninstalled `prettier-plugin-tailwindcss`; lint and typecheck are separate checks.
- For a future Vercel preview, use Node 22, the frozen lockfile and `pnpm build`. Verify `NEXT_PUBLIC_SITE_URL` against the canonical domain and optionally set `NEXT_PUBLIC_CONTACT_EMAIL`. Test the nine routes, metadata, diagram downloads, direct email and mobile navigation on the preview. Recheck the performance target before promotion. To roll back, promote the previously verified deployment in Vercel and recheck the domain and contact links.
