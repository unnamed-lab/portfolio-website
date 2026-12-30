/**
 * Single source of truth for identity, copy and contact configuration.
 *
 * The contact email was published with the owner's explicit consent on
 * 2026-12-29 (mailto-based contact; no server form backend, no résumé
 * download) and can be overridden via NEXT_PUBLIC_CONTACT_EMAIL.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://unnamed-profile.vercel.app";

export const profile = {
  name: "Anuoluwa S. Adebayo",
  nickname: "Unnamed",
  title: "Software Engineer",
  roleLine: "Software Engineer · Full-Stack · Web, Mobile & APIs",
  intro:
    "I’m Anuoluwa, a full-stack software engineer focused on frontend design and the systems behind it. Right now I’m building Strategy Labs and Inverge.",
  siteUrl,
  /** Public contact address (owner-confirmed 2026-12-29); env can override. */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "adebayo.anuoluwa02@gmail.com",
  socials: {
    github: "https://github.com/unnamed-lab",
    linkedin: "https://www.linkedin.com/in/mradebayo2018",
    x: "https://x.com/unnamedcodes",
  },
} as const;

export type Profile = typeof profile;
