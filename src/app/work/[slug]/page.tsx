import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { caseStudies, getCaseStudy } from "@/content/projects";
import { shareDescription, shareImageAlt, shareSiteName, shareTitleForProject } from "@/lib/seo";
import ProjectVisual from "@/components/projects/project-visual";
import Reveal from "@/components/motion/reveal";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams(): Array<{ slug: string }> {
  return caseStudies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getCaseStudy(slug);
  if (!project) return { title: "Project not found" };
  const title = shareTitleForProject(project);
  const description = shareDescription(project.summary);
  const image = {
    url: `/work/${project.slug}/opengraph-image`,
    width: 1200,
    height: 630,
    alt: shareImageAlt(project),
    type: "image/png" as const,
  };
  return {
    title,
    description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "article",
      locale: "en_GB",
      url: `/work/${project.slug}`,
      siteName: shareSiteName(),
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

function SectionBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="font-display text-3xl text-ink md:text-4xl">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getCaseStudy(slug);
  if (!project) notFound();

  const idx = caseStudies.findIndex((p) => p.slug === slug);
  const next = caseStudies[(idx + 1) % caseStudies.length];

  return (
    <main id="main" className="relative">
      <div className="mx-auto w-full max-w-[1360px] px-5 pb-24 pt-10 md:px-10 md:pt-14">
        <Link
          href="/#work"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink/80 underline-offset-4 hover:text-forest hover:underline focus-visible:text-forest focus-visible:underline"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} aria-hidden />
          All work
        </Link>

        <header className="case-intro mt-8 max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-forest">
            {[project.role, project.status].filter(Boolean).join(" · ")}
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] text-ink md:text-7xl">
            {project.title}
          </h1>
          <p className="mt-5 text-xl leading-relaxed text-muted">{project.summary}</p>
        </header>

        <Reveal className="mt-12">
          <ProjectVisual
            kind={project.visual}
            title={project.title}
            media={project.media}
            alt={project.alt}
            className="max-h-[66vh] w-full"
          />
        </Reveal>

        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="border border-rule bg-card p-6 lg:sticky lg:top-24">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                At a glance
              </h2>
              <dl className="mt-5 flex flex-col gap-4 text-[15px]">
                {project.role && <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Role</dt>
                  <dd className="mt-1 font-medium text-ink">{project.role}</dd>
                </div>}
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Status</dt>
                  <dd className="mt-1 font-medium text-ink">{project.status}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Stack</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-rule bg-paper px-2.5 py-1 font-mono text-[11px] text-ink/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </dd>
                </div>
                {project.links.length > 0 ? (
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Links</dt>
                    <dd className="mt-2 flex flex-col gap-2">
                      {project.links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex min-h-11 items-center gap-1.5 font-medium text-forest underline-offset-4 hover:underline focus-visible:underline"
                        >
                          {link.label}
                          <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} aria-hidden />
                        </a>
                      ))}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>
          </aside>

          <div className="flex flex-col gap-14 lg:col-span-8">
            {project.context ? (
              <Reveal>
                <SectionBlock title="The problem">
                  <p className="max-w-2xl text-lg leading-relaxed text-ink/85">
                    {project.context}
                  </p>
                </SectionBlock>
              </Reveal>
            ) : null}

            {project.contribution ? (
              <Reveal>
                <SectionBlock title="My contribution">
                  <ul className="flex max-w-2xl flex-col gap-3">
                    {project.contribution.map((item) => (
                      <li key={item} className="flex gap-3 leading-relaxed text-ink/85">
                        <span className="mt-[9px] size-1.5 shrink-0 bg-forest" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                </SectionBlock>
              </Reveal>
            ) : null}

            {project.decisions ? (
              <Reveal>
                <SectionBlock title="Technical decisions">
                  <ol className="flex max-w-2xl flex-col gap-5">
                    {project.decisions.map((item, i) => (
                      <li key={item} className="leading-relaxed text-ink/85">
                        <span className="font-mono text-xs text-muted">
                          {String(i + 1).padStart(2, "0")} —{" "}
                        </span>
                        {item}
                      </li>
                    ))}
                  </ol>
                </SectionBlock>
              </Reveal>
            ) : null}

            {project.delivered ? (
              <Reveal>
                <SectionBlock title="What was delivered">
                  <ul className="flex max-w-2xl flex-col gap-3">
                    {project.delivered.map((item) => (
                      <li key={item} className="flex gap-3 leading-relaxed text-ink/85">
                        <span className="mt-[9px] size-1.5 shrink-0 bg-forest" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                </SectionBlock>
              </Reveal>
            ) : null}

            {project.limitations ? (
              <Reveal>
                <div className="max-w-2xl border-l-2 border-forest pl-5">
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                    Honest limits
                  </h2>
                  <ul className="mt-3 flex flex-col gap-2">
                    {project.limitations.map((item) => (
                      <li key={item} className="leading-relaxed text-muted">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ) : null}
          </div>
        </div>

        {next ? (
          <nav aria-label="Next case study" className="mt-24 border-t border-rule pt-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              Next case study
            </p>
            <Link
              href={`/work/${next.slug}`}
              className="group mt-3 inline-flex min-h-12 items-center gap-3 font-display text-4xl text-ink underline-offset-4 hover:text-forest hover:underline focus-visible:text-forest focus-visible:underline md:text-5xl"
            >
              {next.title}
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={32}
                className="transition-transform group-hover:translate-x-1.5"
                aria-hidden
              />
            </Link>
          </nav>
        ) : null}
      </div>
    </main>
  );
}
