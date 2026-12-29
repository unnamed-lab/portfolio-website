import type { MascotClipName } from "./mascot-waypoints";

/**
 * Mutable control channel between the scroll controller (writer) and the
 * 3D model (reader in useFrame). A ref object avoids React re-renders
 * on every scroll/animation frame.
 */
export interface MascotControl {
  invalidate?: () => void;
  clip: MascotClipName;
  /** -1 travelling left, 0 facing viewer, 1 travelling right */
  heading: -1 | 0 | 1;
  /** Preview-page drag override, radians added to the model yaw */
  manualYaw?: number;
  /** Preview-page wireframe toggle */
  wireframe?: boolean;
}

export function createMascotControl(): MascotControl {
  return { clip: "Idle", heading: 0, manualYaw: 0, wireframe: false };
}
