import type { CaseStudy } from "@/content/projects";
import { profile } from "@/content/profile";

const SHARE_DESCRIPTION_LIMIT = 160;

export function shareTitleForProject(project: Pick<CaseStudy, "title">): string {
  return `${project.title} case study`;
}

export function shareDescription(summary: string): string {
  const text = summary.trim().replace(/\s+/g, " ");
  if (text.length <= SHARE_DESCRIPTION_LIMIT) return text;

  const limit = SHARE_DESCRIPTION_LIMIT - 1;
  const truncated = text.slice(0, limit);
  const lastSpace = truncated.lastIndexOf(" ");
  const cut = lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated;
  return `${cut.trimEnd()}…`;
}

export function shareSiteName(): string {
  return `${profile.name} (${profile.nickname})`;
}

export function shareImageAlt(project: Pick<CaseStudy, "title" | "alt">): string {
  return `${project.title} case study preview: ${project.alt}`;
}
