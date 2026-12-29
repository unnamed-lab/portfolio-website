"use client";

import Image from "next/image";
import { useRef } from "react";
import type { CaseStudy } from "@/content/projects";
import { cn } from "@/lib/cn";

type VisualProps = Pick<CaseStudy, "media" | "title" | "alt"> & {
  kind: string;
  className?: string;
};

export default function ProjectVisual({ kind, title, media, alt, className }: VisualProps): React.JSX.Element {
  const dialog = useRef<HTMLDialogElement>(null);
  const diagram = media === "diagram";
  const src = diagram ? `/diagrams/${kind}.svg` : `/work/${kind}.webp`;
  const action = diagram ? "View diagram" : "View full screen";

  return (
    <figure className="min-w-0">
      <button type="button" aria-haspopup="dialog" aria-label={`${action}: ${title}`} onClick={() => dialog.current?.showModal()}
        className="group block w-full cursor-zoom-in text-left">
        <span className={cn("relative block overflow-hidden border border-rule bg-card", diagram ? "aspect-[16/9]" : "aspect-[3/2]", className)}>
          <Image src={src} alt={alt} fill unoptimized={diagram}
            sizes={className ? "(max-width: 1360px) 100vw, 1280px" : "(max-width: 767px) 100vw, (max-width: 1360px) 50vw, 620px"}
            className={cn("object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.015]", diagram && "p-[3%]")} />
        </span>
        <span className="inline-flex min-h-11 items-center text-sm text-forest underline-offset-4 group-hover:underline group-focus-visible:underline">{action}</span>
      </button>
      <dialog ref={dialog} aria-label={title} className="m-auto max-h-[94dvh] w-[96vw] max-w-[1600px] overscroll-contain bg-card text-ink backdrop:bg-ink/75">
        <div className="flex items-center justify-between gap-4 border-b border-rule px-4 py-1">
          <span className="font-medium">{title}</span>
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 min-w-11 cursor-pointer text-sm underline underline-offset-4">Close</button>
        </div>
        <div className="relative h-[min(70dvh,60vw)]">
          <Image src={src} alt={alt} fill unoptimized className="object-contain" />
        </div>
        <div className="flex flex-wrap justify-between gap-x-5 border-t border-rule px-4 text-sm text-forest">
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={src} target="_blank" rel="noopener noreferrer">Open full size</a>
          {diagram && <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={`/diagrams/${kind}.excalidraw`} download>Download Excalidraw source</a>}
        </div>
      </dialog>
    </figure>
  );
}
