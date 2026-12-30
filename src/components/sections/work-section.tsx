import Link from "next/link";
import { Section, SectionHeading } from "@/components/layout/section-shell";
import ProjectVisual from "@/components/projects/project-visual";
import Reveal from "@/components/motion/reveal";
import { archiveProjects, featuredProjects, getCaseStudy, secondaryProjects, type CaseStudy } from "@/content/projects";

function ProjectEntry({ project }: { project: CaseStudy }): React.JSX.Element {
  const diagram = project.media === "diagram";
  return (
    <article className="project-entry min-w-0">
      <Reveal>
      <ProjectVisual kind={project.visual} title={project.title} alt={project.alt} media={project.media} />
      <div data-title className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-rule pt-4">
        <h3 className={diagram ? "font-display text-3xl" : "font-display text-4xl md:text-5xl"}>
          <Link className="underline-offset-4 hover:text-forest hover:underline" href={`/work/${project.slug}`}>{project.title}</Link>
        </h3>
        <p className="text-sm text-muted">{project.status}</p>
      </div>
      </Reveal>
      <p className="mt-3 max-w-prose leading-relaxed text-muted">{project.summary}</p>
      <div className="mt-2 flex flex-wrap gap-x-6 text-sm text-forest">
        <Link className="inline-flex min-h-11 items-center font-medium underline underline-offset-4" href={`/work/${project.slug}`} aria-label={`Read case study: ${project.title}`}>Read case study</Link>
        {diagram ? (
          <a className="inline-flex min-h-11 items-center hover:underline" href={`/diagrams/${project.visual}.excalidraw`} download aria-label={`Download Excalidraw source: ${project.title}`}>Excalidraw source</a>
        ) : (
          <a className="inline-flex min-h-11 items-center hover:underline" href={project.links[0].href} aria-label={`Visit site: ${project.title}`}>{project.links[0].label}</a>
        )}
      </div>
    </article>
  );
}

export default function WorkSection(): React.JSX.Element {
  return (
    <Section id="work" className="border-y border-rule">
      <SectionHeading index="01" title="Selected work" intro="Strategy Labs and Inverge are the two startups I’m building. Alongside them are a product site I worked on and a personal project." />
      <div className="grid gap-x-10 gap-y-14 md:grid-cols-2">
        {featuredProjects.map(project => <ProjectEntry key={project.slug} project={project} />)}
      </div>
      <h2 id="technical-work" className="mb-9 mt-20 border-t border-rule pt-10 font-display text-4xl md:text-5xl">Also worth a look</h2>
      <div className="grid gap-10 lg:grid-cols-3">
        {secondaryProjects.map(project => <ProjectEntry key={project.slug} project={project} />)}
      </div>
      <details className="mt-16 border-y border-rule">
        <summary className="cursor-pointer py-5 font-display text-3xl">Project archive</summary>
        <ul>{archiveProjects.map(project => (
          <li key={project.slug} className="border-t border-rule">
            <Link href={getCaseStudy(project.slug) ? `/work/${project.slug}` : project.links[0].href} className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-5 hover:text-forest hover:underline">
              <span className="text-lg font-medium">{project.title}</span>
              <span className="text-sm text-muted">{project.summary}</span>
            </Link>
          </li>
        ))}</ul>
      </details>
    </Section>
  );
}
