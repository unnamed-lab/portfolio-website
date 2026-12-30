"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION, useGSAP } from "./motion";

/**
 * Restrained scroll reveal: a single fade/rise per block, run once.
 * Elements are fully visible without JS and under reduced motion.
 */
export default function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const media = gsap.matchMedia();
      media.add(MOTION.enabled, () => {
        // Leave restored history positions and deep links in their final state.
        if (root.getBoundingClientRect().top < window.innerHeight * .9) return;
        const small = window.matchMedia(MOTION.mobile).matches;
        const line = root.querySelector("[data-rule]");
        const frame = root.querySelector("[data-frame]");
        const title = root.querySelector("[data-title]");
        const tl = gsap.timeline({
          defaults: { ease: MOTION.ease, duration: MOTION.enter },
          scrollTrigger: { trigger: root, start: "clamp(top 94%)", once: true },
        });
        if (line) tl.from(line, { scaleX: 0, transformOrigin: "left", duration: MOTION.scene }, 0);
        if (frame) tl.fromTo(frame, { clipPath: `inset(0 0 ${small ? 8 : 24}% 0)` },
          { clipPath: "inset(0 0 0% 0)", clearProps: "clipPath", duration: MOTION.scene }, 0);
        if (!frame || title) tl.from(title ?? root, {
          y: small ? 6 : 12, clearProps: "transform",
        }, line || frame ? MOTION.stagger : 0);
        const finish = (): void => { tl.progress(1); };
        root.addEventListener("focusin", finish);
        return () => root.removeEventListener("focusin", finish);
      });
      return () => media.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
