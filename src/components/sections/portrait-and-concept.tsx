"use client";

import Image from "next/image";
import { useRef } from "react";

import { profile } from "@/content/profile";

export default function PortraitAndConcept(): React.JSX.Element {
  const portraitDialog = useRef<HTMLDialogElement>(null);
  const sketchDialog = useRef<HTMLDialogElement>(null);

  return (
    <div className="relative mx-auto max-w-[420px] lg:ml-auto">
      <div className="absolute inset-0 translate-x-4 translate-y-4 border border-forest/35" aria-hidden />
      <figure className="portrait-card relative rotate-[1.2deg] border border-rule bg-card p-3 shadow-[0_24px_60px_-32px_rgba(16,46,36,0.45)]">
        <button type="button" aria-label="View portrait full size" aria-haspopup="dialog" onClick={() => portraitDialog.current?.showModal()}
          className="portrait-image block w-full cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">
          <Image src="/headshot.jpg" alt={`Portrait of ${profile.name}`} width={840} height={1050} fetchPriority="high" loading="eager"
            sizes="(max-width: 460px) 90vw, 420px" className="aspect-[4/5] w-full object-cover" />
        </button>
        <figcaption className="flex items-baseline justify-between px-1 pt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
          <span>{profile.name}</span><span>aka {profile.nickname}</span>
        </figcaption>
      </figure>

      <figure aria-label="Original mascot concept art" className="concept-patch absolute -top-8 right-2 z-30 w-[108px] rotate-[-6deg] border border-rule bg-card p-2 shadow-[0_12px_28px_-16px_rgba(16,46,36,0.42)] md:-right-5 md:-top-10 md:w-[134px]">
        <button type="button" aria-label="View original mascot sketch" aria-haspopup="dialog" onClick={() => sketchDialog.current?.showModal()}
          className="block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">
          <Image src="/models/mascot-concept.webp" alt="The original childhood drawing that inspired the travelling mascot" width={114} height={320}
            sizes="(min-width: 768px) 112px, 88px" className="mx-auto h-32 w-auto object-contain md:h-40" />
        </button>
        <figcaption className="mt-1 border-t border-rule pt-1 text-center font-mono text-[9px] leading-tight text-forest md:text-[10px]">
          From the sketchbook
        </figcaption>
      </figure>

      <Image src="/models/mascot-front.webp" unoptimized alt="" aria-hidden width={128} height={192}
        className="mascot-static-hero pointer-events-none absolute -bottom-8 -left-4 hidden h-14 w-auto md:h-[84px]" />

      <dialog ref={portraitDialog} aria-label="Portrait of Anuoluwa" className="m-auto max-h-[94dvh] w-[min(94vw,720px)] bg-card p-4 text-ink backdrop:bg-ink/75">
        <div className="mb-3 flex items-center justify-between gap-4">
          <span className="font-medium">{profile.name}</span>
          <button type="button" onClick={() => portraitDialog.current?.close()} className="min-h-11 min-w-11 cursor-pointer text-forest underline underline-offset-4">Close</button>
        </div>
        <Image src="/headshot.jpg" alt={`Portrait of ${profile.name}`} width={840} height={1050} sizes="(max-width: 720px) 94vw, 680px"
          className="mx-auto max-h-[76dvh] w-auto object-contain" />
      </dialog>
      <dialog ref={sketchDialog} aria-label="Original mascot sketch" className="m-auto max-h-[94dvh] w-[min(94vw,540px)] bg-card p-4 text-ink backdrop:bg-ink/75">
        <div className="mb-3 flex items-center justify-between gap-4">
          <span className="font-medium">The original mascot sketch</span>
          <button type="button" onClick={() => sketchDialog.current?.close()} className="min-h-11 min-w-11 cursor-pointer text-forest underline underline-offset-4">Close</button>
        </div>
        <Image src="/profile.png" alt="Childhood concept art of the mascot in a blue shirt, white collar and navy trousers" width={1200} height={1200}
          sizes="(max-width: 540px) 94vw, 500px" className="mx-auto max-h-[67dvh] w-auto object-contain" />
        <p className="mt-3 text-sm text-muted">A character based on me that my elder brother drew when I was a kid, now travelling through this portfolio.</p>
      </dialog>
    </div>
  );
}
