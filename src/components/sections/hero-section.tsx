import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { profile } from "@/content/profile";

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
              I build{" "}
              <em className="text-forest">thoughtful</em> software for
              ambitious ideas.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted md:text-xl">
              {profile.intro}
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
          <div className="relative mx-auto max-w-[420px] lg:ml-auto">
            <div
              className="absolute inset-0 translate-x-4 translate-y-4 border border-forest/35"
              aria-hidden
            />
            <figure className="relative rotate-[1.2deg] border border-rule bg-card p-3 shadow-[0_24px_60px_-32px_rgba(16,46,36,0.45)]">
              <Image
                src="/headshot.jpg"
                alt={`Portrait of ${profile.name}`}
                width={840}
                height={1050}
                fetchPriority="high"
                loading="eager"
                sizes="(max-width: 460px) 90vw, 420px"
                className="aspect-[4/5] w-full object-cover"
              />
              <figcaption className="flex items-baseline justify-between px-1 pt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                <span>{profile.name}</span>
                <span>aka {profile.nickname}</span>
              </figcaption>
            </figure>
            <Image
              src="/profile.png"
              alt=""
              aria-hidden
              width={160}
              height={160}
              sizes="(min-width: 768px) 80px, 52px"
              className="mascot-static-hero pointer-events-none absolute -bottom-8 -left-4 hidden w-13 rotate-[-4deg] md:w-20"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
