"use client";

import { gsap, MOTION, ScrollTrigger, useGSAP } from "../motion/motion";
import { measureRoute } from "./mascot-layout";
import dynamic from "next/dynamic";
import { Component, useRef, useState, type ReactNode } from "react";
import { createDirector, createMascotControl } from "./mascot-control";
import MascotFallback from "./mascot-fallback";
import { overMascot, type Anchor, type MascotClipName } from "./mascot-waypoints";

const MascotCanvas = dynamic(() => import("./mascot-model"), { ssr: false });

class MascotErrorBoundary extends Component<
  { readonly onError: () => void; readonly children: ReactNode }, { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } { return { failed: true }; }
  componentDidCatch(): void { this.props.onError(); }
  render(): ReactNode { return this.state.failed ? null : this.props.children; }
}

const INTERACTIVE = 'a,button,summary,input,textarea,select,[role="button"],[contenteditable],dialog';

export default function MascotJourney(): React.JSX.Element {
  const wrapRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef(createMascotControl());
  const [mode, setMode] = useState<"static" | "model" | "sequence">("static");
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [clip, setClip] = useState<MascotClipName>("Idle");

  useGSAP(() => {
    const wrap = wrapRef.current;
    const main = wrap?.closest("main");
    if (!wrap || !main) return;
    const media = gsap.matchMedia();
    media.add({ desktop: "(min-width: 768px)", mobile: MOTION.mobile,
      landscapePhone: "(pointer: coarse) and (max-height: 540px)",
      reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
      setReady(false);
      if (context.conditions?.reduce) {
        setMode("static");
        return;
      }
      const mobile = Boolean(context.conditions?.mobile);
      const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
      const full = !mobile && !context.conditions?.landscapePhone && !connection?.saveData && Boolean(window.WebGL2RenderingContext);
      setMode(full ? "model" : "sequence");
      const control = controlRef.current;
      const director = createDirector(control, setClip);
      director.perform("Idle");
      let marks: Anchor[] = [];
      let divider = Infinity;
      let width = 0;
      let height = 0;
      let renderedHeight = 0;
      let x = 0;
      let y = 0;
      let hover: number | undefined;
      let pointerX = 0;
      let pointerY = 0;
      const hitsBody = (margin = 0): boolean => renderedHeight > 0 && overMascot(
        (pointerX - x) / renderedHeight, (pointerY - y) / renderedHeight + 0.5, margin,
      );
      let reacted = false;
      const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
      const leave = (): void => {
        window.clearTimeout(hover);
        hover = undefined;
        reacted = false;
      };
      const interrupt = (): void => {
        leave();
        if (control.clip === "PushAway") director.perform("Idle");
      };
      const pointer = (event: PointerEvent): void => {
        if (event.pointerType !== "mouse" || event.buttons || !fine.matches || document.hidden || control.hidden ||
            (event.target instanceof Element && event.target.closest(INTERACTIVE))) {
          leave();
          return;
        }
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (!hitsBody(reacted ? 0.06 : 0)) return leave();
        if (reacted || hover !== undefined || control.clip !== "Idle" || !control.invalidate) return;
        hover = window.setTimeout(() => {
          hover = undefined;
          if (control.clip !== "Idle" || document.hidden || !control.invalidate || control.hidden) return;
          if (!hitsBody() || !fine.matches || document.elementFromPoint(pointerX, pointerY)?.closest(INTERACTIVE)) return;
          reacted = true;
          director.perform("PushAway", pointerX < x ? -1 : 1);
        }, 180);
      };
      const place = (velocity: number, refresh = false): void => {
        const sample = director.move(window.scrollY, marks, divider, mobile ? 12 : 28, velocity, refresh);
        x = sample.x;
        renderedHeight = height * sample.scale;
        y = Math.min(window.innerHeight - renderedHeight / 2, Math.max(74 + renderedHeight / 2, sample.y - renderedHeight * .45));
        wrap.style.transform = `translate3d(${x - width / 2}px,${y - height / 2}px,0) scale(${sample.scale})`;
        wrap.style.setProperty("--mascot-direction", control.heading < 0 ? "-1" : "1");
      };
      const measure = (): void => {
        width = wrap.offsetWidth;
        height = wrap.offsetHeight;
        marks = measureRoute(main, mobile, height);
        divider = marks.find(mark => mark.id === "technical-work")?.at ?? Infinity;
        place(0, true);
      };
      measure();
      const trigger = ScrollTrigger.create({
        id: "mascot-journey", start: 0, end: "max", onRefresh: measure,
        onUpdate: self => { interrupt(); place(self.getVelocity()); },
      });
      let frame = 0;
      const refresh = (): void => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => ScrollTrigger.refresh(true));
      };
      const observer = new ResizeObserver(refresh);
      observer.observe(main);
      const listeners = new AbortController();
      const options = { passive: true, signal: listeners.signal };
      if (full) {
        window.addEventListener("pointermove", pointer, options);
        window.addEventListener("pointerdown", interrupt, options);
        window.addEventListener("pointercancel", interrupt, options);
        document.documentElement.addEventListener("pointerleave", leave, options);
        window.addEventListener("blur", interrupt, options);
        document.addEventListener("visibilitychange", interrupt, options);
      }
      document.fonts.addEventListener("loadingdone", refresh, options);
      // Fixed image aspect ratios reserve layout. Only a size change needs
      // a global refresh, which could otherwise interrupt native anchor scroll.
      main.addEventListener("load", event => {
        if (event.target instanceof HTMLImageElement && !wrap.contains(event.target)) measure();
      }, { ...options, capture: true });
      return () => {
        listeners.abort();
        cancelAnimationFrame(frame);
        observer.disconnect();
        leave();
        director.cancel();
        trigger.kill();
      };
    });
    return () => media.revert();
  }, { scope: wrapRef });

  const model = mode === "model" && !failed;
  const fallback = (): void => {
    const control = controlRef.current;
    // A lost context cannot emit the mixer's completion event.
    delete control.invalidate;
    const finish = control.onFinished;
    delete control.onFinished;
    finish?.();
    setFailed(true);
  };
  return (
    <div ref={wrapRef} aria-hidden data-renderer={mode === "static" ? "static" : model ? ready ? "model" : "loading" : "frames"}
      className="mascot-journey pointer-events-none fixed left-0 top-0 z-10 h-14 w-10 will-change-transform motion-reduce:hidden md:h-[78px] md:w-14 lg:h-[104px] lg:w-[76px]">
      {mode !== "static" && <>
        {(!model || !ready) && <div className="absolute inset-0"><MascotFallback clip={clip} /></div>}
        {model && <MascotErrorBoundary onError={fallback}>
          <MascotCanvas controlRef={controlRef} onReady={() => { setReady(true); ScrollTrigger.getById("mascot-journey")?.refresh(); }} onLost={fallback} />
        </MascotErrorBoundary>}
        <div className="absolute bottom-[4%] left-1/2 h-1 w-2/5 -translate-x-1/2 rounded-full bg-ink/20 blur-sm" />
      </>}
    </div>
  );
}
