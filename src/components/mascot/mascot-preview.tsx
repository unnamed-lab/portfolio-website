"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createMascotControl, type MascotControl } from "./mascot-control";
import type { MascotClipName } from "./mascot-waypoints";

const MascotCanvas = dynamic(() => import("./mascot-model"), {
  ssr: false,
  loading: () => null,
});

const CLIPS: MascotClipName[] = [
  "Idle",
  "Walk",
  "Run",
  "Jump",
  "Land",
  "Slide",
  "Inspect",
  "Point",
  "Wave",
];

const ZONES: { until: number; clip: MascotClipName; heading: -1 | 0 | 1 }[] = [
  { until: 0.2, clip: "Idle", heading: 0 },
  { until: 0.45, clip: "Run", heading: 1 },
  { until: 0.55, clip: "Jump", heading: 1 },
  { until: 0.65, clip: "Land", heading: 0 },
  { until: 0.85, clip: "Inspect", heading: 0 },
  { until: 1.01, clip: "Wave", heading: 0 },
];

// Phase C prototype: isolated mascot stage demonstrating every clip,
// drag-to-turn inspection, and scroll-linked travel along an arc
// through two "sections" (Idle -> Run -> Jump -> Land -> Inspect -> Wave).
export default function MascotPreview() {
  const controlRef = useRef<MascotControl>(createMascotControl());
  const stageRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const overrideUntil = useRef(0);
  const drag = useRef<{ x: number; yaw: number } | null>(null);
  const [clip, setClip] = useState<MascotClipName>("Idle");
  const [wireframe, setWireframe] = useState(false);

  const chooseClip = (name: MascotClipName): void => {
    controlRef.current.clip = name;
    // eslint-disable-next-line react-hooks/purity -- event handler, not render: timestamping the override window is the point
    overrideUntil.current = performance.now() + 4000;
    setClip(name);
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: stageRef.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const p = self.progress;
        if (readoutRef.current) {
          readoutRef.current.textContent = `scroll ${Math.round(p * 100)}%`;
        }
        const mover = moverRef.current;
        if (mover) {
          const dx = (p - 0.5) * window.innerWidth * 0.42;
          const dy = -Math.sin(p * Math.PI) * 70;
          mover.style.transform = `translate(${dx}px, ${dy}px)`;
        }
        if (performance.now() < overrideUntil.current) return;
        const zone = ZONES.find((z) => p < z.until) ?? ZONES[ZONES.length - 1];
        controlRef.current.clip = zone.clip;
        controlRef.current.heading = zone.heading;
        setClip(zone.clip);
      },
    });
    return () => trigger.kill();
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    drag.current = { x: e.clientX, yaw: controlRef.current.manualYaw ?? 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (!drag.current) return;
    controlRef.current.manualYaw =
      drag.current.yaw + (e.clientX - drag.current.x) * 0.012;
    controlRef.current.heading = 0;
  };
  const onPointerUp = (): void => {
    drag.current = null;
  };

  return (
    <div ref={stageRef} className="relative h-[340vh]">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center gap-5 px-4">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">
            Phase C prototype · not linked from navigation
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-neutral-100">
            3D Mascot — clips, drag-turn &amp; scroll journey
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Drag the stage to turn the character. Scroll to travel the arc
            between sections. Stable clips chosen by button override the
            scroll zones for 4 seconds.
          </p>
        </div>

        <div
          className="relative flex h-[420px] w-full max-w-xl cursor-grab touch-none items-center justify-center rounded-2xl border border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-900/40 active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        >
          <div ref={moverRef} className="h-[380px] w-[300px] will-change-transform">
            <MascotCanvas controlRef={controlRef} wireframe={wireframe} />
          </div>
          <span
            ref={readoutRef}
            className="absolute right-4 top-3 font-mono text-xs text-neutral-500"
          >
            scroll 0%
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {CLIPS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => chooseClip(name)}
              className={
                clip === name
                  ? "rounded-full bg-sky-500 px-3.5 py-1.5 text-sm font-medium text-white"
                  : "rounded-full border border-neutral-700 px-3.5 py-1.5 text-sm text-neutral-300 hover:border-neutral-500"
              }
            >
              {name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const next = !wireframe;
              setWireframe(next);
              controlRef.current.wireframe = next;
            }}
            className={
              wireframe
                ? "rounded-full bg-amber-500 px-3.5 py-1.5 text-sm font-medium text-neutral-900"
                : "rounded-full border border-neutral-700 px-3.5 py-1.5 text-sm text-neutral-300 hover:border-neutral-500"
            }
          >
            Wireframe
          </button>
        </div>
        <p className="max-w-xl text-center text-xs leading-relaxed text-neutral-500">
          21,740 triangles · 49 meshes · 21 bones · 9 clips · GLB ≈ 790 KB.
          Turnaround and likeness sheets live in{" "}
          <code className="text-neutral-400">docs/mascot/turnaround/</code>.
        </p>
      </div>
    </div>
  );
}
