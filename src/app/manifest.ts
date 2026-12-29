import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${profile.name} (${profile.nickname}) — Portfolio`,
    short_name: profile.nickname,
    description: profile.intro,
    start_url: "/",
    display: "standalone",
    background_color: "#f5f1e8",
    theme_color: "#174b38",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
