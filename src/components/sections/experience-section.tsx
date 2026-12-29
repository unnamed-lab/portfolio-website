import { experience } from "@/content/experience";
import { Section, SectionHeading } from "@/components/layout/section-shell";
import Reveal from "@/components/motion/reveal";

export default function ExperienceSection() {
  return (
    <Section id="about" className="border-b border-rule">
      <Reveal>
        <SectionHeading
          index="03"
          title="Experience & background"
          tag="Selected roles"
        />
      </Reveal>

      <ol>
        {experience.map((entry) => (
            <li key={`${entry.organization}-${entry.title}`} className="grid gap-3 border-t border-rule py-7 first:border-t-0 first:pt-0 md:grid-cols-12 md:gap-6 md:py-8">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted md:col-span-3 md:pt-1.5">
                {entry.period}
              </p>
              <div className="md:col-span-6">
                <h3 className="font-display text-2xl leading-snug text-ink md:text-[28px]">
                  {entry.title}{" "}
                  <span className="text-forest">· {entry.organization}</span>
                </h3>
                <p className="mt-2.5 max-w-2xl leading-relaxed text-muted">
                  {entry.description}
                </p>
              </div>
              <div className="md:col-span-3 md:pt-1.5 md:text-right">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  {entry.location}
                </p>
                <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-forest">
                  {entry.kind}
                </p>
              </div>
            </li>
        ))}
      </ol>
    </Section>
  );
}
