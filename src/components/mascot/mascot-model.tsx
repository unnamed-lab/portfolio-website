"use client";

import React, { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import * as THREE from "three";
import type { MascotControl } from "./mascot-control";
import { framePerspectiveCamera, paperGeometry, trackFrame } from './paper-path';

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

  useFrame(({camera,size,gl}, delta) => {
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

    // Do not spend the parked interval on the first frame of a new gesture.
    const dt = Math.min(delta, canvas.dataset.active==='false' ? .033 : .1);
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
    let targetYaw = control.heading * yaw + (control.manualYaw ?? 0);
    const lens=control.lens;
    let lensHandled=false;
    let orientationDelta=0;
    if(lens && camera instanceof THREE.PerspectiveCamera){
      lensHandled=true;
      framePerspectiveCamera(camera,lens,size.width,size.height);
      const frame=trackFrame(lens.distance);
      group.current.position.copy(frame.point);
      const facing = (stride || control.scrub !== undefined)
        ? frame.tangent.clone().multiplyScalar(control.heading===1?-1:1)
        : camera.position.clone().sub(frame.point).setY(0);
      if(!stride && control.scrub === undefined){
        if(facing.lengthSq()<1e-6) facing.copy(frame.tangent);
        facing.normalize().applyAxisAngle(frame.up, control.clip==="Idle" && lens.distance<.1 ? 0 : control.clip==="Idle" ? -.38 : -.18);
      }
      facing.normalize();
      const side = new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0), facing).normalize();
      const surfaceUp = new THREE.Vector3().crossVectors(facing, side).normalize();
      const targetQuaternion = new THREE.Quaternion().setFromRotationMatrix(
        new THREE.Matrix4().makeBasis(side, surfaceUp, facing),
      );
      const travelLocked = stride || control.scrub !== undefined;
      group.current.quaternion.slerp(targetQuaternion, travelLocked ? 1 : 1-Math.exp(-10*dt));
      orientationDelta=group.current.quaternion.angleTo(targetQuaternion);
      targetYaw=Math.atan2(facing.x,facing.z);
      if(stride && current){
        current.paused=true;
        current.time=(control.phase??0)*current.getClip().duration;
      }
      canvas.setAttribute('data-distance',lens.distance.toFixed(4));
      if(gl.info.render.calls && !canvas.dataset.draws){
        canvas.setAttribute('data-draws',String(gl.info.render.calls));
        canvas.setAttribute('data-triangles',String(gl.info.render.triangles));
      }
    }
    if(!lensHandled) group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      targetYaw,
      12,
      dt,
    );
    // One-shots use visible time after their first frame. A low presentation
    // rate must not stretch a one-second reaction into a multi-second hold.
    const timed = control.onFinished && control.scrub === undefined && blend.current <= 0;
    mixer.update(timed ? Math.min(delta, .5) : dt);

    // Park the canvas while the page is idle: the mascot holds its pose
    // and costs nothing until the scroll controller asks for motion again.
    // The mixer clamps long frames, but parking must not require 64 GPU frames.
    const resting = control.clip === "Idle" &&
      (reduced.matches || performance.now() - idleSince.current >= IDLE_PARK_SECONDS * 1000);
    const active = (!resting && control.scrub === undefined && !(stride && lens)) ||
      blend.current > 0 || (lensHandled ? orientationDelta > .001 : Math.abs(targetYaw-group.current.rotation.y) > .001);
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
  readonly landscape?: boolean;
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

function Paper({controlRef}:{controlRef:RefObject<MascotControl>}) {
  const compact=useThree(state=>state.size.width<920);
  const geometry=useMemo(()=>paperGeometry(compact),[compact]);
  const shadow=useRef<THREE.Group>(null);
  const shadowMatrix=useMemo(()=>new THREE.Matrix4(),[]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  useFrame(()=>{
    const lens=controlRef.current.lens;
    if(!shadow.current || !lens) return;
    const frame=trackFrame(lens.distance);
    shadow.current.position.copy(frame.point).addScaledVector(frame.up,.015);
    shadow.current.quaternion.setFromRotationMatrix(shadowMatrix.makeBasis(frame.lateral,frame.up,frame.tangent));
  });
  return <>
    <mesh geometry={geometry}><meshBasicMaterial vertexColors side={THREE.DoubleSide}/></mesh>
    <group ref={shadow}>
      <mesh rotation-x={-Math.PI/2}>
      <planeGeometry args={[1.25,1.05]}/>
      <shaderMaterial transparent depthWrite={false}
        vertexShader="varying vec2 v; void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }"
        fragmentShader="varying vec2 v; void main(){gl_FragColor=vec4(.06,.18,.14,.34*exp(-19.*dot(v,v)));}"/>
      </mesh>
    </group>
  </>;
}

export default function MascotCanvas({
  landscape=false,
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
      dpr={landscape ? [1, 1.25] : [1, 1.5]}
      camera={landscape ? { position: [0, 2.4, 10], fov: 46, near: .1, far: 180 } : { position: [0, 0.90, 5], rotation:[0,0,0], fov: 23 }}
      gl={{ alpha: true, antialias: !landscape, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      {onLost && <ContextWatcher onLost={onLost} />}
      <ambientLight intensity={1.45} />
      <directionalLight position={[2.2, 3.2, 2.6]} intensity={1.9} />
      <directionalLight position={[-2.4, 1.4, 1.8]} intensity={0.55} />
      <Suspense fallback={null}>
        {landscape && <Paper controlRef={controlRef}/>}
        <MascotRig controlRef={controlRef} wireframe={wireframe} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
