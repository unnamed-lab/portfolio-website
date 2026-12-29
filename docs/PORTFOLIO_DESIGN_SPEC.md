# Portfolio Redesign — Design & Implementation Specification

**Owner:** Anuoluwa S. Adebayo (also known as Unnamed)  
**Project:** Personal portfolio redesign  
**Status:** Approved creative direction; content and asset verification required before production  
**Reference site:** https://www.chinonsoobiefule.com/  
**Current portfolio:** https://unnamed-profile.vercel.app/  
**Source repository:** https://github.com/unnamed-lab/portfolio-website  
**GitHub profile:** https://github.com/unnamed-lab  
**Specification date:** 29 December 2026

---

## 1. Product brief

Redesign the existing personal portfolio into a **professional, editorial, motion-led portfolio with a living 3D mascot**. It must demonstrate frontend craftsmanship, product engineering, technical depth, entrepreneurship and research without looking like a game, a 3D showroom, a template portfolio or a technology landing page.

The visitor should leave with three impressions:

1. This is a capable software engineer with strong frontend instincts and visual judgement.
2. This person builds real products and understands systems beyond the interface.
3. It is easy to understand the work and make contact.

### Creative direction

**Editorial first. Living 3D element second. Evidence of engineering always central.**

The site should feel rich through typography, imagery, layout composition, texture, art direction and restrained movement. The 3D mascot is a small recurring character that travels through the page as the visitor scrolls. It is not the hero image, the centre of every section or a game avatar controlled by the visitor.

Use Chinonso Obiefule's portfolio as a reference for:
- a character/object moving through the page and interacting with the content;
- a visual line/path that makes scroll feel connected to the experience;
- the blending of photography, typography, 2D graphics and 3D details;
- the richness and cultural specificity of the art direction;
- the quality of transitions and small interaction details.

Do **not** copy its ball, dial, exact layouts, type treatment, copy, assets or interactions. Our signature device is a small 3D chibi version of the portfolio owner, based on the mascot already used on the current portfolio if that source asset exists.

### Explicit non-goals

- No full 3D world or game-like navigation.
- No giant mascot dominating the opening screen.
- No forced scrolling, scroll-jacking or long intro/loading sequence.
- No gratuitous neon, excessive glow, glassmorphism, particles or floating UI panels.
- No generic reveal-on-scroll animation applied to every element.
- No fake testimonials, fabricated achievements, inflated numbers or invented project outcomes.
- No fake live status, user counts, revenue, downloads or usage figures.
- No mobile experience that is merely a broken or compressed desktop scene.

---

## 2. Audience and primary outcomes

### Primary audiences

- Engineering recruiters and technical hiring managers.
- Founders and product teams looking for a software engineer.
- Potential collaborators, clients and technical partners.
- Developers and researchers interested in the owner's work.

### User journeys

**Recruiter:** understand role and strengths in the first screen → inspect 2–4 strongest projects → see evidence/impact → open résumé or LinkedIn → email.

**Founder/client:** understand what the owner can build → inspect relevant product case study → review contribution and technical decisions → start an enquiry.

**Developer/research peer:** explore architecture, tools, experiments and repositories → open GitHub or a technical write-up.

### Primary conversion actions

1. Open a selected project/case study.
2. Contact by email or contact form.
3. Open GitHub, LinkedIn or X.
4. Download the current résumé.

Every important action must remain a normal accessible link or button. The mascot must never be required to navigate the website.

---

## 3. Brand and visual system

The palette below is a starting token system. Tune it against the final art direction, but preserve the warm editorial character and restrained green accent.

| Token | Starting value | Use |
|---|---:|---|
| `paper` | `#F5F1E8` | Main page background |
| `paper-2` | `#ECE6DA` | Alternate panels and image mats |
| `ink` | `#191C19` | Primary text |
| `forest` | `#174B38` | Main accent, CTA, small highlights |
| `forest-deep` | `#102E24` | Dark accent panels |
| `sage` | `#8B9A87` | Secondary accent |
| `muted` | `#77786F` | Secondary copy |
| `rule` | `#D8D1C5` | Borders and separators |
| `white` | `#FFFEFA` | Cards and contrast surfaces |

### Typography

Use a deliberate editorial pairing:
- **Display serif:** Instrument Serif, Cormorant Garamond or another restrained editorial serif for large headlines and selected section headings.
- **Body sans:** Geist, Manrope or a similarly clean contemporary sans for readable UI and paragraph copy.
- **Mono accent:** IBM Plex Mono or Geist Mono for small labels, project metadata and technical tags.

Avoid using the display serif for long body copy. Keep body text comfortably readable and use font weights, size, whitespace and line length to create hierarchy rather than excessive decoration. Prefer `next/font` or self-hosted font assets to avoid render-blocking external font requests.

### Layout principles

- Desktop content max width: approximately 1,280–1,360px.
- Desktop grid: 12 columns with generous gutters.
- Mobile side padding: 20–24px; desktop side padding: 40–64px depending on width.
- Strong alignment and deliberate asymmetry; do not make every section a centred stack of cards.
- Use thin rules, small section indices, generous negative space and selective image overlap.
- Project imagery should be real product screenshots, diagrams or authored art direction. Do not use random stock photos of code, servers or people.
- Dark surfaces are permitted for product screenshots and selected project panels, but the overall page should remain light/editorial.

### Photography and cultural direction

Use authentic owner/product imagery where available. Cultural cues should be specific and tasteful, not decorative shorthand. Explore texture, material, architecture, editorial portraiture and subtle Nigerian visual context only when it has a genuine relationship to the owner's identity or work. Do not add generic Adinkra patterns, random Ankara textures or unrelated cultural motifs just to signal African identity.

---

## 4. Information architecture and content order

Recommended single-page structure:

1. Header/navigation
2. Hero / introduction
3. Selected work
4. How I think / engineering approach
5. Experience and selected background
6. Beyond the code: entrepreneurship and research
7. Impact & milestones
8. Contact / footer

The navigation should use these anchors: **Home, Work, About, Thinking, Beyond, Contact**. The navigation may collapse to a compact mobile menu. GitHub, LinkedIn and X should remain available from the header on desktop and from the mobile menu/footer on mobile.

### 4.1 Header

- Compact wordmark/name lock-up: `Anuoluwa S. Adebayo` with `aka Unnamed` as a quiet secondary label.
- Navigation links for the sections above.
- Social icons for GitHub, LinkedIn and X, each with accessible text labels.
- One high-contrast `Let's talk` action linking to the contact section or email.
- Sticky or subtly fixed after the initial hero threshold; do not add a bulky navigation bar.

### 4.2 Hero

**Suggested headline:**

> I build thoughtful software for ambitious ideas.

Supporting copy:

> Software engineer working across frontend experiences, full-stack systems and emerging technologies. I turn complex ideas into useful, well-crafted products.

Role line:

> Software Engineer · Full-stack · Solana / Web3

Primary action: `Explore selected work`  
Secondary action: `Get in touch`

Keep this copy editable in the content configuration. Do not make up a claim such as “award-winning”, “world-class” or “10x engineer”.

Hero composition:
- Strong headline and concise intro on the left/upper-left.
- Editorial image or abstract composition on the opposite side, with generous negative space.
- The mascot appears small (see section 6), running across a fine SVG path/curve or moving between a few carefully arranged 2D objects.
- Add subtle code/interface fragments only if they help communicate the work; never let them compete with the text.
- A small location/status note may say `Based in Nigeria · Working globally` if the owner confirms this remains accurate.
- Keep the first screen useful before the 3D model finishes loading.

### 4.3 Selected work

The work section should communicate breadth through a small number of strong case studies, not a wall of uniform cards.

Recommended homepage selection:

1. **Herald Protocol** — flagship product/founder story; privacy-preserving Web3 notification infrastructure.
2. **Chatter** — frontend experience and interaction craftsmanship; social-commerce/fintech communication product.
3. **FutoNav** — offline-first mobile product and user-centred navigation experience.
4. **Loan Eligibility System** or **Trading Analytics Dashboard** — choose based on which has the strongest screenshots and demonstrable engineering artefacts.

Keep **Solguard** and **Solana Stablecoin Standard** as strong secondary technical case studies. The full project archive can include the remaining work after role, project status, permission and public-link checks.

Each project card must show:
- Project name and concise one-line purpose.
- Owner's role (Founder, Author, Contributor, Frontend Developer, Backend Developer, etc.) accurately.
- Status only when confirmed (Released, In progress, Prototype, Bounty submission, Private/Unavailable).
- 2–4 relevant technologies, not an exhaustive stack dump.
- A real screenshot, diagram or approved visual asset.
- `Read case study` and, only where public and approved, `Live project` / `Repository` links.

A case study should include: problem/context, role and scope, constraints, approach, technical decisions, screenshots/diagrams, what was delivered, lessons and links. Quantified outcomes must be sourced. If no outcome data exists, explain the technical result without inventing business impact.

### 4.4 How I think

Show engineering judgement, not a list of soft-skill clichés. Use concise examples:
- translating ambiguous requirements into a clear system;
- deciding how frontend state, APIs and data models fit together;
- balancing UX, performance, security and maintainability;
- prototyping and validating technical assumptions;
- documenting trade-offs and building for real users.

Possible visual treatment: an editorial workspace/product image with a restrained architecture sketch, annotated code fragment or layered diagram. Do not build a fake terminal that pretends to run commands.

### 4.5 Experience / background

Use a compressed timeline or selected experience blocks. The current portfolio lists:
- Founder & CEO, Herald Protocol (February 2026–present, as shown on the public portfolio).
- Backend Developer, BunchBay (May 2025–March 2026, as shown on the public portfolio).
- Frontend Developer, Petit (August 2024–February 2025).
- Frontend Developer Intern, Agumwami Enterprise (January–March 2024).
- Community Manager, Blocksultancy (March–October 2023).

Verify current titles and dates with the owner before publishing. Do not repeat self-reported percentage improvements from the existing portfolio (e.g. “skills increased by 80%”); these are not meaningful evidence of impact without a defined measurement method.

### 4.6 Beyond the code: entrepreneurship and research

This section should broaden the story without diluting the developer-first identity.

**Entrepreneurship:** use Herald Protocol as the clearest founder example. Explain the problem, why it matters, what the owner leads and the product's current stage. Other founder/venture work may be added only after owner approval and accurate role/status confirmation.

**Research & experimentation:** show actual technical investigations, experiments, research notes or model work. The current portfolio contains the Loan Eligibility System project (XGBoost model exported to ONNX, Rust inference engine, NestJS orchestration and SHAP explanations). This is a credible research/engineering crossover case study, but do not describe it as peer-reviewed research or a publication unless that is true.

No publication count or research-output count is currently verified from the public portfolio. Do not invent one. A `Research notes` or `Experiments` link can be added when there are real public artefacts.

---

## 5. Responsive layout specification

Design and test at these baseline viewports:
- Large desktop: 1440 × 900.
- Standard laptop: 1280 × 800.
- Tablet: 768 × 1024.
- Mobile: 390 × 844 and 360 × 800.

### Desktop (≥ 1024px)

- Header is horizontal and compact.
- Hero is an editorial split composition with large headline, short copy and mascot/visual composition.
- Project section uses an asymmetrical editorial grid; use one wide/large feature and smaller companion projects rather than six identical cards.
- Case study sections can use side-by-side text and imagery, sticky media only when it improves comprehension.
- Mascot can follow an SVG path between section anchors, occasionally overlapping empty space or the edge of a project visual.
- Metrics use a 3- or 4-column grid with clear labels and source/definition available on click or in a small caption.
- Contact section can use a large closing headline plus a contact panel/form.

### Tablet (768–1023px)

- Reduce headline scale and spacing before changing the composition entirely.
- Use two-column project grid where content remains legible; otherwise stack.
- Reduce decorative 3D movement and avoid long pinned sequences.
- Keep nav usable; switch to compact menu only when the available width requires it.

### Mobile (≤ 767px)

- Keep the same editorial identity, but recompose rather than shrink desktop.
- Use a single-column reading order. Hero copy appears before supporting visual/mascot path.
- Keep the mascot small (approximately 40–52px visible height) and avoid placing it over important text or buttons.
- Simplify its route to a few vertical/diagonal transitions near section boundaries; do not force it across the entire viewport.
- Avoid long pinned scroll sections, horizontal scrolling, scroll-jacking and complex camera movement.
- Cards stack in a consistent order with legible images and concise copy.
- Metrics may use a 2-column grid where width permits, otherwise a vertical list.
- Contact controls must be large enough for touch and not rely on hover.
- On low-power devices, WebGL failure, data saver or reduced-motion settings, use a static image or lightweight animated fallback.

### Responsive interaction rules

Use `gsap.matchMedia()` (or equivalent media-query scoping) to define desktop, tablet and mobile animation variants. Every animation setup must have cleanup and revert correctly when breakpoints change. Do not maintain separate uncontrolled copies of the same animation state.

---

## 6. Mascot: asset requirements and animation storyboard

### Core direction

A **small, high-quality 3D chibi version of the owner** is the recurring visual signature. The visitor should notice it after noticing the headline, not before. It should be similar in visual prominence to the small moving ball in the reference portfolio, not the oversized character in the early concept mockup.

Target visible size:
- Desktop: about 56–76px high in normal travel states; no more than about 90px for a brief jump/landing emphasis.
- Mobile: about 40–52px high.
- The render container may be larger for framing/shadows, but the visible character itself remains small.

Use the cartoon version/mascot already present in the current portfolio or source repository as the source of truth. First inspect `public/`, media assets and existing source components in the current repository. Preserve recognisable features and clothing. Do not invent facial details, skin tone, hairstyle, outfit or accessories if the source asset is unavailable. If a production-ready 3D model does not exist, create a modelling brief based on the existing mascot and request the required source image(s) from the owner before committing to facial design.

### Required 3D asset

Preferred deliverable: a rigged `.glb` model with named animation clips:
- `Idle`
- `Run`
- `Jump`
- `Land`
- `Slide` (optional, only if it fits the visual path)
- `Inspect` / `LookAround`
- `Wave` (optional for contact/final scene)

Model guidance:
- Stylised, clean, premium chibi character; friendly but not childish.
- Strong silhouette at small display size.
- No overly complex cloth/hair simulation.
- Keep material count and texture sizes low.
- Use glTF compression (Meshopt or Draco where appropriate) and KTX2/Basis textures if texture-heavy.
- Target a light model payload; optimise until the model has no noticeable effect on initial page loading. Record actual GLB size in the implementation report.
- The model must be legible at the intended 40–76px visible size. Do not spend triangles or textures on details that cannot be seen.

### Scroll animation storyboard

The character is a guide, not a player avatar. It moves in response to scroll progress and a few genuine interaction events. The user remains in control of normal page scrolling.

| Beat | Trigger / section | Character behaviour | 2D/3D interaction | Motion intensity |
|---|---|---|---|---|
| 0. Arrival | Initial hero load | Starts in a small idle pose near the visual path; a subtle breathing/weight shift only | Path draws in as a thin SVG stroke; hero type remains dominant | Low |
| 1. Set off | User scrolls through hero | Transitions Idle → Run and travels along a short curved path toward the work section | Crosses behind/around a small editorial label or image edge; never covers the headline/CTA | Medium |
| 2. First work encounter | Selected Work enters viewport | Briefly slows, turns head or gestures toward the first featured project | Project image/card receives a restrained border/lighting/underline response; no fake 3D card explosion | Low |
| 3. Transition | User moves between project features | Small hop/jump to the next point, then a soft landing | A thin SVG line/path links the sections; project imagery can slide/crop in 2D | Medium, short |
| 4. Thinking | Engineering approach section | Changes to Inspect / LookAround, pauses beside a technical diagram | Small nodes/lines in a real architecture illustration draw in; the character points/looks but does not block labels | Low |
| 5. Beyond | Entrepreneurship/research section | Continues at a walk/run, then pauses | Passes near a founder/research image or annotated project artefact | Low |
| 6. Impact | Metrics section | Runs along a short baseline and settles beside the metrics | Metric values count up once; mascot stops and looks toward the impact figures | Low |
| 7. Contact | Final CTA | Small landing/idle/wave pose near the contact area | Contact links and email action receive focus/hover affordances; character does not intercept clicks | Very low |

### Motion rules

- Character movement must be tied to scroll progress (scrubbed or mapped to section progress), not merely triggered as a one-off reveal.
- Use short, intentional actions. The character should not run continuously while the page is idle.
- Direction changes must feel physically plausible: anticipation, movement, landing and recovery should have clear timing.
- Use subtle rotations/tilts and a restrained shadow to give depth.
- The character may react to a project card hover/focus with a small glance/turn only when this does not fight the scroll timeline.
- Avoid overlapping independent timelines that make the mascot jump or flicker.
- A small visual path may be drawn in SVG/CSS and layered with the character. It should not become a giant rollercoaster or dominate the layout.
- Ensure the character is hidden or repositioned at the correct times so it never obscures headings, copy, links, forms or metric values.
- Provide a skip/disable motion option if the overall experience includes a noticeable intro sequence.

### Reduced-motion and fallback

When `prefers-reduced-motion: reduce` is active:
- Disable scroll-scrubbed mascot travel and nonessential parallax.
- Show a static mascot illustration/model render at one deliberate location.
- Keep all content and navigation fully available.
- Use immediate, non-motion state changes for any interaction feedback.

If WebGL is unavailable or the model fails to load, render the existing 2D mascot image or a poster frame. A failed 3D load must never leave an empty hole or block the page.

---

## 7. Project content inventory

The current public portfolio lists **17 project entries**. This is a count of items currently documented on the site, not a claim that all 17 are shipped, public or production products.

### Recommended featured projects

#### 1. Herald Protocol
- **Current listed role:** Founder / CEO.
- **Current portfolio description:** Privacy-preserving notification infrastructure for Web3/DeFi. The portfolio describes encrypted identity registries, AWS Nitro Enclave decryption and ZK-compressed delivery receipts via Light Protocol.
- **Portfolio also claims:** a nine-repository ecosystem spanning Solana Anchor programs, NestJS gateways, Next.js dashboards and published TypeScript SDKs. Verify current repo count and npm package links before publishing this number.
- **Suggested card copy:** `Privacy-preserving notification infrastructure for Web3.`
- **Showcase angle:** product thinking + frontend portal/dashboard + backend gateway + Solana program + secure infrastructure.
- **Must verify:** product status, public URLs, exact owner contribution, which parts are live/demo/prototype and whether architecture can be disclosed.

#### 2. Chatter
- **Current listed role:** Contributor on the portfolio; the LinkedIn profile describes building the Chatter landing page.
- **Known public description:** marketing site for a business communication/social-commerce product; the LinkedIn summary mentions Next.js, Tailwind CSS and Framer Motion, with Agentic Checkout/payment interface storytelling.
- **Suggested card copy:** `A conversion-focused web experience for social commerce.`
- **Showcase angle:** frontend craft, responsive composition, motion and UI states.
- **Must verify:** exact project URL, owner contribution and permission to show screenshots/metrics.

#### 3. FutoNav
- **Current listed role:** Author.
- **Current portfolio description:** offline-first campus navigation system for FUTO, built with Expo/React Native, turn-by-turn directions, fuzzy search, delta sync and SQLite caching.
- **Suggested card copy:** `Offline-first campus navigation designed for unreliable connectivity.`
- **Showcase angle:** mobile UX, local-first data, navigation states and resilience.
- **Must verify:** whether it was released to users, exact feature completeness, screenshots and current repository/live link.

#### 4. Loan Eligibility System
- **Current listed role:** Author; status currently shown as done.
- **Current portfolio description:** loan eligibility decision service using XGBoost in Python, exported to ONNX; Rust inference engine; NestJS API gateway; SHAP explanations.
- **Suggested card copy:** `An explainable ML decision service with a Rust inference layer.`
- **Showcase angle:** research/experimentation + backend engineering + explainability.
- **Must verify:** dataset provenance, evaluation metrics, limitations, demo availability and whether results can be disclosed. Do not claim production use or regulatory compliance beyond what can be evidenced.

### Strong secondary projects

#### Solguard
- **Current listed role:** Author; described as a bounty submission.
- **Description:** Solana bundle intelligence stack monitoring the network, submitting Jito bundles in valid leader windows, dynamically pricing tips, and using retry/failure-classification logic.
- **Suggested copy:** `A Solana bundle intelligence prototype for timing, submission and transaction diagnostics.`
- **Must verify:** what actually shipped, whether AI-driven elements are implemented, repo/demo links and permission to disclose design details.

#### Solana Stablecoin Standard
- **Current listed role:** Contributor; described as a bounty submission.
- **Description:** Token-2022 toolkit with smart contracts, CLI, backend API, frontend dashboard, TypeScript SDK and terminal UI.
- **Suggested copy:** `A developer toolkit for issuing and managing Token-2022 stablecoins on Solana.`
- **Must verify:** precise contribution, public repo, ownership attribution and project status.

#### Trading Analytics Dashboard
- **Current listed role:** Author; described as a bounty submission.
- **Description:** Solana trader analytics with PnL, equity curves, journal functionality and AI-assisted performance insights. The public repository README describes a Next.js App Router architecture and demo mode.
- **Suggested copy:** `A data-rich trading analytics workspace for Solana traders.`
- **Showcase angle:** dashboards, charts, interaction design, complex data presentation.
- **Must verify:** current live demo, whether the AI insight feature is connected, and what is functional versus demo data.

### Other entries currently on the portfolio

These entries may appear in a secondary archive after checking current status, privacy and attribution:
- Agile PM — agile project management with Kanban, sprint management and planning/analytics visualisations.
- SentryShield — Web3 wallet security monitoring with Solana wallet connection and Civic identity verification.
- E2E Chat — encrypted real-time chat backend using NestJS and Socket.IO.
- ASICT Election App — student election voting platform; currently marked Private.
- Slipdeck — contract/invoice management toolkit; currently marked Private.
- Harbor — Web3 marketplace frontend contribution.
- ARK Platform — multi-chain stablecoin frontend contribution.
- Paragon — admin platform; backend API/database contribution.
- Music Minds — NestJS/Prisma/PostgreSQL backend API.
- The Beast Within — digital comic reader with authentication and Cloudinary-optimised images.

### Portfolio content clean-up requirements

- The current site marks many different projects as `ongoing`; verify each status and replace with precise labels or remove status labels.
- Do not surface projects marked `Private` in public cards unless the owner explicitly approves a sanitised case study.
- Remove the current repeated placeholder testimonials (generic `Jack`, `Jill`, `John` quotes). Only add real testimonials with verified names, roles, permission and exact approved wording.
- Remove self-reported percentage claims such as `skills increased by 80%` or `100% best coding practices` unless there is a defensible measurement and context.
- No project should be described as production/live unless there is a currently working public product or owner confirmation.

---

## 8. Impact & metrics section

Place **Impact & Milestones** near the bottom, immediately before the final contact area. It is a proof section, not a vanity-statistics strip.

### Verified baseline as of 29 December 2026

| Candidate metric | Verified value | Definition / caveat | Publish? |
|---|---:|---|---|
| Public GitHub repositories | 60 | GitHub profile currently displays 60 repositories for `unnamed-lab`. | Yes, after same-day recheck |
| GitHub followers | 34 | Current public GitHub profile count. | Optional; social proof, not a core engineering metric |
| Projects documented on current portfolio | 17 | Count of project entries currently listed on the portfolio; not all are shipped. | Yes, label `projects documented` or `projects featured`, not `projects shipped` |
| GitHub stars earned by owner's repositories | Not yet calculated | The profile's `56 Stars` tab is repositories the owner has starred, not stars received by their own repositories. | No, calculate first |
| Years of software engineering experience | Needs owner confirmation | Current portfolio says `over 4 years`, but role dates and what counts as software engineering should be reconciled. | No, until confirmed |
| Products/ventures founded | At least one founder-led project listed: Herald Protocol | Current portfolio lists Founder & CEO, Herald Protocol. Do not convert this to a count of launched companies without confirmation. | Prefer founder proof card over a number |
| Research publications/outputs | Not verified | Current portfolio does not list peer-reviewed/publication counts. | No numeric metric until documented |
| Research experiments | Not verified | Define what counts as a completed experiment before counting. | No numeric metric until documented |

### Recommended first-release metric composition

Use 3–4 strong metrics only. A reasonable initial set after a fresh verification pass:
- `60` public repositories (GitHub profile count; recheck at build time).
- `17` projects documented (portfolio inventory count; label honestly).
- `X` GitHub stars across original public repositories (calculate through API; exclude forks and record the definition).
- `4+` years of software engineering only if owner confirms the start date and wording.

Do not force an entrepreneurship or research number just to make a symmetrical grid. Pair the numerical metrics with two proof cards:
- **Founder:** Herald Protocol — Founder & CEO.
- **Research / applied experimentation:** Loan Eligibility System — XGBoost → ONNX → Rust inference → NestJS orchestration.

If the owner later supplies verified venture outcomes, publication links, benchmark reports, experiments or users served, add these as new metrics with source notes.

### GitHub metrics verification procedure

The implementation agent must run a fresh API check before adding GitHub-derived values to the site. Do not use the `Stars` tab count from the profile as earned stars.

Example GitHub CLI verification:

```bash
# Profile-level public counts

gh api users/unnamed-lab --jq '{public_repos, followers, following, created_at}'

# List original public repositories and their stars/forks.
# Sum the rows emitted by --paginate; do not include forks in the "original repo stars" metric.
gh api --paginate 'users/unnamed-lab/repos?per_page=100&type=owner' \
  --jq '.[] | select(.fork == false) | [.full_name, .stargazers_count, .forks_count] | @tsv' \
  | awk -F '\t' '{repos += 1; stars += $2; forks += $3} END {printf "original_public_repos=%d\ntotal_stars=%d\ntotal_forks=%d\n", repos, stars, forks}'
```

Store the verified result in the content data with:
- exact value;
- source URL/API endpoint;
- metric definition (e.g. stars across original public repositories, forks excluded);
- `verifiedAt` date/time;
- refresh rule (manual recheck before a public release or a scheduled server-side refresh).

Do not call the GitHub API directly from the browser for every visitor. Avoid displaying fake loading counters while waiting for metrics. Render the value immediately and animate only its visual count-up.

### Metric presentation

- Large editorial numerals with concise labels.
- A brief definition/source caption for any metric whose meaning could be misread.
- Count-up animation only on first entry into viewport; no looping counters.
- Respect reduced-motion; values remain visible without animation.
- Each stat can link to its source (GitHub profile/repository or the relevant case study).

---

## 9. Contact and social system

Contact must be fully functional, not decorative.

### Confirmed public social destinations

- GitHub: https://github.com/unnamed-lab
- LinkedIn: https://www.linkedin.com/in/mradebayo2018
- X/Twitter: current GitHub profile currently lists `@unnamedcodes` (use the verified current profile URL; reconcile older `@unnamed_labs` references before launch).

Do not add Instagram or other social icons unless the owner confirms the exact account URL. The current portfolio footer and GitHub profile do not provide a verified public email address, so the implementation must use a configuration placeholder until the owner supplies the intended contact email.

### Contact UI

- Large, direct closing headline, e.g. `Have something worth building? Let's talk.`
- One prominent email action (`mailto:`), plus a copy-email action with visible success feedback.
- Functional form with `Name`, `Email`, `What would you like to discuss?` (select: Work opportunity, Project collaboration, Product/consulting enquiry, Research collaboration, Other), and `Message`.
- Clear validation and submission/success/error states.
- Social links for GitHub, LinkedIn and X, with accessible labels.
- Keep a résumé download link available in the header or contact/footer.

### Contact backend recommendation

Use a small Next.js Route Handler (`app/api/contact/route.ts`) with server-side validation and an email delivery provider such as Resend. Keep provider credentials server-only.

Environment variables (names may be adapted to the chosen provider):

```env
RESEND_API_KEY=
CONTACT_TO_EMAIL=
CONTACT_FROM_EMAIL=
NEXT_PUBLIC_CONTACT_EMAIL=
```

Requirements:
- Validate and trim all inputs server-side (e.g. Zod).
- Add rate limiting and a honeypot; optionally add Turnstile if abuse appears.
- Enforce sensible message length and reject unexpected payloads.
- Do not expose provider keys or internal error details to the browser.
- Return a clear success response only after the email provider accepts the message.
- Add a mailto fallback if the endpoint/provider is unavailable.
- Do not silently save personal messages to a database unless the owner explicitly wants storage and has a privacy notice.

---

## 10. Technical architecture

### Current repository baseline (verified from public source)

The existing `unnamed-lab/portfolio-website` repository currently uses:
- Next.js `14.2.3`.
- React `^18`.
- Tailwind CSS `^3.4.3`.
- Framer Motion `^11.2.10`.
- Node engine `22.x`.
- Vercel Analytics and Speed Insights.

Next.js 14 is no longer a supported release line. Upgrade rather than extending the current unsupported baseline.

### Recommended target

- **Next.js:** latest stable 16.x release at implementation time, using the App Router. At the date of this specification, official docs show 16.5.3 and Next.js 16 is the Active LTS line.
- **React:** React 19-compatible version managed by the selected Next.js release.
- **3D:** Three.js + React Three Fiber stable v9 (compatible with React 19) + `@react-three/drei` stable version compatible with R3F v9.
- **Animation:** GSAP + ScrollTrigger; use `@gsap/react` / `useGSAP` for scoped setup and cleanup. Use `gsap.matchMedia()` for responsive and reduced-motion variants.
- **Styling:** retain Tailwind if useful, but establish a proper design token layer using CSS variables. Do not introduce a second styling system without a reason.
- **Forms:** Zod validation in Route Handler; Resend or another owner-approved email provider.
- **Testing:** Playwright E2E/visual checks, axe or equivalent automated accessibility checks, unit tests for metric/content utilities.

Do not adopt React Three Fiber v10 while its docs still label it beta/alpha. Pair R3F v9 with React 19. Confirm exact compatible package versions before installing.

### Rendering architecture

Use a hybrid rendering model:

- Page structure, copy, project cards, case-study content, metrics and navigation are semantic HTML rendered by Next.js.
- Keep most of the page as Server Components where practical.
- Isolate the 3D mascot, animation controller and interactive UI into small Client Components.
- Load the Three.js/R3F bundle and model lazily; the page must render usefully before the 3D scene is ready.
- Use a transparent, non-interactive R3F canvas/container for the mascot. Set `pointer-events: none` on the decorative canvas so it never blocks links or forms.
- Prefer one small travelling mascot render surface over a full-screen, always-running 3D world.
- The mascot should be positioned with a single motion controller driven by scroll progress and measured section anchors. Use GSAP ScrollTrigger for the scroll timeline and feed position/action changes to the 3D model via refs; do not call React state setters on every animation frame.
- Keep CSS/SVG paths and HTML section layouts as the source of truth for page structure. 3D is a decorative/interacting layer.

### Suggested component/file organisation

Adapt to the actual existing repository rather than forcing this exact structure, but preserve separation of concerns:

```text
src/
  app/
    layout.tsx
    page.tsx
    api/
      contact/
        route.ts
  components/
    layout/
      site-header.tsx
      site-footer.tsx
      section-shell.tsx
    sections/
      hero-section.tsx
      selected-work-section.tsx
      thinking-section.tsx
      experience-section.tsx
      beyond-section.tsx
      impact-section.tsx
      contact-section.tsx
    mascot/
      mascot-journey.tsx
      mascot-canvas.tsx
      mascot-model.tsx
      mascot-fallback.tsx
      mascot-motion-controller.ts
    projects/
      project-card.tsx
      project-case-study.tsx
    ui/
      button.tsx
      social-links.tsx
      copy-email-button.tsx
      contact-form.tsx
  content/
    profile.ts
    projects.ts
    experience.ts
    metrics.ts
  lib/
    contact-schema.ts
    github-metrics.ts
    motion-preferences.ts
  public/
    models/
      mascot.glb
    images/
      projects/
      portraits/
      og/
```

### Animation implementation rules

- Use GSAP ScrollTrigger for scroll-linked movement and a small amount of section choreography.
- Use `gsap.matchMedia()` to scope desktop, mobile and `(prefers-reduced-motion: reduce)` behaviours.
- Use `useGSAP`/GSAP context cleanup. Kill/revert all ScrollTriggers and tweens on unmount and breakpoint changes.
- Trigger a safe `ScrollTrigger.refresh()` after fonts, major image dimensions or asynchronously loaded layout assets are settled where necessary.
- Use `scrub` for scroll-linked travel. Avoid a set of unrelated `onEnter` transitions pretending to be scroll-driven movement.
- Keep DOM animations and 3D model updates coordinated through one timeline/progress model. Do not run a GSAP tween and an R3F animation mixer that both control the same transform independently.
- Do not animate large layout properties (top/left/width/height) continuously when transform/opacity will do.
- Do not add smooth-scroll libraries by default. Native scrolling with well-designed ScrollTrigger choreography is preferred. Add a smooth-scroll dependency only if a measured interaction problem justifies it and it remains compatible with keyboard, touch and reduced motion.

### 3D performance requirements

- Aim for on-demand rendering while the mascot is idle (`frameloop="demand"` where suitable); explicitly invalidate/request frames during scroll movement and short model animations.
- Limit device pixel ratio; suggested desktop ceiling 1.5 and mobile ceiling 1.0–1.25, then tune on real devices.
- No expensive post-processing by default. Avoid bloom, depth of field, SSAO and large particle systems unless a measured visual need justifies their cost.
- Reuse geometries/materials where practical.
- Lazy-load the GLB and keep a static fallback image available.
- Respect `prefers-reduced-motion` and WebGL availability.
- Test on a mid-range Android phone and a typical laptop, not only a high-end development machine.
- Track the model payload, JS bundle size and actual LCP/INP/CLS. Do not let the mascot delay first meaningful content.

### Upgrade approach

Because the existing repository is on Next.js 14.2.3 / React 18, treat the upgrade as its own technical task:
1. Inspect current routes, components, Tailwind configuration, Vercel settings and lockfile.
2. Create a feature branch and commit a clean baseline.
3. Upgrade Next.js to the latest stable supported 16.x patch and align React/React DOM/types.
4. Run the existing build/lint/typecheck and fix migration issues before adding 3D.
5. Upgrade or remove outdated dependencies only when required; avoid unrelated rewrites.
6. Add R3F v9 + compatible Three.js/Drei and GSAP/ScrollTrigger.
7. Implement the page with semantic/static content first, then add the mascot as a progressively enhanced layer.
8. Add form delivery and metric verification after the core page is stable.

---

## 11. Accessibility, SEO and quality requirements

### Accessibility

- Semantic landmarks: `header`, `nav`, `main`, `section`, `footer`.
- Exactly one descriptive H1; headings follow a logical hierarchy.
- All links/buttons work with keyboard and have visible focus states.
- Social icon links have accessible names.
- Contact form fields have explicit labels, errors are associated with inputs, and success/error states are announced.
- Decorative canvas/SVG is hidden from assistive technology; it must not duplicate spoken content.
- Preserve contrast for body text and small metadata.
- Honour `prefers-reduced-motion` and offer a clear reduced-motion behaviour.
- Do not communicate key information using colour or animation alone.

### SEO and sharing

- Set an accurate title and description for Anuoluwa S. Adebayo / Unnamed.
- Add canonical URL, Open Graph and Twitter/X metadata with a custom OG image.
- Add a favicon and web app icons consistent with the identity.
- Use descriptive project titles and shareable case-study routes if the implementation includes them.
- Add JSON-LD Person schema only for accurate, public professional details.
- Ensure project links are real and use appropriate `rel` attributes for external links.

### Performance / Core Web Vitals

Targets for production testing:
- LCP ≤ 2.5s on representative mobile/desktop test conditions.
- INP ≤ 200ms.
- CLS ≤ 0.1.
- Avoid large initial JS payloads; dynamically import R3F and the 3D asset.
- Reserve image/model layout space to avoid layout shifts.
- Use responsive image sizes and modern formats; prioritise hero/product images appropriately.
- No console errors, hydration warnings, repeated ScrollTrigger instances or WebGL context leaks.

### Browser/support checks

Test the latest stable Chrome, Firefox and Safari desktop, plus Safari iOS and Chrome Android. Add checks for no-WebGL and reduced-motion scenarios.

---

## 12. Analytics and measurement

Keep analytics privacy-conscious and minimal. The existing repository already includes Vercel Analytics and Speed Insights; inspect current setup and retain them only if correctly configured.

Useful events:
- `project_open` (project slug, not personal data).
- `resume_download`.
- `contact_form_submit` (success/failure only; do not send message text or personal details to analytics).
- `email_click`.
- `social_click` (platform).

Do not track keystrokes, full contact-form contents or sensitive information. Analytics must not be a dependency for core navigation/contact functionality.

---

## 13. Delivery phases and required outputs

### Phase 0 — Repository and content audit

- Inspect the current repo and live deployment.
- Inventory existing mascot/cartoon assets and project screenshots.
- Document current route/component structure and identify deprecated dependencies.
- Confirm all social links, email address, résumé file and project URLs.
- Verify each project's role, public/private status and current stage.
- Verify metrics through GitHub API and owner confirmation.

**Output:** `docs/portfolio-audit.md` with evidence, open questions and risks.

### Phase 1 — Design foundation

- Define colour, typography, spacing, grid, border, button and card tokens.
- Build responsive static page structure without 3D.
- Implement header, hero, work cards, narrative sections, metrics and contact layout.
- Use the approved concept imagery only as a direction, not as production website screenshots.

**Output:** complete responsive static design shell with real content and functioning navigation.

### Phase 2 — Mascot asset and choreography

- Locate and assess existing mascot source asset.
- If a GLB exists, validate the rig/clips and optimise it.
- If no GLB exists, write a model-production brief and request owner-approved reference imagery; do not invent a replacement likeness.
- Implement scroll-linked travel and the storyboard in section 6.
- Add static fallback and reduced-motion mode.

**Output:** a small, coherent 3D mascot journey that behaves correctly across all breakpoints.

### Phase 3 — Case studies, metrics and contact

- Populate featured projects and the project archive with verified data.
- Implement case study content with genuine screenshots/diagrams.
- Calculate GitHub stars and refresh metric snapshots.
- Implement contact form delivery, spam controls, mailto and copy-email.
- Verify social/profile/resume destinations.

**Output:** all links and contact paths functional; no placeholder stats or fake content.

### Phase 4 — Quality assurance and launch

- Run production build, lint, typecheck, unit tests and Playwright.
- Run visual regression at desktop/tablet/mobile widths.
- Test reduced motion, no-WebGL, slow network, keyboard-only and touch flows.
- Run Lighthouse/PageSpeed and inspect Core Web Vitals.
- Verify metadata, Open Graph preview, favicon, contact delivery and every external link.
- Confirm Vercel production deployment and rollback path.

**Output:** QA report, final screenshots and a production-ready deployment.

---

## 14. Definition of done / acceptance criteria

The redesign is accepted only when all of the following are true:

### Visual
- [ ] The result reads as a premium editorial portfolio, not a game, generic SaaS site or 3D showcase.
- [ ] The content and typography are the primary visual anchors.
- [ ] The mascot remains small and secondary at all breakpoints.
- [ ] Imagery, 2D elements, SVG paths and 3D details feel art-directed as one system.
- [ ] No placeholder testimonials, fake metrics or generic stock-code imagery remain.

### Motion
- [ ] The mascot moves in response to scroll progress through the defined storyboard.
- [ ] The mascot pauses/interacts at meaningful sections and does not run continuously while idle.
- [ ] Motion never hides text, cards, contact controls or metric values.
- [ ] Desktop, tablet and mobile have intentionally different motion behaviours.
- [ ] Reduced-motion and no-WebGL fallbacks work.
- [ ] There is no scroll-jacking or forced long intro.

### Content and proof
- [ ] Every featured project has an accurate role, summary, status and working link where available.
- [ ] Confidential projects are excluded or explicitly approved for sanitised presentation.
- [ ] All quantitative claims have a definition and source.
- [ ] GitHub stars are calculated correctly; the starred-repositories tab is not used as earned stars.
- [ ] Research claims do not imply publication or peer review without evidence.
- [ ] All unresolved facts are documented, not guessed.

### Functionality
- [ ] Header navigation and all CTAs work.
- [ ] GitHub, LinkedIn and X links point to the intended profiles.
- [ ] Email click and copy actions work with success feedback.
- [ ] Contact form sends a real email and has tested validation/error states.
- [ ] Résumé download works.
- [ ] Every case-study/project link is valid or clearly marked unavailable.

### Engineering
- [ ] Next.js is upgraded to a supported stable release.
- [ ] R3F/React/Three versions are compatible and lockfile is committed.
- [ ] 3D is lazy-loaded and does not block page content.
- [ ] No runtime, hydration or console errors remain.
- [ ] Playwright coverage includes key journeys and responsive behaviour.
- [ ] Performance/accessibility checks meet the targets in section 11 or explain any measured exceptions.

---

## 15. Owner inputs still required

The implementation agent should continue with all work that can be done safely, but must keep these items as explicit content/asset blockers rather than inventing them:

1. **Mascot source:** exact current cartoon/mascot image or model file. Inspect repo assets first; request an upload only if the source cannot be found.
2. **Contact email:** the exact address to display and receive form enquiries.
3. **Résumé:** approved latest PDF and whether it should be downloadable from the header/footer.
4. **X profile confirmation:** current GitHub profile lists `@unnamedcodes`, while an older portfolio README references `@unnamed_labs`; confirm the intended public URL.
5. **Instagram:** add only if the owner supplies the exact profile URL.
6. **Project review:** confirm statuses, exact roles, public links and approved screenshots for each featured project.
7. **Experience wording:** confirm whether `4+ years` is still the accurate and preferred claim and what start date it refers to.
8. **Research evidence:** links to public research notes, reports, benchmarks, papers or experiments if these should become a visible research metric.
9. **Entrepreneurship evidence:** any ventures/products beyond Herald Protocol that the owner wants publicly represented, with role and status.

Do not block the entire redesign because these inputs are missing. Implement content configuration with clearly marked pending fields, but do not publish placeholders to production.

---

## 16. Source of truth and research references

### Owner's current public materials
- Current portfolio: https://unnamed-profile.vercel.app/
- Current portfolio source repo: https://github.com/unnamed-lab/portfolio-website
- GitHub profile: https://github.com/unnamed-lab
- LinkedIn: https://www.linkedin.com/in/mradebayo2018
- X handle as currently listed on GitHub profile: `@unnamedcodes`
- Visual reference: https://www.chinonsoobiefule.com/

### Technical references
- Next.js support policy: https://nextjs.org/support-policy
- Next.js App Router: https://nextjs.org/docs/app
- Next.js lazy loading: https://nextjs.org/docs/app/guides/lazy-loading
- React Three Fiber installation/version compatibility: https://r3f.docs.pmnd.rs/getting-started/installation
- React Three Fiber performance guidance: https://r3f.docs.pmnd.rs/advanced/scaling-performance
- GSAP ScrollTrigger: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- GSAP matchMedia: https://gsap.com/docs/v3/GSAP/gsap.matchMedia/
- Three.js WebGLRenderer: https://threejs.org/docs/pages/WebGLRenderer.html

**Important:** All public counts and profile details are snapshots. Recheck them immediately before launch. The website owner is the final authority for personal claims, attribution and confidential project information.
