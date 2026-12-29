# Frontend Agent Handoff — Portfolio Redesign

You are working on the existing personal portfolio repository:

- Repository: `unnamed-lab/portfolio-website`
- Live site: https://unnamed-profile.vercel.app/
- GitHub profile: https://github.com/unnamed-lab
- Design reference: https://www.chinonsoobiefule.com/
- Full specification: `PORTFOLIO_DESIGN_SPEC.md`

Read the entire specification before implementing. Treat it as the source of truth for design direction, content rules, responsive behaviour, animation, technical architecture and acceptance criteria.

## Mission

Revamp the current site into a professional, rich, editorial portfolio with restrained 2D/3D composition and a small 3D chibi mascot that travels through the page as the user scrolls. The site must communicate frontend excellence first, then full-stack/product engineering, entrepreneurship and research.

**Creative rule: editorial first; living 3D element second; evidence of engineering always central.**

This is not a game, not a full 3D world and not a clone of the reference. The mascot should be as visually small and secondary as the moving ball in the reference. Do not recreate the oversized character in the initial generated concept mockup.

## Required workflow

### 1. Audit before changing code

- Inspect the complete repository, current deployment, package files, routing, components, styles, images and `public/` assets.
- Identify and reuse the existing cartoon mascot if it is present. Inspect its actual appearance before modelling or replacing it.
- Inventory current project data, project links, résumé, social links, screenshots and any existing contact implementation.
- Record current dependency versions and build/test commands.
- Create `docs/portfolio-audit.md` with findings, existing asset paths, current issues, verified facts and owner inputs that remain missing.
- Do not guess the owner's likeness, email, research record, project status or metrics.

### 2. Create a safe implementation branch

Create a feature branch such as `feat/editorial-portfolio-redesign`. Keep the current production version recoverable. Make a baseline commit before the major changes. Do not delete existing project/content assets until they have been inventoried and their use has been decided.

### 3. Upgrade the stack intentionally

The public source currently shows Next.js 14.2.3, React 18, Tailwind 3 and Framer Motion 11. Upgrade to the latest stable supported Next.js 16.x release and align React/React DOM to the version required by that release. Use the App Router.

Use:
- Three.js + React Three Fiber stable v9 + compatible Drei for the small mascot.
- GSAP + ScrollTrigger for the scroll-linked choreography.
- `@gsap/react` / `useGSAP` for scoped animation lifecycle and cleanup.
- `gsap.matchMedia()` for responsive and reduced-motion animation variants.
- Semantic HTML/CSS/SVG for all regular page content and decoration.
- Zod validation and a server-side Next.js Route Handler for contact submissions.

Do not use R3F v10 while its docs still label it beta/alpha. R3F v9 pairs with React 19. Confirm the exact stable package versions before installation and commit the updated lockfile.

### 4. Build the static editorial experience first

Implement all sections and responsive layouts without waiting for the 3D model:

1. Header/navigation.
2. Hero.
3. Selected work.
4. How I think / engineering approach.
5. Experience.
6. Beyond the code: entrepreneurship and research.
7. Impact & milestones.
8. Contact/footer.

Use the palette, typography, page order and content guidance in the spec. Build 1440px desktop and 390px mobile layouts first, then verify 1280px, 768px and 360px widths. Do not place random stock imagery into the design. Use available real project screenshots or tasteful authored visual placeholders clearly marked for replacement.

### 5. Build the mascot journey as a progressive enhancement

- Keep the visible mascot small: approximately 56–76px high on desktop and 40–52px on mobile.
- Use the actual existing cartoon mascot as the visual source of truth. If there is no usable source image/model, stop only the likeness/model-production task and report the exact reference asset needed; continue with a neutral placeholder silhouette or static placeholder approved by the owner.
- If a GLB exists, inspect the rig and animation clips. Required clips where possible: Idle, Run, Jump, Land, Inspect/LookAround, optional Slide/Wave.
- The mascot must travel as the user scrolls through a coordinated storyboard: arrival → run along subtle path → inspect work → short jump/land between key sections → inspect technical diagram → pause at impact metrics → settle near contact.
- It should not run continuously while the page is idle.
- Use one controller/timeline for mascot position and action state. Avoid competing timelines that cause jumps/flicker.
- Use a compact transparent canvas/container, not a full-screen 3D environment. Make the canvas decorative (`pointer-events: none`) so it cannot block HTML UI.
- Lazy-load the model and 3D bundle. Provide a static image fallback and reduced-motion mode.
- Use on-demand rendering while idle where suitable; limit DPR; avoid expensive post-processing.

### 6. Populate real content

The current portfolio lists 17 entries. Use the project inventory in the spec and make accurate role/status descriptions. Prioritise Herald Protocol, Chatter, FutoNav and one strong technical dashboard/ML case study. Keep Solguard and Solana Stablecoin Standard as secondary projects. Do not publish private work without approval. Remove repeated fake testimonials and all unsupported percentage claims.

Every case study must show the problem, the owner's actual contribution, technical decisions, visual evidence and real links. Do not invent metrics/results or imply a project is live if it is only a prototype/bounty submission.

### 7. Verify metrics; never guess

The current public GitHub profile displays 60 public repositories and 34 followers. Its `56 Stars` tab refers to repositories the owner has starred, not stars earned by their own work.

Before publishing GitHub stars, calculate total stars across original public repositories using the GitHub API/CLI. Follow the command and counting rules in section 8 of the specification. Record the verification date and source definition. Also recheck the public repo/follower count on the same date.

Use `17 projects documented` only if the current 17 project entries remain in the inventory; do not call them 17 shipped products. `4+ years` requires owner confirmation. Do not invent entrepreneurship or research metrics. Use founder/research proof cards until verifiable counts exist.

### 8. Make contact work

- Confirm social destinations. Current public links: GitHub `https://github.com/unnamed-lab`, LinkedIn `https://www.linkedin.com/in/mradebayo2018`, X handle currently listed as `@unnamedcodes`.
- Do not add Instagram unless owner supplies a confirmed URL.
- Email address is not confirmed in public source. Add a typed configuration field and leave it unpublished until the owner provides the exact address.
- Implement a visible email action, copy-email button and real contact form.
- Use a server-side Route Handler and an email provider such as Resend. Keep secrets server-only. Add validation, rate limiting, honeypot and proper success/failure states. Do not store message contents in analytics.
- Add working résumé download only when the approved current PDF is found.

### 9. Test and report

Run:
- install/lockfile validation;
- lint;
- TypeScript check;
- production build;
- Playwright for desktop/mobile navigation, project links, social links, form validation/submission, copy-email and reduced-motion fallback;
- visual review at 1440×900, 1280×800, 768×1024, 390×844 and 360×800;
- keyboard-only and touch checks;
- no-WebGL and slow-network checks;
- Lighthouse/PageSpeed and Core Web Vitals checks.

Resolve console errors, hydration warnings, layout shifts, broken links, duplicated ScrollTriggers and WebGL leaks.

## Required deliverables

- `docs/portfolio-audit.md`
- `docs/PORTFOLIO_DESIGN_SPEC.md` (copy the full spec into the repo)
- `docs/implementation-plan.md` with phases, file map, decisions and blockers
- `docs/qa-report.md` with test results, screenshots and known limitations
- Fully implemented responsive portfolio
- Verified content and metric configuration with source/verification dates
- Working email/social/contact interactions
- Production-ready build and deployment notes

## Guardrails

- Do not publish unverified personal data, invented accomplishments, fake testimonials, fake stats or confidential project details.
- Do not replace the mascot likeness based on guesswork.
- Do not sacrifice content readability or keyboard access for animation.
- Do not block the page on WebGL/model loading.
- Do not use a full-screen 3D scene or make the site behave like a game.
- Do not ask the owner questions that can be answered by inspecting the repo or public profile. For genuinely missing owner-only information, document the exact required input and proceed with all unblocked work.
- Do not deploy to production until build, interaction, accessibility and content checks pass.

## Final report format

At completion, report:
1. Branch and commit hashes.
2. What changed by section.
3. Actual mascot asset used and final model file size.
4. Dependency upgrades and any migration decisions.
5. Verified project/metric sources and exact snapshot date.
6. Contact/email configuration status (do not expose secrets).
7. Test commands and pass/fail results.
8. Screenshots for desktop, tablet and mobile.
9. Remaining owner inputs and known limitations.
10. Deployment URL/status, only if deployment was actually completed.
