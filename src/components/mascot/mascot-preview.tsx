"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createDirector, createMascotControl, type MascotControl } from "./mascot-control";
import { type Anchor, type MascotClipName } from "./mascot-waypoints";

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
  "PushAway",
];

const MARKS: Anchor[] = [
  {at:0,x:-180,y:80,id:'start',pose:'Idle'},
  {at:480,x:200,y:80,id:'work',pose:'Inspect'},
  {at:760,x:140,y:10,id:'divider',pose:'Idle'},
  {at:1120,x:-150,y:-40,id:'thinking',pose:'Point'},
  {at:1550,x:190,y:20,id:'contact',pose:'Wave'},
];

// Phase C prototype: isolated mascot stage demonstrating every clip,
// drag-to-turn inspection, and scroll-linked travel along an arc
// through two "sections" (Idle -> Run -> Jump -> Land -> Inspect -> Wave).
export default function MascotPreview() {
  const controlRef = useRef<MascotControl>(createMascotControl());
  const stageRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; yaw: number } | null>(null);
  const [clip, setClip] = useState<MascotClipName>("Idle");
  const [wireframe, setWireframe] = useState(false);
  const directorRef = useRef<ReturnType<typeof createDirector> | null>(null);

  useEffect(() => {
    directorRef.current = createDirector(controlRef.current, setClip);
    const director=directorRef.current;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: stageRef.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        if(reduced.matches) return;
        const p = self.progress*1550;
        if (readoutRef.current) {
          readoutRef.current.textContent = `Scroll ${Math.round(self.progress * 100)}%`;
        }
        const mover = moverRef.current;
        if (mover) {
          const sample=director.move(p,MARKS,760,22,self.getVelocity());
          const scale=Math.min(1,window.innerWidth/830);
          mover.style.transform = `translate(${(sample.x+180)*.65*scale-115*scale}px, ${(sample.y-20)*.32}px)`;
        }
      },
    });
    const syncMotion = (): void => {
      if (reduced.matches) {
        director.perform('Idle');
        if (moverRef.current) moverRef.current.style.transform = '';
      }
    };
    syncMotion();
    reduced.addEventListener('change', syncMotion);
    const key=(event: KeyboardEvent): void => {
      if(event.key==='Escape') director.perform('Idle');
      if (reduced.matches) return;
      if(event.key==='ArrowRight') director.perform('Walk',1);
      if(event.key==='ArrowLeft') director.perform('Walk',-1);
    };
    window.addEventListener('keydown',key);
    return () => {
      trigger.kill();
      director.cancel();
      reduced.removeEventListener('change', syncMotion);
      window.removeEventListener('keydown', key);
    };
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
    controlRef.current.invalidate?.();
  };
  const onPointerUp = (): void => {
    drag.current = null;
  };

  const choose = (name: MascotClipName): void => {
    directorRef.current?.perform(name);
  };

  return (
    <div ref={stageRef} className="relative h-[340vh]">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center gap-5 px-4">
        <div className="text-center">
          <h1 className="font-display text-4xl text-forest md:text-5xl">
            Mascot motion study
          </h1>
          <p className="mt-2 text-sm text-muted">
            Drag to turn, scroll across the divider or choose a movement below.
          </p>
        </div>

        <div
          className="relative flex h-[min(48svh,460px)] w-full max-w-3xl cursor-grab touch-pan-y items-center justify-center overflow-hidden border-y border-rule active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div ref={moverRef} className="h-[83%] w-[72%] max-w-xs will-change-transform">
            <MascotCanvas controlRef={controlRef} wireframe={wireframe} />
          </div>
          <span
            ref={readoutRef}
            className="absolute right-4 top-3 font-mono text-xs text-muted"
          >
            Scroll 0%
          </span>
        </div>

        <div className="flex max-w-3xl flex-wrap items-center justify-center gap-1">
          {CLIPS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => choose(name)}
              aria-pressed={clip===name}
              className="min-h-11 cursor-pointer px-3 text-sm text-forest hover:bg-paper-2 aria-pressed:bg-forest aria-pressed:text-paper"
            >
              {name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const next = !wireframe;
               setWireframe(next);
            }}
            aria-pressed={wireframe}
            className="min-h-11 cursor-pointer border border-rule px-3 text-sm text-forest hover:bg-paper-2 aria-pressed:bg-forest aria-pressed:text-paper"
          >
            Wireframe
          </button>
        </div>
        <p className="max-w-xl text-center font-mono text-xs leading-relaxed text-muted">
           30,496 triangles · 2 meshes · 36 joints · 10 clips · GLB ≈ 2.6 MB.
        </p>
      </div>
    </div>
  );
}
