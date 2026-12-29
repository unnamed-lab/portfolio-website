import React from "react";

interface MascotFallbackProps {
  /** Gentle vertical bob while travelling (never used under reduced motion). */
  readonly bobbing?: boolean;
}

// Static 2D mascot used on mobile, under reduced-motion/save-data, and when
// WebGL or the GLB is unavailable. Same illustration the 3D model was built from.
export default function MascotFallback({ bobbing = false }: MascotFallbackProps) {
  return (
    <div className={`h-full w-full ${bobbing ? "mascot-bob" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny decorative fallback, no optimisation needed */}
      <img
        src="/profile.png"
        alt=""
        aria-hidden
        draggable={false}
        className="h-full w-full select-none object-contain"
      />
    </div>
  );
}
