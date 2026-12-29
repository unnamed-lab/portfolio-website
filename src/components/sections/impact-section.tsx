import { Section, SectionHeading } from "@/components/layout/section-shell";
import MetricCounter from "@/components/ui/metric-counter";
import { githubMetrics } from "@/content/metrics";
import { profile } from "@/content/profile";

const METRICS = [
  ["Public repositories, including forks", githubMetrics.publicRepos],
  ["Original public repositories", githubMetrics.originals],
  ["Stars on original repositories", githubMetrics.starsOnOriginals],
] as const;

export default function ImpactSection(): React.JSX.Element {
  return (
    <Section id="impact" className="border-b border-rule bg-paper-2/50">
      <SectionHeading index="05" title="Impact & milestones" />
      <dl className="grid gap-8 sm:grid-cols-3">
        {METRICS.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-2">
            <dt className="text-muted">{label}</dt>
            <dd className="order-first font-display text-6xl text-forest md:text-7xl"><MetricCounter value={value} /></dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-sm text-muted">
        <a className="inline-flex min-h-11 items-center text-forest underline underline-offset-4" href={`${profile.socials.github}?tab=repositories`}>GitHub snapshot</a>{" · "}
        <time dateTime={githubMetrics.verifiedAt}>{githubMetrics.verifiedAt.slice(0, 10)}</time>
      </p>
    </Section>
  );
}
