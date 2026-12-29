"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(useGSAP, ScrollTrigger);

export const MOTION = {
  enabled: "(prefers-reduced-motion: no-preference)",
  mobile: "(width < 768px)",
  enter: 0.5,
  scene: 0.65,
  stagger: 0.06,
  count: 0.8,
  ease: "power3.out",
} as const;

export { gsap, ScrollTrigger, useGSAP };
