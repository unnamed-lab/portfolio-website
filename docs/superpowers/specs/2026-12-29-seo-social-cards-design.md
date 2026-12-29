# SEO and Social Share Cards Design

## Intent

Make every public portfolio page share correctly on search results, X, LinkedIn, Slack, Discord, and similar link previews. The homepage should introduce Anuoluwa S. Adebayo by name and portrait. Each `/work/[slug]` page should preview as its own case study with its real product screenshot or diagram.

## Current Evidence

- The homepage already has a generated 1200×630 Open Graph image.
- All nine case-study pages have self-referencing canonical URLs.
- All nine case studies currently lack `og:image` and `twitter:image`.
- All nine case studies inherit the homepage Twitter title and description because their metadata does not define a `twitter` object.
- Next.js shallowly replaces nested metadata objects from a child segment, so a case study must define `openGraph` and `twitter` completely rather than assuming root values survive.

## Goals

- Give the homepage and all nine case studies a project-specific 1200×630 social image.
- Give every case study matching project-specific Open Graph and Twitter/X title and description.
- Preserve canonical URLs, article type, locale, site name, and descriptive image alt text.
- Use real portfolio evidence: the existing portrait, four product captures, and five Excalidraw diagram visuals.
- Keep the cards aligned with the existing warm paper, forest green, Instrument Serif, Geist Sans, and Geist Mono system.

## Non-Goals

- No new marketing copy, metrics, roles, dates, or capability claims.
- No change to visible case-study summaries.
- No crawler-targeted hidden content.
- No additional structured-data programme in this pass.
- No deployment, merge, or release claim.

## Chosen Approach

### Homepage card

- 1200×630 PNG.
- Portrait on the right, cropped responsively at generation time.
- Left side contains the role line, `Anuoluwa S. Adebayo`, `aka Unnamed`, and `Software Engineer`.
- A restrained footer line identifies Strategy Labs, Inverge, and engineering case studies.
- No mascot in the share card; the portrait and name are the trust signal the owner selected.

### Case-study cards

- 1200×630 PNG generated for the exact slug.
- Eyebrow contains `CASE STUDY` and the project status when present.
- Main title is the project title.
- Description is the project summary, shortened only for metadata/card display when needed.
- Real visual occupies a framed area on the right: WebP screenshot for screen projects, rasterized SVG diagram for diagram projects.
- Footer contains `Anuoluwa S. Adebayo (Unnamed)` and the configured site host derived from `profile.siteUrl`.
- Long titles such as `Solana Stablecoin Standard` must wrap or scale without clipping.

### Metadata

- Search title: `<Project> case study`, passed through the root title template.
- Open Graph and Twitter titles: `<Project> case study`.
- Description: summary trimmed at a word boundary to at most 160 characters for share/search metadata.
- Open Graph includes `type: article`, `locale: en_GB`, canonical URL, site name, title, description, image URL, dimensions, type, and alt text.
- Twitter includes `summary_large_image`, the same title and description, image, and alt text.
- The existing canonical behaviour remains unchanged.

## Asset Handling

- Use `sharp`, already a project dependency, in the Node.js OG routes to convert each source visual to a PNG data URI before passing it to `next/og`.
- Screenshots use cover cropping inside the visual frame.
- Diagrams use contain fitting on the card background so labels remain legible.
- The homepage portrait is converted and cropped to the portrait frame.
- If a project is not found, the image route falls back to the homepage portrait card rather than emitting a broken image.

## Verification

- Unit-test share title and description helpers for all nine projects.
- Build the production site.
- Inspect rendered metadata for the homepage and all nine case studies; assert exactly one `og:image`, one `twitter:image`, matching project Twitter title/description, canonical URL, dimensions, and alt text.
- Fetch every generated image and verify HTTP 200, PNG content type, and 1200×630 dimensions.
- Visually inspect the homepage card, one screenshot card, the longest-title card, and one diagram card.
- Run lint, typecheck, unit tests, production build, and the existing Playwright suite in an isolated candidate snapshot because the shared checkout contains unrelated uncommitted work.

## Builder Calls

- Use Georgia/serif and monospace fallbacks inside `next/og` unless embedding Instrument Serif proves reliable with the installed font files; do not add a network font dependency for this change.
- Do not create separate Twitter image endpoints unless built HTML shows that Twitter does not receive the Open Graph image.
- Do not stage or commit unrelated working-tree changes.
