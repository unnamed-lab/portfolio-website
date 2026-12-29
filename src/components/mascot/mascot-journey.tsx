"use client";

import dynamic from "next/dynamic";
import React, {
  Component,
  useRef,
  useState,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createMascotControl, type MascotControl } from "./mascot-control";
import {
  MASCOT_WAYPOINTS,
  MASCOT_WAYPOINTS_MOBILE,
  sampleJourney,
  type MascotClipName,
} from "./mascot-waypoints";
import MascotFallback from "./mascot-fallback";
import { cn } from "@/lib/cn";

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
      window.WebGL2RenderingContext && canvas.getContext("webgl2"),
    );
  } catch {
    return false;
  }
}

export default function MascotJourney() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<MascotControl>(createMascotControl());
  const [mode, setMode] = useState<JourneyMode>("pending");
  const [failed, setFailed] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [bobbing, setBobbing] = useState(false);

  useGSAP(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({
      desktop: "(min-width: 768px)",
      narrow: "(max-width: 767.99px)",
      reduce: "(prefers-reduced-motion: reduce)",
    }, (ctx) => {
    if (ctx.conditions?.reduce) {
      setMode("fallback-static");
      return;
    }
    const narrow = Boolean(ctx.conditions?.narrow);
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    const full = !narrow && !connection?.saveData && webglAvailable();
    setMode(full ? "3d" : "fallback-moving");
    if (!full) setModelReady(false);
    const { current: control } = controlRef;
    const points = (narrow ? MASCOT_WAYPOINTS_MOBILE : MASCOT_WAYPOINTS).map(point => ({...point}));
    const anchors = ["home", "work", "technical-work", "thinking", "about", "beyond", "impact", "contact"];
    let width = 0;
    let height = 0;
    let previous = 0;
    let moving = false;
    let jumping = false;
    let travel: MascotClipName = "Walk";
    let stopTimer: number | undefined;
    let poseTimer: number | undefined;
    let jumpTimer: number | undefined;
    const play = (clip: MascotClipName, heading: MascotControl["heading"] = 0): void => {
      control.clip = clip;
      control.heading = heading;
      control.invalidate?.();
    };
    const settle = (): void => {
      moving = false;
      setBobbing(false);
      if (jumping) return;
      const pose = sampleJourney(previous, points).dwellClip ?? "Idle";
      play(pose);
      window.clearTimeout(poseTimer);
      if (pose !== "Idle") poseTimer = window.setTimeout(() => play("Idle"), 1500);
    };
    const position = (progress: number): void => {
      const sample = sampleJourney(progress, points);
      const x = window.innerWidth * sample.xVw / 100 - width / 2;
      const y = window.innerHeight * (1 - sample.bottomVh / 100) - height;
      wrap.style.transform = `translate3d(${x}px,${y}px,0)`;
    };
    const measure = (): void => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      width = wrap.offsetWidth;
      height = wrap.offsetHeight;
      points.forEach((point, index) => {
        if (index === 0 || index === points.length - 1) return;
        const anchor = document.getElementById(anchors[index]);
        if (!anchor) return;
        const top = anchor.getBoundingClientRect().top + window.scrollY;
        point.progress = Math.min(0.999, Math.max(0, (top - window.innerHeight * 0.35) / max));
      });
      previous = window.scrollY / max;
      position(previous);
    };
    measure();
    settle();
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onRefresh: measure,
      onUpdate: self => {
        const p = self.progress;
        if (p === previous) return;
        const crossed = (previous < points[2].progress) !== (p < points[2].progress);
        const sample = sampleJourney(p, points);
        const heading = p < previous ? -sample.heading : sample.heading;
        previous = p;
        position(p);
        if (!moving) setBobbing(true);
        moving = true;
        window.clearTimeout(stopTimer);
        window.clearTimeout(poseTimer);
        stopTimer = window.setTimeout(settle, 240);
        travel = Math.abs(self.getVelocity()) > 950 ? "Run" : "Walk";
        if (jumping) return;
        if (full && crossed) {
          jumping = true;
          play("Jump");
          jumpTimer = window.setTimeout(() => {
            play("Land");
            jumpTimer = window.setTimeout(() => {
              jumping = false;
              if (moving) play(travel);
              else settle();
            }, 500);
          }, 700);
        } else {
          play(travel, heading < 0 ? -1 : heading > 0 ? 1 : 0);
        }
      },
    });
    const observer = new ResizeObserver(() => trigger.refresh());
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      window.clearTimeout(stopTimer);
      window.clearTimeout(poseTimer);
      window.clearTimeout(jumpTimer);
      trigger.kill();
    };
    });
    return () => media.revert();
  }, { scope: wrapRef });

  const use3d = mode === "3d" && !failed;

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-30 h-[52px] w-[48px] will-change-transform motion-reduce:hidden md:h-[84px] md:w-[72px]"
    >
      {mode !== "pending" && mode !== "fallback-static" && <div className="relative size-full">
        {use3d ? (
          <>
            <div
              className={cn(
                "absolute inset-0 transition-opacity duration-500",
                modelReady ? "opacity-0" : "opacity-100",
              )}
            >
              <MascotFallback />
            </div>
            <MascotErrorBoundary onError={() => setFailed(true)}>
              <MascotCanvas
                controlRef={controlRef}
                onReady={() => setModelReady(true)}
              />
            </MascotErrorBoundary>
          </>
        ) : (
          <MascotFallback bobbing={bobbing} />
        )}
        <div className="absolute bottom-[4%] left-1/2 h-2 w-3/4 -translate-x-1/2 rounded-full bg-black/25 blur-[6px]" />
      </div>}
    </div>
  );
}
