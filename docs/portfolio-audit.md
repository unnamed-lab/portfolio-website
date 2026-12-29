# Portfolio Audit — 2026-12-29

Evidence gathered from the repository, the live deployment
(`https://unnamed-profile.vercel.app/`), the GitHub API, and public
repository metadata. Anything not verifiable is listed as an owner
input, not guessed.

## 1. Repository baseline

| Item | Before redesign |
|---|---|
| Branch baseline | `main` @ `9230fbf` ("Update portfolio with 17 projects and rewrite copy") |
| Mascot track (already on feature branch) | `4264c2d`, `b62e9f0`, `573a321` — Blender-built rigged GLB mascot, docs in `docs/mascot-audit.md`, `docs/superpowers/specs/2026-12-29-mascot-3d-design.md` |
| Framework | Next.js 14.2.3 (App Router), React 18.3.1 |
| Styling | Tailwind CSS 3.4.4, PostCSS 8, dark theme, blue `#1ca7ec` accent |
| Animation | Framer Motion 11.2.11 (declared in devDependencies), custom canvas icon cloud |
| Analytics | `@vercel/analytics` 1.4.1, `@vercel/speed-insights` 1.0.12 |
| Tooling | TypeScript 5.5.2, ESLint 8.57 + `eslint-config-next` 14.2.4, Prettier 3.3.2 |
| Runtime | Node `22.x` (installed 22.14.0), pnpm 12.11.2, lockfile format 9.0 |
| Scripts | `dev`, `build`, `start`, `lint` (`next lint`), `prettier`. No tests, no typecheck script |

## 2. Current site behaviour (verified in browser)

- Single page: Hero → About → Work (experience) → Skills → Projects → Reviews, plus footer.
- Floating bottom icon dock navigation; **hidden below `md` with no mobile replacement**.
- `#contact` navigation target **does not exist** (no matching element); no contact form anywhere.
- Hero shows the 2D cartoon mascot (`/profile.png`), biography, social icons (Facebook, Twitter/X, LinkedIn — **GitHub missing from hero**), and a "Download Resume" button that opens an external Google Docs **edit** URL in a new tab.
- 17 project entries (10 `ongoing`, 7 `done`), three bounty items, one featured (Herald), two marked private. No live-preview URLs populated.
- Three placeholder testimonials repeated across two marquees (generic "Jack/Jill/John" copy) — to be removed per spec.
- Experience copy contains unsupported self-reported percentages ("skills increased by 80%", "100% best coding practices", etc.) — to be removed.
- `public/portrait` asset `headshot.png` exists but is unreferenced in the current UI.
- Metadata advertises `/en-UK` and `/en-US` alternates that have no routes. Sitemap lists only `/`.
- Copyright year is computed at build time.

## 3. Assets inventory (`public/`)

| Asset | Size | Status |
|---|---:|---|
| `profile.png` (1200×1200) | 224 KB | Owner's cartoon mascot — source of truth for the 3D model; also the 2D fallback |
| `headshot.png` | 667 KB | Owner portrait photograph — used editorially in the new hero |
| `resume.PDF` | 95 KB | **Stale** (see §6) — not linked in the redesign until replaced |
| `favicon.ico` | 26 KB | Retained |
| `src/app/opengraph-image.jpg` | 118 KB | Old branding ("FULL STACK DEVELOPER / LEARN MORE") — replaced by a generated OG image |
| `models/mascot.glb` | 790,428 bytes | Rigged GLB from `assets/mascot/mascot.blend` via `tools/blender/build_mascot.py`; 9 clips (`Idle, Inspect, Jump, Land, Point, Run, Slide, Walk, Wave`), 49 meshes, 16 materials, no embedded textures |

Sampled mascot colours (from `docs/mascot-audit.md`): skin `#8C5B3F`,
hair `#0E0E0F`, shirt `#52A9C3`, collar/cuffs `#DDEDF0`, trousers
`#302F56`, shoes `#0D0F0F`, iris `#613320`.

## 4. Social destinations (verified)

| Platform | URL | Evidence |
|---|---|---|
| GitHub | https://github.com/unnamed-lab | `gh api users/unnamed-lab` |
| LinkedIn | https://www.linkedin.com/in/mradebayo2018 | Existing portfolio data |
| X | https://x.com/unnamedcodes | GitHub profile `twitter_username` = `unnamedcodes` |
| Facebook | (in old data) | Not in spec's confirmed list — dropped |
| Instagram | — | No confirmed URL — not added |

**Email:** no public address exists in the current source. The redesign
configures it via `NEXT_PUBLIC_CONTACT_EMAIL` / server env vars and
publishes nothing until the owner supplies the exact address.

## 5. GitHub metrics (verified 2026-12-29T10:03Z via GitHub API)

```
gh api users/unnamed-lab
→ public_repos: 60, followers: 34, following: 15, created_at: 2022-02-25, twitter_username: unnamedcodes

gh api 'users/unnamed-lab/repos?per_page=100&type=owner'
  filter: fork == false AND private == false
→ original_public_repos: 46, total_stars (earned): 15, total_forks: 2
```

- The profile "56 Stars" tab counts repositories the owner **starred**, not earned stars. Earned stars = **15** under the definition above.
- Herald Protocol org (`heraldhq-protocol`): exists, **12 public repositories** (old copy claimed nine — updated).

## 6. Résumé

- Bundled `public/resume.PDF` is stale: older frontend/mobile positioning, a since-completed role marked current, newer roles missing.
- The live button opens a Google Docs edit URL, not a download.
- **Decision:** no résumé download is published until the owner supplies an approved current PDF. The stale file is retained in the repo but unlinked; replace `public/resume.PDF` and enable `profile.resumeUrl` when supplied.

## 7. Project link verification (GitHub API, 2026-12-29)

| Project | Repo state | Public link used |
|---|---|---|
| Herald Protocol | Org `heraldhq-protocol`, 12 public repos | Org link |
| Chatter | `ChatterHQ/chatter-landing` **private**, homepage `usechatter.app` | Live site if it verifies; no repo link |
| FutoNav | `unnamed-lab/futonav` public, homepage `futonav-admin.vercel.app` | Repo (+ admin demo if it verifies) |
| Trading Analytics Dashboard | public | Repo |
| Loan Eligibility System | public as `loan-eligibilty-system` (sic — actual repo name) | Repo |
| Solguard | public | Repo |
| Solana Stablecoin Standard | public **fork** | Repo (copy says contributor/bounty) |
| Agile PM | public | Repo |
| SentryShield | public, homepage `sentryshield.vercel.app` | Repo (+ live if it verifies) |
| E2E Chat | **private** repo | No link (described, marked private) |
| ASICT Election App | private project | Private — excluded from public cards |
| Slipdeck | private project | Private — excluded from public cards |
| Harbor | `Harbor2025/Harbor_FE` not found | No link |
| ARK Platform | renamed `ARK-Labzz/stabledotfun-web` (public) | Canonical repo link |
| Paragon | `paragon-admin` **private**, homepage vercel app | No repo link |
| Music Minds | repo not found | No link |
| The Beast Within | **private** repo | No link |

Public inventory rendered by the redesign: 15 entries (7 with case
studies, 8 archive). The "17 projects documented" metric counts the
full inventory including the 2 private projects, with that definition
stated on the page. Statuses are worded precisely (bounty submission,
prototype, in progress) — nothing is labelled live/production without
a verified public URL.

## 8. Issues to fix in the redesign

1. Next.js 14 is unsupported → upgrade to Next 16.x + React 19 (see plan).
2. Broken `#contact`, no mobile navigation, icon-only links without labels.
3. Placeholder testimonials and unsupported percentage claims.
4. Stale résumé + non-download résumé button.
5. Nonexistent language alternates; single-URL sitemap.
6. Framer Motion / clsx / tailwind-merge declared as devDependencies but used at runtime.
7. Unused dependencies (`next-themes`, `react-icon-cloud`).
8. Runtime dependency on external icon CDN in the skill canvas.
9. Hero omits GitHub link.

## 9. Owner decisions and remaining inputs

1. **Contact:** the owner approved the address in `src/content/profile.ts`. Direct email and copy only. No provider credentials are needed.
2. **Résumé:** the old PDF and download were retired at the owner's request.
3. **Project selection:** Strategy Labs and Inverge are the current startup projects. Herald Protocol is a personal Web3/Solana project. SentryShield and private work are excluded. Four public screen captures and six editable scenes are documented in [project previews](project-previews.md).
4. **Confirmation of experience dates/titles** as listed, and whether a "4+ years" claim should be published (currently omitted).
5. **Location line:** omitted pending confirmation.
6. Any **research artefacts** (notes, benchmarks, papers) the owner wants linked; none are claimed meanwhile.
7. Instagram URL, only if the owner wants it listed.
