"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { gsap } from "./motion";

const REVEAL_MS = 700;

export function DecodeText({ text }: { text: string }): React.JSX.Element {
  return (
    <>
      {text.split(" ").map((word, index) => (
        <span key={`${index}-${word}`}>
          {index > 0 && " "}
          <span className="decode-word" data-decode>
            <span className="decode-real">{word}</span>
            <span className="decode-ghost" data-target={word} aria-hidden="true" />
          </span>
        </span>
      ))}
    </>
  );
}

export function PortfolioEntrance(): React.JSX.Element {
  const overlayRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const archRef = useRef<SVGGElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);
  const mascotImgRef = useRef<HTMLImageElement>(null);
  const finishRef = useRef<(() => void) | null>(null);
  const [phase, setPhase] = useState<"loading" | "done">("loading");
  const [showSkip, setShowSkip] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ghosts = [...document.querySelectorAll<HTMLElement>("#home .decode-ghost")];
    let finished = false;
    let raf = 0;
    let decodeTimer = 0;
    let safetyTimer = 0;
    let skipTimer = 0;
    let strideTimer = 0;
    let timeline: gsap.core.Timeline | null = null;

    const finish = (): void => {
      if (finished) return;
      finished = true;
      timeline?.kill();
      timeline = null;
      cancelAnimationFrame(raf);
      window.clearTimeout(decodeTimer);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(skipTimer);
      window.clearInterval(strideTimer);
      document.removeEventListener("visibilitychange", onHidden);
      motion.removeEventListener("change", finish);
      for (const ghost of ghosts) ghost.textContent = "";
      if (overlayRef.current) gsap.set(overlayRef.current, { clearProps: "opacity,visibility" });
      root.dataset.entranceState = "complete";
      setShowSkip(false);
      setPhase("done");
    };
    finishRef.current = finish;

    const onHidden = (): void => { if (document.hidden) finish(); };

    if (motion.matches || (root.dataset.entranceState !== "loading" && root.dataset.entranceState !== "revealing")) {
      finish();
      return;
    }
    root.dataset.entranceHydrated = "true";

    const targets = ghosts.map(ghost => ghost.dataset.target ?? "");
    const offsets: number[] = [];
    let total = 0;
    for (const target of targets) {
      offsets.push(total);
      total += target.length;
    }

    const paint = (progress: number, frame: number): void => {
      const budget = progress * total;
      ghosts.forEach((ghost, wordIndex) => {
        const target = targets[wordIndex];
        const revealed = Math.max(0, Math.min(target.length, Math.floor(budget - offsets[wordIndex])));
        ghost.textContent = [...target].map((character, index) => {
          if (index < revealed || !"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".includes(character)) return character;
          const shift = (Math.floor(frame / 2) + index) % 8;
          return String((character.charCodeAt(0) >> shift) & 1);
        }).join("");
      });
    };

    const startDecode = (): void => {
      if (finished || root.dataset.entranceState === "complete") { finish(); return; }
      const started = performance.now();
      let frame = 0;
      const tick = (now: number): void => {
        if (finished || root.dataset.entranceState === "complete") return;
        const progress = Math.min(1, (now - started) / REVEAL_MS);
        frame += 1;
        paint(progress, frame);
        if (progress < 1) raf = requestAnimationFrame(tick);
        else finish();
      };
      paint(0, 0);
      root.dataset.entranceState = "revealing";
      raf = requestAnimationFrame(tick);
      decodeTimer = window.setTimeout(finish, 1400);
    };

    if (root.dataset.entranceState === "revealing") {
      startDecode();
      motion.addEventListener("change", finish);
      document.addEventListener("visibilitychange", onHidden);
      return () => {
        cancelAnimationFrame(raf);
        window.clearTimeout(decodeTimer);
        document.removeEventListener("visibilitychange", onHidden);
        motion.removeEventListener("change", finish);
      };
    }

    const overlay = overlayRef.current;
    const trail = trailRef.current;
    const arch = archRef.current;
    const mascot = mascotRef.current;
    if (!overlay || !trail || !arch || !mascot) { finish(); return; }

    gsap.registerPlugin(MotionPathPlugin);

    // Real readiness: hydration (this effect) plus fonts, bounded. The GLB is
    // not a gate; the existing scene swaps its poster for the model in place.
    let ready = document.fonts?.status === "loaded";
    const readyPromise = Promise.race([
      document.fonts.ready,
      new Promise(resolve => window.setTimeout(resolve, 6000)),
    ]).then(() => { ready = true; });

    const length = trail.getTotalLength();
    gsap.set(trail, { strokeDasharray: length, strokeDashoffset: length });
    gsap.set(arch, { autoAlpha: 0, scaleY: 0.18, svgOrigin: "680 302" });
    gsap.set(overlay.querySelectorAll(".entrance-marker"), { autoAlpha: 0 });
    gsap.set(mascot, { autoAlpha: 0 });

    for (let frame = 0; frame < 8; frame += 1) {
      const preload = new window.Image();
      preload.src = `/models/mascot-stride-${frame}.webp`;
    }

    let strideFrame = 0;
    const startStride = (): void => {
      window.clearInterval(strideTimer);
      strideTimer = window.setInterval(() => {
        if (document.hidden || !mascotImgRef.current) return;
        strideFrame = (strideFrame + 1) % 8;
        mascotImgRef.current.src = `/models/mascot-stride-${strideFrame}.webp`;
      }, 90);
    };
    const stopStride = (): void => window.clearInterval(strideTimer);

    timeline = gsap.timeline({ defaults: { ease: "power2.out" } });
    timeline
      .to(trail, { strokeDashoffset: 0, duration: 0.85, ease: "power2.inOut" }, 0)
      .to(arch, { autoAlpha: 1, scaleY: 1, duration: 0.65, ease: "power3.out" }, 0.35)
      .to(overlay.querySelector(".entrance-ground-shadow"), { opacity: 0.12, duration: 0.5 }, 0.45)
      .to(overlay.querySelectorAll(".entrance-marker"), { autoAlpha: 1, duration: 0.4, stagger: 0.08 }, 0.55)
      .call(startStride, undefined, 0.45)
      .to(mascot, { autoAlpha: 1, duration: 0.15 }, 0.45)
      .to(mascot, {
        motionPath: { path: trail, align: trail, alignOrigin: [0.5, 0.88] },
        duration: 0.9, ease: "power1.inOut",
      }, 0.45)
      .call(() => {
        stopStride();
        if (!ready && !finished) {
          timeline?.pause();
          readyPromise.then(() => { if (!finished) timeline?.play(); });
        }
      })
      .to(mascot, { x: "+=26", autoAlpha: 0, duration: 0.35, ease: "power2.in" }, "+=0.05")
      .to(arch, { scale: 1.03, svgOrigin: "680 302", duration: 0.45, ease: "power2.inOut" }, "<")
      .to(overlay, { autoAlpha: 0, duration: 0.5, ease: "power2.inOut" }, "<0.1")
      .call(startDecode, undefined, "-=0.35");
    timeline.timeScale(1.4);

    skipTimer = window.setTimeout(() => { if (!finished) setShowSkip(true); }, 1200);
    safetyTimer = window.setTimeout(finish, 6000);
    motion.addEventListener("change", finish);
    document.addEventListener("visibilitychange", onHidden);

    return () => {
      timeline?.kill();
      timeline = null;
      cancelAnimationFrame(raf);
      window.clearTimeout(decodeTimer);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(skipTimer);
      window.clearInterval(strideTimer);
      document.removeEventListener("visibilitychange", onHidden);
      motion.removeEventListener("change", finish);
    };
  }, []);

  return (
    <div ref={overlayRef} id="portfolio-entrance" className="portfolio-entrance">
      <p role="status" className="sr-only">{phase === "loading" ? "Loading portfolio" : ""}</p>
      <div className="entrance-visual" aria-hidden="true">
        <div className="entrance-plate">
          <span className="entrance-label">ANUOLUWA / PORTFOLIO</span>
          <div className="entrance-stage">
            <svg viewBox="0 0 900 340" role="presentation" focusable="false" className="entrance-route">
              <ellipse className="entrance-ground-shadow" cx="680" cy="305" rx="175" ry="12" />
              <path className="entrance-ground-line" d="M -30 302 H 930" />
              <path ref={trailRef} className="entrance-trail" d="M -30 288 C 140 284 200 176 370 196 C 510 212 575 292 685 296" />
              <g ref={archRef} className="entrance-arch">
                <path className="entrance-arch-outer" d="M 560 302 L 560 152 C 560 82 614 44 680 44 C 746 44 800 82 800 152 L 800 302 Z" />
                <path className="entrance-arch-inner" d="M 594 302 L 594 160 C 594 106 632 76 680 76 C 728 76 766 106 766 160 L 766 302 Z" />
                <path className="entrance-arch-rim" d="M 606 302 L 606 164 C 606 116 638 88 680 88 C 714 88 742 106 754 136" />
              </g>
              <text className="entrance-marker" x="6" y="330">00 / INTRO</text>
              <text className="entrance-marker" x="330" y="168">16 / WORK</text>
              <text className="entrance-marker" x="812" y="296">41 / CONTACT</text>
            </svg>
            <div ref={mascotRef} className="entrance-mascot">
              <Image
                ref={mascotImgRef}
                src="/models/mascot-stride-0.webp"
                alt=""
                aria-hidden
                draggable={false}
                unoptimized
                width={128}
                height={192}
                className="h-full w-full select-none object-contain"
              />
            </div>
          </div>
          <span className="entrance-caption">SETTING THE SCENE</span>
        </div>
      </div>
      {showSkip && phase === "loading" && (
        <button
          type="button"
          className="entrance-skip"
          onClick={() => finishRef.current?.()}
        >
          Skip intro
        </button>
      )}
    </div>
  );
}
