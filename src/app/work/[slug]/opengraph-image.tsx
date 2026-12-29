import { ImageResponse } from "next/og";
import { ShareCard } from "@/components/seo/share-card";
import { caseStudies, getCaseStudy } from "@/content/projects";
import { profile } from "@/content/profile";
import { loadPortraitDataUri, loadProjectVisualDataUri } from "@/lib/og-assets";
import { shareDescription, shareImageAlt, shareSiteName } from "@/lib/seo";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams(): Array<{ slug: string }> {
  return caseStudies.map((project) => ({ slug: project.slug }));
}

function hostFromSiteUrl(): string {
  return new URL(profile.siteUrl).host;
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<ImageResponse> {
  const { slug } = await params;
  const project = getCaseStudy(slug);
  const host = hostFromSiteUrl();

  if (!project) {
    const imageSrc = await loadPortraitDataUri();
    return new ImageResponse(
      <ShareCard
        eyebrow={profile.roleLine}
        title={profile.name}
        description="aka Unnamed — Software Engineer"
        imageSrc={imageSrc}
        imageAlt="Portrait of Anuoluwa S. Adebayo"
        footerLeft={shareSiteName()}
        footerRight={host}
        visualFit="cover"
      />,
      size,
    );
  }

  const imageSrc = await loadProjectVisualDataUri(project);
  const eyebrow = project.status ? `Case study · ${project.status}` : "Case study";

  return new ImageResponse(
    <ShareCard
      eyebrow={eyebrow}
      title={project.title}
      description={shareDescription(project.summary)}
      imageSrc={imageSrc}
      imageAlt={shareImageAlt(project)}
      footerLeft={shareSiteName()}
      footerRight={host}
      visualFit="contain"
    />,
    size,
  );
}
