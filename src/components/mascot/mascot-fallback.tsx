import Image from "next/image";

interface MascotFallbackProps {
  /** Gentle vertical bob while travelling (never used under reduced motion). */
  readonly bobbing?: boolean;
}

// Static 2D mascot used on mobile, under reduced-motion/save-data, and when
// WebGL or the GLB is unavailable. Same illustration the 3D model was built from.
export default function MascotFallback({ bobbing = false }: MascotFallbackProps): React.JSX.Element {
  return (
    <div className={`h-full w-full ${bobbing ? "mascot-bob" : ""}`}>
      <Image
        src="/profile.png"
        width={144}
        height={144}
        sizes="(min-width: 768px) 72px, 48px"
        alt=""
        aria-hidden
        draggable={false}
        className="h-full w-full select-none object-contain"
      />
    </div>
  );
}
