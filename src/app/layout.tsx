import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import localFont from "next/font/local";
import { profile } from "@/content/profile";
import SiteHeader from "@/components/layout/site-header";
import SiteFooter from "@/components/layout/site-footer";
import "./globals.css";

const instrumentSerif = localFont({
  src: [
    { path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  display: "swap",
  adjustFontFallback: "Times New Roman",
  variable: "--font-instrument-serif",
});

export const viewport: Viewport = {
  themeColor: "#f5f1e8",
  colorScheme: "light",
};

const DESCRIPTION =
  "Anuoluwa S. Adebayo (aka Unnamed) builds web interfaces and full-stack products. Explore Strategy Labs, Inverge and selected engineering projects.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: "Anuoluwa S. Adebayo (Unnamed) — Software Engineer",
    template: "%s — Anuoluwa S. Adebayo",
  },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: "/",
    siteName: `${profile.name} (${profile.nickname})`,
    title: "Anuoluwa S. Adebayo (Unnamed) — Software Engineer",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Anuoluwa S. Adebayo (Unnamed) — Software Engineer",
    description: DESCRIPTION,
  },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  alternateName: profile.nickname,
  url: profile.siteUrl,
  jobTitle: profile.title,
  sameAs: [profile.socials.github, profile.socials.linkedin, profile.socials.x],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable} ${instrumentSerif.variable}`}>
      <body id="top">
        <script dangerouslySetInnerHTML={{ __html: `(() => {
          if (location.pathname !== '/' || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          try {
            if (sessionStorage.getItem('portfolio-entrance-seen')) return;
            sessionStorage.setItem('portfolio-entrance-seen', '1');
          } catch { /* Storage can be disabled; the entrance still finishes. */ }
          const root = document.documentElement;
          root.dataset.entranceState = 'loading';
          const finish = () => { root.dataset.entranceState = 'complete'; };
          addEventListener('keydown', finish, { once: true });
          setTimeout(() => { if (root.dataset.entranceState === 'loading' && !root.dataset.entranceHydrated) finish(); }, 4000);
        })();` }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        {process.env.VERCEL && <><Analytics /><SpeedInsights /></>}
      </body>
    </html>
  );
}
