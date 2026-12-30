import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import Reveal from "@/components/motion/reveal";

export function Section({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-24 py-20 md:py-28", className)}>
      <div className="mx-auto w-full max-w-[1360px] px-5 md:px-10">{children}</div>
    </section>
  );
}

export function SectionHeading({
  index,
  title,
  intro,
  tag,
}: {
  index: string;
  title: string;
  intro?: string;
  tag?: string;
}) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <div className="flex items-center gap-4" aria-hidden>
        <span className="font-mono text-xs tracking-[0.2em] text-forest">{index}</span>
        <span data-rule className="h-px flex-1 bg-rule" />
        {tag ? (
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
            {tag}
          </span>
        ) : null}
      </div>
      <h2 data-title className="mt-6 max-w-3xl font-display text-4xl leading-[1.05] text-ink md:text-6xl">
        {title}
      </h2>
      {intro ? (
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
          {intro}
        </p>
      ) : null}
    </Reveal>
  );
}
