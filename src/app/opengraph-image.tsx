import { ImageResponse } from "next/og";
import { ShareCard } from "@/components/seo/share-card";
import { profile } from "@/content/profile";
import { loadPortraitDataUri } from "@/lib/og-assets";

export const runtime = "nodejs";
export const alt = `${profile.name} (aka ${profile.nickname}) - ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage(): Promise<ImageResponse> {
  const imageSrc = await loadPortraitDataUri();
  const host = new URL(profile.siteUrl).host;

  return new ImageResponse(
    <ShareCard
      eyebrow={profile.roleLine}
      title={profile.name}
      description={`aka ${profile.nickname} — ${profile.title}`}
      imageSrc={imageSrc}
      imageAlt={alt}
      footerLeft={host}
      footerRight="Strategy Labs · Inverge · Engineering case studies"
      visualFit="cover"
      titleSize={64}
    />,
    size,
  );
}
