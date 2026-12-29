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

/**
 * Scroll storyboard (mirrors docs/PORTFOLIO_DESIGN_SPEC.md section 6):
 * hero arrival -> run to selected work -> inspect -> jump divider ->
 * inspect thinking -> walk/point -> inspect beyond -> metrics pause -> wave at contact.
 * Positions keep the mascot near edges/bottom so it never covers copy or CTAs.
 */
export const MASCOT_WAYPOINTS: MascotWaypoint[] = [
  { progress: 0.0, xVw: 8, bottomVh: 13, pauseClip: "Idle", label: "Hero arrival" },
  { progress: 0.1, xVw: 74, bottomVh: 10, pauseClip: "Inspect", label: "Selected work" },
  { progress: 0.24, xVw: 62, bottomVh: 8, pauseClip: "Idle", label: "Divider jump" },
  { progress: 0.38, xVw: 9, bottomVh: 24, pauseClip: "Inspect", label: "How I think" },
  { progress: 0.52, xVw: 80, bottomVh: 12, pauseClip: "Point", label: "Beyond the code" },
  { progress: 0.66, xVw: 84, bottomVh: 28, pauseClip: "Inspect", label: "Project detail" },
  { progress: 0.8, xVw: 68, bottomVh: 15, pauseClip: "Idle", label: "Impact metrics" },
  { progress: 1.0, xVw: 76, bottomVh: 18, pauseClip: "Wave", label: "Contact" },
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
