"use client";

import React, { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as THREE from "three";
import type { MascotControl } from "./mascot-control";
import type { MascotClipName } from "./mascot-waypoints";

const MODEL_PATH = "/models/mascot.glb";
const CLIP_FADE_SECONDS = 0.25;
/** One-shot clips: finish on the last frame instead of looping. */
const CLAMP_CLIPS: MascotClipName[] = ["Jump", "Land"];
/** Radians of body turn when travelling sideways (kept in 3/4, never full profile/back). */
const TRAVEL_YAW = 0.95;
/** Seconds of complete stillness before the render loop parks itself. */
const IDLE_PARK_SECONDS = 2.5;

interface MascotRigProps {
  readonly controlRef: RefObject<MascotControl>;
  readonly wireframe: boolean;
  readonly onReady?: () => void;
}

function MascotRig({ controlRef, wireframe, onReady }: MascotRigProps) {
  const { scene, animations } = useLoader(GLTFLoader, MODEL_PATH);
  const group = useRef<THREE.Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene]);
  const actions = useMemo(() => {
    const map = new Map<string, THREE.AnimationAction>();
    for (const clip of animations) {
      const isClamp = CLAMP_CLIPS.includes(clip.name as MascotClipName);
      const action = mixer.clipAction(clip);
      action.setLoop(isClamp ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
      action.clampWhenFinished = isClamp;
      action.enabled = true;
      map.set(clip.name, action);
    }
    return map;
  }, [animations, mixer]);
  const activeClip = useRef<string>("Idle");
  const stillFor = useRef(0);

  useEffect(() => {
    const control = controlRef.current;
    control.invalidate = invalidate;
    const resume = (): void => { if (!document.hidden) invalidate(); };
    document.addEventListener("visibilitychange", resume);
    return () => {
      document.removeEventListener("visibilitychange", resume);
      if (control.invalidate === invalidate) delete control.invalidate;
    };
  }, [controlRef, invalidate]);

  useEffect(() => {
    actions.get("Idle")?.reset().setEffectiveWeight(1).play();
    onReady?.();
    return () => {
      mixer.stopAllAction();
    };
    // onReady is a stable-enough notification; run once per scene.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions, mixer]);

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
    if (!control || !group.current || document.hidden) return;

    if (control.clip !== activeClip.current) {
      const next = actions.get(control.clip);
      if (next) {
        next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1)
          .fadeIn(CLIP_FADE_SECONDS).play();
        actions.get(activeClip.current)?.fadeOut(CLIP_FADE_SECONDS);
        activeClip.current = control.clip;
      }
      // Any real action wakes the loop back up.
      stillFor.current = 0;
    }

    const targetYaw =
      control.heading * TRAVEL_YAW + (control.manualYaw ?? 0);
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      targetYaw,
      6,
      delta,
    );
    mixer.update(Math.min(delta, 0.05));

    // Park the canvas while the page is idle: the mascot holds its pose
    // and costs nothing until the scroll controller asks for motion again.
    const isStill = control.clip === "Idle" && control.heading === 0;
    stillFor.current = isStill ? stillFor.current + Math.min(delta, 0.05) : 0;
    if (stillFor.current < IDLE_PARK_SECONDS) invalidate();
  });

  return (
    <group ref={group}>
      <primitive object={scene} />
    </group>
  );
}

interface MascotCanvasProps {
  readonly controlRef: RefObject<MascotControl>;
  readonly wireframe?: boolean;
  readonly onReady?: () => void;
}

export default function MascotCanvas({
  controlRef,
  wireframe = false,
  onReady,
}: MascotCanvasProps) {
  return (
    <Canvas
      frameloop={onReady ? "demand" : "always"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.78, 3.0], fov: 33 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      <ambientLight intensity={0.95} />
      <directionalLight position={[2.2, 3.2, 2.6]} intensity={1.9} />
      <directionalLight position={[-2.4, 1.4, 1.8]} intensity={0.55} />
      <Suspense fallback={null}>
        <MascotRig controlRef={controlRef} wireframe={wireframe} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
