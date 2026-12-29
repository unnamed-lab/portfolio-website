# Editorial Portfolio — Implementation Plan

## Owner revisions (supersede earlier handoff and phase notes)
- [x] Audit and framework baseline: `8379698`, `e3c921f`.
- [x] Verify public previews, startup positioning, Herald as personal work, compact footer and direct email. Content checks 1–3 now pass.
- [x] Replace visual placeholders with four public captures and six source-controlled Excalidraw diagrams; see `project-previews.md`. Build restored all 18 static pages; four content tests passed.
- [x] Remove SentryShield from the public archive, expand project decisions in How I think and show the stack and documented AI use.
- [x] Repair responsive mascot lifecycle and accessible navigation. Independent review flagged menu occlusion and unsupported popovers: reproduced both and replaced popovers with fragment links before hydration. Seven Playwright tests passed.
- [x] Optimise headline rendering and small images; record [QA, screenshots and release notes](qa-report.md). All 11 automated tests passed. The final mobile run still missed the LCP target.
- [ ] **Release blocked:** identify the long main-thread task, verify LCP and interaction timing on representative hardware, and confirm the final mascot export before promotion.

## Original phase plan (historical)

The phase checklist below records the initial proposal. For implementation status use the owner revisions above and the QA report. Direct email replaces the entire contact backend phase. The published address is owner-approved and has an optional environment override. The résumé is retired. Public captures and editable Excalidraw scenes replace the provisional illustrations. The current gallery has nine case studies and uses Hugeicons.

Source of truth: `docs/PORTFOLIO_DESIGN_SPEC.md`. Evidence:
`docs/portfolio-audit.md`. Mascot design: `docs/mascot-audit.md`,
`docs/superpowers/specs/2026-12-29-mascot-3d-design.md`.

**Goal:** recruiters/collaborators assess frontend craft first, then
engineering depth, then contact the owner. **Constraints:** Node 22.x,
native scroll, no production deployment, no invented metrics/likeness,
owner approval required for email, résumé, private work.

Legend: `[ ]` todo · `[x]` done · `BLK` blocked on owner input (feature
ships disabled, never placeholder-published).

## Phase 0 — Audit & baseline
- [x] Inspect repo, live site, assets; verify mascot renders and GLB clips
- [x] Verify GitHub metrics via API (60 repos, 34 followers, 15 earned stars / 46 originals)
- [x] Verify project/social links; record private/missing/renamed repos
- [x] `docs/portfolio-audit.md`; branch `feat/editorial-portfolio-redesign`; baseline commit

## Phase 1 — Stack upgrade (verified before feature work)
- [ ] Next 16.5.3, React/React DOM ^19, App Router; remove `next lint` (ESLint 9 flat config)
- [ ] Tailwind CSS v4 (CSS-first tokens, `@tailwindcss/postcss`); drop v3 config
- [ ] GSAP 3.15 + ScrollTrigger + `@gsap/react`; Three.js + R3F v9 + Drei v10 (stable, React 19)
- [ ] Zod 4, lucide-react; drop framer-motion, react-icon-cloud, next-themes
- [ ] TypeScript 5.9, `@types/react(-dom)` 19, eslint-config-next 16; scripts: `typecheck`, `test:unit`, `test:e2e`
- [ ] Minimal app shell builds green → commit

File map: `package.json`, `pnpm-lock.yaml`, `postcss.config.mjs`,
`eslint.config.mjs`, `.eslintrc.json` (removed), `tsconfig.json`,
`src/app/{layout,page,globals.css}`.

## Phase 2 — Static editorial site (no 3D dependency)
- [ ] Tokens/typography: paper/ink/forest palette; Instrument Serif (display), Geist Sans/Mono via `geist` + Fontsource
- [ ] `src/content/{profile,projects,experience,metrics}.ts` — single content source; metrics snapshot with `verifiedAt: 2026-12-29`
- [ ] Header (wordmark, anchors Home/Work/About/Thinking/Beyond/Contact, socials, mobile menu with Escape/focus restore, skip link)
- [ ] Hero (editorial split, real portrait, CTAs, location line BLK-confirm)
- [ ] Selected work: Herald (feature), Chatter, FutoNav, Trading; secondary Loan/Solguard/Stablecoin Standard; archive of remaining public entries
- [ ] Case studies `/work/[slug]` for the 7 detailed projects (problem, contribution, decisions, outcome, links; honest statuses)
- [ ] Authored SVG project visuals (Herald flow, Chatter chat, FutoNav route, Trading chart, Loan pipeline) — screenshots BLK
- [ ] How I think (principles + animated Herald architecture diagram), Experience timeline (percentages removed), Beyond (founder + research proof cards)
- [ ] Impact & milestones: 60 repos / 15 earned stars / 17 documented (defined) + founder/research proof cards; count-up once, reduced-motion safe
- [ ] Contact section + footer; résumé link BLK-until-current-PDF; email actions BLK-until-address
- [ ] SEO: metadata, canonical, generated OG image, JSON-LD Person, sitemap (home + case studies), manifest

## Phase 3 — Mascot journey (progressive enhancement)
- [ ] Adapt salvaged `src/components/mascot/*` to R3F v9: lazy GLB canvas, error boundary, WebGL/save-data/narrow detection
- [ ] Waypoints: desktop storyboard from spec §6; mobile variant (right-edge, low, 40–52px); heading yaw; dwell clips (Inspect/Point/Wave), Run/Walk by scroll velocity, Jump→Land at divider, Idle when still
- [ ] On-demand rendering: switch frameloop to `demand` after idle stillness; DPR ≤1.5 desktop / ≤1.25 mobile; transparent canvas, `pointer-events:none`, `aria-hidden`
- [ ] Fallbacks: 2D `profile.png` travel (mobile/save-data/no-WebGL/GLB error); static placement under `prefers-reduced-motion`
- [ ] Verify visible height ≈56–76px desktop / 40–52px mobile via screenshots; mascot never intercepts clicks

## Phase 4 — Contact backend
- [ ] `src/app/api/contact/route.ts`: Zod validation, honeypot, in-memory rate limit (5/10 min/IP), Resend API send (server-only secrets), generic errors, no message logging
- [ ] `src/lib/contact-schema.ts` shared client/server schema; unit tests (valid, invalid email, honeypot, missing config, provider failure/success with stubbed fetch)
- [ ] Form UX: labelled fields, topic select, field errors (`aria-describedby`), sending/success/error states, values preserved on failure, mailto fallback when email configured BLK

## Phase 5 — QA & release gate (no deploy)
- [ ] `pnpm install --frozen-lockfile`, `lint`, `typecheck`, `test:unit`, production `build`
- [ ] Playwright: desktop/mobile nav + mobile menu (Escape/focus), project/social links, case routes, form validation + states, copy-email (when configured), reduced-motion, no-WebGL; axe checks; console/network clean
- [ ] Visual review 1440×900, 1280×800, 768×1024, 390×844, 360×800 (screenshots in `docs/qa-report.md`)
- [ ] Lighthouse/PageSpeed run or recorded blocker; `docs/qa-report.md` with results + known limitations
- [ ] Independent review pass; fix criticals; final report per handoff format

## Key decisions
1. **Tailwind v4** over v3: CSS-first `@theme` tokens match the spec's token table; removes `tailwind.config.ts`.
2. **Fixed-viewport mascot journey** (salvaged design): waypoints in vw/vh keep the mascot at edges, never over copy; far more robust than document-absolute tracking across breakpoints.
3. **Metrics rendered from a dated snapshot**, never fetched client-side; definitions captioned on-page.
4. **Email published only from env** (`NEXT_PUBLIC_CONTACT_EMAIL`); absent ⇒ form-only contact with honest unavailable state until owner confirms.
5. **Authored SVG visuals** instead of stock or fake screenshots; replacement screenshots tracked as owner input.
