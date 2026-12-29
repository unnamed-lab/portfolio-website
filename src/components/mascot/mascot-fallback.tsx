import Image from "next/image";
import { useEffect, useRef } from "react";
import type { MascotClipName } from "./mascot-waypoints";

interface MascotFallbackProps {
  readonly clip: MascotClipName;
}

export default function MascotFallback({ clip }: MascotFallbackProps): React.JSX.Element {
  const moving = clip === "Walk" || clip === "Run";
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!moving || !node) return;
    let frame = 0;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      frame = (frame + 1) % 8;
      node.src = `/models/mascot-stride-${frame}.webp`;
    }, clip === "Run" ? 82 : 125);
    return () => window.clearInterval(timer);
  }, [clip, moving]);
  const pose = ["Wave", "Point", "Jump", "Land", "Inspect"].includes(clip) ? `pose-${clip.toLowerCase()}` : "front";
  const image = moving ? "stride-0" : pose;
  return (
    <div className={`h-full w-full ${moving ? "mascot-bob" : ""}`}>
      <Image
        ref={ref}
        src={`/models/mascot-${image}.webp`}
        unoptimized
        width={128}
        height={192}
        style={image !== "front" ? { transform: "scaleX(var(--mascot-direction, 1))" } : undefined}
        alt=""
        aria-hidden
        draggable={false}
        className="h-full w-full select-none object-contain"
      />
    </div>
  );
}
