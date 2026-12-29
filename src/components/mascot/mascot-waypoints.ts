export type MascotClipName =
  | "Idle"
  | "Walk"
  | "Run"
  | "Jump"
  | "Land"
  | "Slide"
  | "Inspect"
  | "Point"
  | "Wave";

export interface MascotWaypoint {
  /** Scroll progress over the whole document, 0..1 */
  progress: number;
  /** Horizontal position, viewport-width percent (centre of the mascot) */
  xVw: number;
  /** Distance from viewport bottom, viewport-height percent (feet) */
  bottomVh: number;
  /** Clip played while dwelling at this stop */
  pauseClip: MascotClipName;
  label: string;
}

/** Scroll progress at which the one-shot Jump → Land divider beat fires. */
export const JUMP_PROGRESS = 0.28;

/**
 * Desktop storyboard (mirrors the spec §6 table). Anchors are overall
 * document progress; sections occupy roughly: hero 0–.10, work .10–.45,
 * thinking .45–.57, experience .57–.69, beyond .69–.79, impact .79–.89,
 * contact .89–1. Positions hug the viewport edges in the page margins so
 * the mascot never sits over headings, copy, metrics or form controls.
 */
export const MASCOT_WAYPOINTS: MascotWaypoint[] = [
  { progress: 0.0, xVw: 6, bottomVh: 10, pauseClip: "Idle", label: "Hero arrival" },
  { progress: 0.1, xVw: 93, bottomVh: 9, pauseClip: "Inspect", label: "Selected work" },
  { progress: JUMP_PROGRESS, xVw: 88, bottomVh: 8, pauseClip: "Idle", label: "Divider jump" },
  { progress: 0.48, xVw: 6, bottomVh: 20, pauseClip: "Inspect", label: "How I think" },
  { progress: 0.62, xVw: 93, bottomVh: 10, pauseClip: "Point", label: "Experience" },
  { progress: 0.74, xVw: 6, bottomVh: 14, pauseClip: "Inspect", label: "Beyond the code" },
  { progress: 0.86, xVw: 93, bottomVh: 12, pauseClip: "Idle", label: "Impact metrics" },
  { progress: 1.0, xVw: 93, bottomVh: 10, pauseClip: "Wave", label: "Contact" },
];

/**
 * Mobile route (2D fallback): right-edge biased, low, few gentle moves.
 * The character is ~46px wide here; it must never cover text or controls.
 */
export const MASCOT_WAYPOINTS_MOBILE: MascotWaypoint[] = [
  { progress: 0.0, xVw: 84, bottomVh: 7, pauseClip: "Idle", label: "Hero arrival" },
  { progress: 0.1, xVw: 86, bottomVh: 6, pauseClip: "Inspect", label: "Selected work" },
  { progress: JUMP_PROGRESS, xVw: 82, bottomVh: 6, pauseClip: "Idle", label: "Divider jump" },
  { progress: 0.48, xVw: 84, bottomVh: 10, pauseClip: "Inspect", label: "How I think" },
  { progress: 0.62, xVw: 86, bottomVh: 7, pauseClip: "Point", label: "Experience" },
  { progress: 0.74, xVw: 82, bottomVh: 9, pauseClip: "Inspect", label: "Beyond the code" },
  { progress: 0.86, xVw: 85, bottomVh: 7, pauseClip: "Idle", label: "Impact metrics" },
  { progress: 1.0, xVw: 84, bottomVh: 8, pauseClip: "Wave", label: "Contact" },
];

/** Progress window around a waypoint that counts as "dwelling" there. */
export const DWELL_WINDOW = 0.022;

export interface JourneySample {
  xVw: number;
  bottomVh: number;
  /** Index of the waypoint segment currently being travelled (0-based) */
  segment: number;
  /** Pause clip of the nearest waypoint when dwelling, otherwise null */
  dwellClip: MascotClipName | null;
  /** Horizontal travel direction, -1 | 0 | 1 */
  heading: -1 | 0 | 1;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function sampleJourney(
  progress: number,
  waypoints: MascotWaypoint[] = MASCOT_WAYPOINTS,
): JourneySample {
  const p = Math.max(0, Math.min(1, progress));
  let seg = waypoints.length - 2;
  for (let i = 0; i < waypoints.length - 1; i += 1) {
    if (p <= waypoints[i + 1].progress) {
      seg = i;
      break;
    }
  }
  const a = waypoints[seg];
  const b = waypoints[seg + 1];
  const span = Math.max(1e-6, b.progress - a.progress);
  const t = smoothstep((p - a.progress) / span);
  const xVw = a.xVw + (b.xVw - a.xVw) * t;
  const bottomVh = a.bottomVh + (b.bottomVh - a.bottomVh) * t;

  let dwellClip: MascotClipName | null = null;
  let best = Infinity;
  for (const wp of waypoints) {
    const d = Math.abs(p - wp.progress);
    if (d < best) {
      best = d;
      dwellClip = wp.pauseClip;
    }
  }
  if (best > DWELL_WINDOW) dwellClip = null;

  const dx = b.xVw - a.xVw;
  const heading = (dx > 0.5 ? 1 : dx < -0.5 ? -1 : 0) as -1 | 0 | 1;
  return { xVw, bottomVh, segment: seg, dwellClip, heading };
}
