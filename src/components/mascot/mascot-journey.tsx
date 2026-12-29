"use client";

import dynamic from "next/dynamic";
import React, {
  Component,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createMascotControl, type MascotControl } from "./mascot-control";
import { sampleJourney } from "./mascot-waypoints";
import MascotFallback from "./mascot-fallback";

const MascotCanvas = dynamic(() => import("./mascot-model"), {
  ssr: false,
  loading: () => null,
});

type JourneyMode = "pending" | "3d" | "fallback-moving" | "fallback-static";

class MascotErrorBoundary extends Component<
  { readonly onError: () => void; readonly children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  componentDidCatch(): void {
    this.props.onError();
  }
  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

const JUMP_PROGRESS = 0.24;

export default function MascotJourney() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<MascotControl>(createMascotControl());
  const [mode, setMode] = useState<JourneyMode>("pending");
  const [failed, setFailed] = useState(false);
  const [bobbing, setBobbing] = useState(false);

  // Decide the rendering mode once: full 3D on desktop/tablet, lightweight
  // 2D path on mobile/save-data/no-WebGL, static image under reduced motion.
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const narrow = window.matchMedia("(max-width: 767px)").matches;
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (reducedMotion) {
      setMode("fallback-static");
    } else if (narrow || connection?.saveData || !webglAvailable()) {
      setMode("fallback-moving");
    } else {
      setMode("3d");
    }
  }, []);

  useEffect(() => {
    if (mode === "pending" || mode === "fallback-static") return;
    const wrap = wrapRef.current;
    if (!wrap) return;

    gsap.registerPlugin(ScrollTrigger);
    const { current: control } = controlRef;
    const xTo = gsap.quickTo(wrap, "x", { duration: 0.55, ease: "power3.out" });
    const yTo = gsap.quickTo(wrap, "y", { duration: 0.55, ease: "power3.out" });

    let lastP = 0;
    let lastT = performance.now();
    let velocity = 0;
    let jumpStage = 0; // 0 none, 1 jumping, 2 landing
    let jumpStageEnd = 0;
    let isBobbing = false;

    const place = (p: number): void => {
      const sample = sampleJourney(p);
      const w = wrap.offsetWidth || 84;
      const h = wrap.offsetHeight || 112;
      xTo((sample.xVw / 100) * window.innerWidth - w / 2);
      yTo(window.innerHeight - (sample.bottomVh / 100) * window.innerHeight - h);

      const now = performance.now();
      const dt = Math.max(1, now - lastT) / 1000;
      const inst = (p - lastP) / dt;
      velocity = velocity * 0.8 + inst * 0.2;
      lastT = now;

      const moving = Math.abs(velocity) > 0.015;
      if (moving !== isBobbing) {
        isBobbing = moving;
        setBobbing(moving);
      }

      if (mode !== "3d") {
        lastP = p;
        return;
      }

      control.heading =
        Math.abs(velocity) < 0.02 ? 0 : sample.heading;

      // One-shot jump at the divider waypoint, then a landing.
      if (jumpStage === 0 && lastP < JUMP_PROGRESS && p >= JUMP_PROGRESS) {
        control.clip = "Jump";
        jumpStage = 1;
        jumpStageEnd = now + 700;
      } else if (jumpStage === 1 && now >= jumpStageEnd) {
        control.clip = "Land";
        jumpStage = 2;
        jumpStageEnd = now + 500;
      } else if (jumpStage === 2 && now >= jumpStageEnd) {
        jumpStage = 0;
      }

      if (jumpStage === 0) {
        if (sample.dwellClip && Math.abs(velocity) < 0.06) {
          control.clip = sample.dwellClip;
        } else if (Math.abs(velocity) > 0.35) {
          control.clip = "Run";
        } else if (moving) {
          control.clip = "Walk";
        } else if (sample.dwellClip) {
          control.clip = sample.dwellClip;
        } else {
          control.clip = "Idle";
        }
      }
      lastP = p;
    };

    const doc = document.documentElement;
    const initialProgress = (): number => {
      const max = doc.scrollHeight - window.innerHeight;
      return max > 0 ? window.scrollY / max : 0;
    };
    place(initialProgress());

    const trigger = ScrollTrigger.create({
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => place(self.progress),
    });
    const onResize = (): void => {
      trigger.refresh();
      place(initialProgress());
    };
    window.addEventListener("resize", onResize);
    const onLoad = (): void => trigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onLoad);
      trigger.kill();
    };
  }, [mode]);

  if (mode === "pending") return null;

  if (mode === "fallback-static") {
    return (
      <div
        aria-hidden
        className="pointer-events-none fixed bottom-[9vh] left-[3vw] z-30 h-24 w-20"
      >
        <MascotFallback />
      </div>
    );
  }

  const use3d = mode === "3d" && !failed;

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-30 will-change-transform"
    >
      <div className="relative h-[112px] w-[84px] sm:h-[124px] sm:w-[92px]">
        {use3d ? (
          <MascotErrorBoundary onError={() => setFailed(true)}>
            <MascotCanvas controlRef={controlRef} />
          </MascotErrorBoundary>
        ) : (
          <MascotFallback bobbing={bobbing} />
        )}
        <div className="absolute bottom-[5%] left-1/2 h-2 w-3/4 -translate-x-1/2 rounded-full bg-black/25 blur-[6px]" />
      </div>
    </div>
  );
}
