"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/components/motion/motion";

/**
 * Counts up once when scrolled into view. The server-rendered text is the
 * final value, so no-JS and reduced-motion visitors always see the truth.
 */
export default function MetricCounter({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    const media = gsap.matchMedia();
    media.add(MOTION.enabled, () => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      const count = { current: 0 };
      gsap.to(count, {
        current: value, duration: MOTION.count, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "clamp(top 88%)", once: true },
        onUpdate: () => { el.textContent = `${Math.round(count.current)}${suffix}`; },
      });
      return () => { el.textContent = `${value}${suffix}`; };
    });
    return () => media.revert();
  }, { scope: ref, dependencies: [value, suffix], revertOnUpdate: true });
  return <span ref={ref} role="img" aria-label={`${value}${suffix}`} className="tabular-nums">{`${value}${suffix}`}</span>;
}
