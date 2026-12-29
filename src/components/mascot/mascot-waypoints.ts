export type MascotClipName =
  | "Idle" | "Run" | "Walk" | "Jump" | "Land" | "Slide"
  | "Inspect" | "Point" | "Wave" | "PushAway";

export interface Anchor {
  at: number;
  x: number;
  y: number;
  pose?: MascotClipName;
  id?: string;
  hold?: number;
  look?: -1 | 0 | 1;
  scale?: number;
  arc?: number;
  /** Keep the feet on the same document rule while scrolling across it. */
  track?: boolean;
}

interface JourneySample {
  x: number;
  y: number;
  heading: -1 | 0 | 1;
  nearest: Anchor;
  scale: number;
}

export function sampleJourney(at: number, marks: Anchor[], direction: number, arc: number): JourneySample {
  const end = marks.findIndex((point, i) => i > 0 && point.at >= at);
  const index = end < 0 ? marks.length - 1 : end;
  const a = marks[index - 1];
  const b = marks[index];
  const p = Math.min(1, Math.max(0, (at - a.at) / Math.max(1, b.at - a.at)));
  const t = p * p * (3 - 2 * p);
  const heading = Math.sign((b.x - a.x || a.look || b.look || 1) * direction) as -1 | 0 | 1;
  const y = a.y + (b.y - a.y) * (b.track ? p : t);
  return {
    x: a.x + (b.x - a.x) * t,
    y: y - 4 * (b.arc ?? arc) * t * (1 - t),
    scale: (a.scale ?? 1) * (1 - t) + (b.scale ?? 1) * t,
    heading,
    nearest: t < 0.5 ? a : b,
  };
}

export function crossesDivider(from: number, to: number, divider: number, viewport: number): boolean {
  return Math.abs(to - from) < viewport && (from < divider) !== (to < divider);
}

/** Approximate the resting silhouette in units of the render frame height. */
export function overMascot(x: number, y: number, margin = 0): boolean {
  const dx = Math.abs(x);
  if (y < 0.1 - margin || y > 0.95 + margin) return false;
  if (y < 0.37) return (dx / (0.14 + margin)) ** 2 + ((y - 0.24) / (0.14 + margin)) ** 2 <= 1;
  if (y < 0.64) return dx <= 0.12 + margin;
  return Math.abs(dx - 0.09) <= 0.05 + margin;
}
