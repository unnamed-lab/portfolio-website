"use client";

/* eslint-disable react/no-unknown-property -- R3F intrinsic elements (<primitive>, lights) are not DOM properties */
import React, { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import type { MascotControl } from "./mascot-control";
import type { MascotClipName } from "./mascot-waypoints";

const MODEL_PATH = "/models/mascot.glb";
const CLIP_FADE_SECONDS = 0.25;
/** One-shot clips: finish on the last frame instead of looping. */
const CLAMP_CLIPS: MascotClipName[] = ["Jump", "Land"];
/** Radians of body turn when travelling sideways (kept in 3/4, never full profile/back). */
const TRAVEL_YAW = 0.95;

interface MascotRigProps {
  readonly controlRef: RefObject<MascotControl>;
  readonly wireframe: boolean;
}

function MascotRig({ controlRef, wireframe }: MascotRigProps) {
  const { scene, animations } = useLoader(GLTFLoader, MODEL_PATH);
  const group = useRef<THREE.Group>(null);
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene]);
  const actions = useMemo(() => {
    const map = new Map<string, THREE.AnimationAction>();
    for (const clip of animations) {
      const action = mixer.clipAction(clip);
      action.setLoop(
        CLAMP_CLIPS.includes(clip.name as MascotClipName)
          ? THREE.LoopOnce
          : THREE.LoopRepeat,
        Infinity,
      );
      action.clampWhenFinished = CLAMP_CLIPS.includes(
        clip.name as MascotClipName,
      );
      action.enabled = true;
      map.set(clip.name, action);
    }
    return map;
  }, [animations, mixer]);
  const activeClip = useRef<string>("Idle");

  useEffect(() => {
    actions.get("Idle")?.reset().setEffectiveWeight(1).play();
    return () => {
      mixer.stopAllAction();
    };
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
}

export default function MascotCanvas({
  controlRef,
  wireframe = false,
}: MascotCanvasProps) {
  return (
    <Canvas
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
        <MascotRig controlRef={controlRef} wireframe={wireframe} />
      </Suspense>
    </Canvas>
  );
}
