import React from "react";
import type { Metadata } from "next";
import MascotPreview from "@/components/mascot/mascot-preview";

export const metadata: Metadata = {
  title: "3D Mascot Preview — Anuoluwa S. Adebayo",
  robots: { index: false, follow: false },
};

export default function MascotPreviewPage() {
  return (
    <main className="min-h-screen bg-neutral-950 font-sans">
      <MascotPreview />
    </main>
  );
}
