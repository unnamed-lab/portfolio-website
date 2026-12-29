"use client";

import React, { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import * as THREE from "three";
import type { MascotControl } from "./mascot-control";

const MODEL_PATH = "/models/mascot.glb";
const CLIP_FADE_SECONDS = 0.13;
/** Radians of body turn when travelling sideways (kept in 3/4, never full profile/back). */
const TRAVEL_YAW = 0.95;
/** Seconds of complete stillness before the render loop parks itself. */
const IDLE_PARK_SECONDS = 3.2;

interface MascotRigProps {
  readonly controlRef: RefObject<MascotControl>;
  readonly wireframe: boolean;
  readonly onReady?: () => void;
}

function MascotRig({ controlRef, wireframe, onReady }: MascotRigProps) {
  const { scene: source, animations } = useLoader(GLTFLoader, MODEL_PATH);
  // Loader cache owns the shared geometry and texture. Each mount needs its own bones.
  const scene = useMemo(() => clone(source), [source]);
  const group = useRef<THREE.Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene]);
  const actions = useMemo(() => {
    const map = new Map<string, THREE.AnimationAction>();
    for (const clip of animations) {
      const isClamp = !['Walk','Run','Idle'].includes(clip.name);
      const action = mixer.clipAction(clip);
      action.setLoop(isClamp ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
      action.clampWhenFinished = isClamp;
      action.enabled = true;
      map.set(clip.name, action);
    }
    return map;
  }, [animations, mixer]);
  const activeClip = useRef<string>("Idle");
  const revision = useRef(0);
  const canvas = useThree(state=>state.gl.domElement);
  const visible = useRef(true);
  const idleSince = useRef(0);
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)"), []);
  const blend = useRef(0);

  useEffect(() => {
    const control = controlRef.current;
    const resume = (): void => { if (!document.hidden && !control.hidden && visible.current) invalidate(); };
    control.invalidate = resume;
    const finish = (event: THREE.Event & { action: THREE.AnimationAction }): void => {
      if (event.action.getClip().name !== control.clip || control.scrub !== undefined) return;
      const release = control.onFinished;
      delete control.onFinished;
      release?.();
    };
    mixer.addEventListener("finished", finish);
    const observer=new IntersectionObserver(([entry])=>{ visible.current=entry.isIntersecting; resume(); });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", resume);
    return () => {
      document.removeEventListener("visibilitychange", resume);
      mixer.removeEventListener("finished", finish);
      observer.disconnect();
      if (control.invalidate === resume) delete control.invalidate;
    };
  }, [canvas,controlRef, invalidate, mixer]);

  useEffect(() => {
    activeClip.current = "Idle";
    revision.current = 0;
    idleSince.current = performance.now();
    actions.get("Idle")?.reset().setEffectiveWeight(1).play();
    onReady?.();
    return () => {
      mixer.stopAllAction();
      scene.traverse(node => {
        if (node instanceof THREE.SkinnedMesh) node.skeleton.dispose();
      });
    };
    // onReady is a stable-enough notification; run once per scene.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions, mixer, scene]);

  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        const material = mesh.material as THREE.MeshStandardMaterial;
        if ("wireframe" in material) material.wireframe = wireframe;
      }
    });
  }, [scene, wireframe]);

  useFrame((_, delta) => {
    const control = controlRef.current;
    if (!group.current || document.hidden || control.hidden || !visible.current) return;

    if (control.clip !== activeClip.current || control.revision!==revision.current) {
      const next = actions.get(control.clip);
      if (next) {
        // Start from the *current* distribution, including interrupted fades.
        const weight = next.isScheduled() ? next.getEffectiveWeight() : 0;
        next.reset().setEffectiveWeight(weight).play();
        blend.current = CLIP_FADE_SECONDS;
        revision.current=control.revision;
        activeClip.current = control.clip;
      }
      // Any real action wakes the loop back up.
      idleSince.current = performance.now();
    }

    const dt = Math.min(delta, .05);
    const stride = control.clip === "Run" || control.clip === "Walk";
    const current = actions.get(control.clip);
    if (blend.current > 0) {
      const fraction = Math.min(1, dt / blend.current);
      for (const action of actions.values()) {
        if (!action.isScheduled()) continue;
        action.setEffectiveWeight(THREE.MathUtils.lerp(action.weight, action === current ? 1 : 0, fraction));
        if (action !== current && fraction === 1) action.stop();
      }
      blend.current -= dt;
    }
    if (current) {
      current.paused = control.scrub !== undefined;
      if (control.scrub !== undefined) current.time = current.getClip().duration * control.scrub;
      current.timeScale = stride ? control.speed ?? 1 : 1;
    }
    const yaw = stride || control.scrub !== undefined ? TRAVEL_YAW : control.clip === "Idle" ? .32 : .58;
    const targetYaw = control.heading * yaw + (control.manualYaw ?? 0);
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      targetYaw,
      12,
      dt,
    );
    mixer.update(dt);

    // Park the canvas while the page is idle: the mascot holds its pose
    // and costs nothing until the scroll controller asks for motion again.
    // The mixer clamps long frames, but parking must not require 64 GPU frames.
    const resting = control.clip === "Idle" &&
      (reduced.matches || performance.now() - idleSince.current >= IDLE_PARK_SECONDS * 1000);
    const active = (!resting && control.scrub === undefined) ||
      blend.current > 0 || Math.abs(targetYaw-group.current.rotation.y) > .001;
    if(canvas.dataset.clip!==activeClip.current) canvas.setAttribute('data-clip',activeClip.current);
    if(canvas.dataset.active!==String(active)) canvas.setAttribute('data-active',String(active));
    if(canvas.dataset.heading!==String(control.heading)) canvas.setAttribute('data-heading',String(control.heading));
    if(active) invalidate();
  });

  return (
    <group ref={group}>
      <primitive object={scene} dispose={null} />
    </group>
  );
}

interface MascotCanvasProps {
  readonly onLost?: () => void;
  readonly controlRef: RefObject<MascotControl>;
  readonly wireframe?: boolean;
  readonly onReady?: () => void;
}

function ContextWatcher({ onLost }: { onLost: () => void }): null {
  const canvas = useThree(state => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [canvas, onLost]);
  return null;
}

export default function MascotCanvas({
  controlRef,
  wireframe = false,
  onReady,
  onLost,
}: MascotCanvasProps) {
  return (
    <Canvas
      frameloop="demand"
      resize={{ offsetSize: true }}
      flat
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.90, 5], rotation:[0,0,0], fov: 23 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      {onLost && <ContextWatcher onLost={onLost} />}
      <ambientLight intensity={1.45} />
      <directionalLight position={[2.2, 3.2, 2.6]} intensity={1.9} />
      <directionalLight position={[-2.4, 1.4, 1.8]} intensity={0.55} />
      <Suspense fallback={null}>
        <MascotRig controlRef={controlRef} wireframe={wireframe} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
