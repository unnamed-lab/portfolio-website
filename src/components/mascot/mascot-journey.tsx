"use client";

import { gsap, MOTION, ScrollTrigger, useGSAP } from "../motion/motion";
import { measureLayout, sampleLandscape } from "./mascot-layout";
import { createTraveller } from './landscape-control';
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { createMascotControl } from "./mascot-control";
import MascotFallback from "./mascot-fallback";
import { overMascot, type MascotClipName } from "./mascot-waypoints";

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
  const [canvasOn, setCanvasOn] = useState(false);
  const [clip, setClip] = useState<MascotClipName>("Idle");

  // Mount the WebGL canvas only once the browser is idle so its chunk parse
  // never competes with hydration or the entrance timeline. The poster
  // already covers this period.
  useEffect(() => {
    if (mode !== "model") { setCanvasOn(false); return; }
    let off = false;
    const enable = (): void => { if (!off) setCanvasOn(true); };
    let idleId = 0;
    let timer = window.setTimeout(enable, 400);
    if (typeof window.requestIdleCallback === "function") {
      window.clearTimeout(timer);
      timer = 0;
      idleId = window.requestIdleCallback(enable, { timeout: 1500 });
    }
    return () => {
      off = true;
      if (idleId) window.cancelIdleCallback(idleId);
      window.clearTimeout(timer);
    };
  }, [mode]);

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
      if(!full) delete control.invalidate;
      const director = createTraveller(control, () => {
        if (!control.invalidate) setClip(control.clip);
      });
      let layout = measureLayout(main);
      const portrait = main.querySelector<HTMLElement>('#home figure');
      const prints = Array.from(main.querySelectorAll<HTMLElement>('#work article [data-frame]')).slice(0,2);
      const fold = (element: HTMLElement | null, mask: string): void => {
        if (mask) element?.style.setProperty('--paper-fold',mask);
        else element?.style.removeProperty('--paper-fold');
      };
      const positionFolds = (at:number):void => {
        if (!full) return;
        const lip = layout.width >= 1024 ? Math.max(0, 1-at/36) : 0;
        fold(portrait,lip ? `radial-gradient(ellipse ${84*lip}px ${13*lip}px at left bottom, transparent 70%, black)` : '');
        const offset = at-layout.work;
        const depth = Math.min(1,(offset+10)/16,(64-offset)/32);
        prints.forEach((print,index)=>{
          const edge = index===0?'right':'left';
          const reach = Math.min(printWidths[index]*.09, index===0?76:52);
          fold(print,depth>0 ? `radial-gradient(ellipse ${reach*depth}px 19px at ${edge} ${offset+2}px, transparent 60%, black)` : '');
        });
      };
      let printWidths = prints.map(print=>print.offsetWidth);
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
        if (control.clip === "PushAway") director.rest();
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
          director.push(pointerX < x ? -1 : 1);
        }, 180);
      };
      let previous=window.scrollY;
      const place = (velocity: number, refresh = false): void => {
        const at=window.scrollY;
        const sample = sampleLandscape(layout,at);
        positionFolds(at);
        wrap.style.setProperty('--world-safe-top',`${sample.safeTop}px`);
        const slope = at===previous?0:(sample.distance-(control.lens?.distance??0))/(at-previous);
        previous=at;
        director.update(sample,velocity*slope,refresh);
        x = sample.x;
        renderedHeight = sample.zoom * 2;
        y = sample.y - renderedHeight * .45;
        // Silhouette bounds for pointer tests and the poster only. The fixed
        // film has the viewport as its containing block, never this proxy.
        wrap.style.left=`${x-renderedHeight*.35}px`;
        wrap.style.top=`${y-renderedHeight*.5}px`;
        wrap.style.width=`${renderedHeight*.7}px`;
        wrap.style.height=`${renderedHeight}px`;
        wrap.dataset.scene=sample.scene;
        wrap.style.setProperty('--shelf',`${Math.min(sample.reach*2,sample.zoom*10)}px`);
        wrap.style.setProperty("--mascot-direction", control.heading < 0 ? "-1" : "1");
      };
      const measure = (): void => {
        layout = measureLayout(main);
        printWidths = prints.map(print=>print.offsetWidth);
        place(0, true);
      };
      const root=document.documentElement;
      const enableAnchors=():void=>{root.setAttribute('data-anchor-ready','')};
      const anchorFrame=requestAnimationFrame(enableAnchors);
      measure();
      setClip(control.clip);
      const trigger = ScrollTrigger.create({
        id: "mascot-journey", start: 0, end: "max", onRefresh: measure,
        onUpdate: self => { interrupt(); place(self.getVelocity()); },
      });
      let frame = 0;
      const refresh = (): void => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => ScrollTrigger.refresh());
      };
      let initial=true;
      const observer = new ResizeObserver(()=>{
        if(initial){initial=false;measure();return;}
        refresh();
      });
      observer.observe(main);
      main.querySelectorAll(':scope > section, #thinking figure, #work article:first-child, #impact dl').forEach(el=>observer.observe(el));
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
      window.addEventListener('pageshow',event=>{if(event.persisted) refresh()},options);
      main.addEventListener('toggle',refresh,{...options,capture:true});
      return () => {
        listeners.abort();
        cancelAnimationFrame(anchorFrame);
        root.removeAttribute('data-anchor-ready');
        cancelAnimationFrame(frame);
        observer.disconnect();
        fold(portrait,'');
        prints.forEach(print=>fold(print,''));
        leave();
        director.dispose();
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
    setClip(control.clip);
    setFailed(true);
  };
  return (
    <div ref={wrapRef} aria-hidden data-renderer={mode === "static" ? "static" : model ? ready ? "model" : "loading" : "frames"}
      className="mascot-journey pointer-events-none fixed z-10 motion-reduce:hidden">
      {mode !== "static" && <>
        {(!model || !ready) && <div className="mascot-poster absolute inset-0"><MascotFallback clip={clip} /></div>}
        {model && canvasOn && <MascotErrorBoundary onError={fallback}>
          <div data-film><MascotCanvas landscape controlRef={controlRef} onReady={() => setReady(true)} onLost={fallback} /></div>
        </MascotErrorBoundary>}
      </>}
    </div>
  );
}
