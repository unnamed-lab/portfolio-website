import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { profile } from "@/content/profile";
import PortraitAndConcept from "./portrait-and-concept";
import { DecodeText } from "@/components/motion/portfolio-entrance";

export default function HeroSection(): React.JSX.Element {
  return (
    <section id="home" className="relative overflow-hidden">
      <div className="bg-column-lines pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto grid w-full max-w-[1360px] gap-14 px-5 pb-24 pt-14 md:px-10 md:pb-32 md:pt-20 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
            <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-forest md:text-xs">
              <span className="inline-block size-2 bg-forest" aria-hidden />
              {profile.roleLine}
            </p>
            <h1 className="mt-7 font-display text-[15vw] leading-[1.02] text-ink sm:text-6xl lg:text-7xl xl:text-[86px]">
              <DecodeText text="I build" />{" "}
              <em className="text-forest"><DecodeText text="thoughtful" /></em>{" "}
              <DecodeText text="software for ambitious ideas." />
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted md:text-xl">
              <DecodeText text={profile.intro} />
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-forest px-6 py-3 text-base font-medium text-paper transition-colors hover:bg-forest-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                Explore selected work
                <HugeiconsIcon icon={ArrowDown01Icon} size={16} aria-hidden />
              </a>
              <a
                href="#contact"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-ink/25 px-6 py-3 text-base font-medium text-ink transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                Get in touch
                <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden />
              </a>
            </div>

        </div>

        <div className="relative lg:col-span-5">
          <PortraitAndConcept />
        </div>
      </div>
    </section>
  );
}
