import { crossesDivider, sampleJourney, type Anchor, type MascotClipName } from "./mascot-waypoints";
import type { Lens } from './paper-path';

/**
 * Mutable control channel between the scroll controller (writer) and the
 * 3D model (reader in useFrame). A ref object avoids React re-renders
 * on every scroll/animation frame.
 */
export interface MascotControl {
  lens?: Lens & { reach: number };
  phase?: number;
  invalidate?: () => void;
  /** Once the rig is mounted, release gestures on the mixer's final frame. */
  onFinished?: () => void;
  hidden?: boolean;
  speed?: number;
  scrub?: number;
  revision: number;
  clip: MascotClipName;
  /** -1 travelling left, 0 facing viewer, 1 travelling right */
  heading: -1 | 0 | 1;
  /** Preview-page drag override, radians added to the model yaw */
  manualYaw?: number;
  /** Preview-page wireframe toggle */
  wireframe?: boolean;
}

export function createMascotControl(): MascotControl {
  return { clip: "Idle", heading: 0, manualYaw: 0, revision: 0 };
}

const DURATION = { Jump:633, Land:433, Slide:1033, Point:1433, Inspect:1633, Wave:1333, PushAway:1133 };
type Facing = MascotControl["heading"];
export interface Director {
  move(at: number, marks: Anchor[], divider: number, arc: number, velocity: number, refresh?: boolean): ReturnType<typeof sampleJourney>;
  perform(clip: MascotClipName, facing?: Facing): void;
  cancel(): void;
}

export function createDirector(control: MascotControl, notify: (clip: MascotClipName) => void): Director {
  let previous = 0;
  let previousDivider: number | undefined;
  let settledInHop = false;
  let lastPose: string | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let direction = 1;

  function play(clip: MascotClipName, facing: Facing = 0, restart = false, scrub?: number): void {
    const changed = clip !== control.clip;
    if (restart || changed) control.revision++;
    control.clip = clip;
    control.heading = facing;
    control.scrub = scrub;
    control.invalidate?.();
    if (changed || restart) notify(clip);
  }
  function cancel(): void {
    clearTimeout(timer);
    delete control.onFinished;
  }
  function perform(clip: MascotClipName, facing: Facing = 0): void {
    cancel();
    const rest = clip === "PushAway" ? control.heading : facing;
    play(clip, facing, true);
    if (clip === "Idle" || clip === "Walk" || clip === "Run") return;
    const finish = (): void => {
      if (clip === "Jump") perform("Land", facing);
      else play("Idle", rest);
    };
    if (control.invalidate) control.onFinished = finish;
    else timer = setTimeout(finish, DURATION[clip]);
  }
  function move(at: number, marks: Anchor[], divider: number, arc: number, velocity: number, refresh=false) {
    const delta = at - previous;
    const from = previous;
    if (delta && !refresh) direction = Math.sign(delta);
    previous = at;
    const sample = sampleJourney(at, marks, direction, arc);
    const target = sample.nearest;
    const distance = Math.abs(at - target.at);
    const hold = target.hold ?? 60;
    const offset = at - divider;
    const sameDivider = previousDivider === divider;
    previousDivider = divider;
    const inHop = offset >= -104 && offset <= 72;
    if (!inHop || !sameDivider) settledInHop = false;
    // Re-measuring an unchanged path must not cancel a stride, hover or landing.
    if (sameDivider && !delta && (inHop || refresh)) return sample;
    // A wheel step can clear the entire takeoff and landing span in one tick.
    if (!refresh && sameDivider && !inHop && (from < divider - 104 || from > divider + 72) &&
        crossesDivider(from, at, divider, 400)) {
      lastPose = undefined;
      perform("Jump", sample.heading);
      return sample;
    }
    if (inHop && !settledInHop) {
      cancel();
      lastPose = undefined;
      const clip = offset < 0 ? "Jump" : "Land";
      const progress = offset < 0 ? 1 + offset / 104 : offset / 72;
      play(clip, sample.heading, false, progress);
      // Release the playhead without resetting it. Further movement cancels
      // both this release and any remaining landing before changing scene.
      timer = setTimeout(() => {
        settledInHop = true;
        play(clip, sample.heading);
        timer = setTimeout(() => {
          if (clip === "Jump") perform("Land", sample.heading);
          else play("Idle", target.look);
        }, DURATION[clip] * (1 - progress));
      }, 170);
      return sample;
    }
    if (target.pose && target.id && distance <= hold) {
      if (lastPose !== target.id) {
        lastPose = target.id;
        perform(target.pose, target.look);
      }
      return sample;
    }
    if (lastPose && lastPose === target.id && distance < hold + 16) return sample;
    lastPose = undefined;
    if (!delta && !refresh) return sample;
    cancel();
    if (refresh || at === 0) {
      play("Idle", target.look);
      return sample;
    }
    const speed = Math.abs(velocity);
    const slow = ["thinking", "stack", "about", "beyond", "impact", "contact"].includes(target.id ?? "");
    const running = !slow && speed > (control.clip === "Run" ? 650 : 950);
    control.speed = Math.min(slow ? 1 : 1.4, .74 + speed / 2600);
    play(running ? "Run" : "Walk", sample.heading);
    timer = setTimeout(() => play("Idle", target.look), 170);
    return sample;
  }
  return {move,perform,cancel};
}
