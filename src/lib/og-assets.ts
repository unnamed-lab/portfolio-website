import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { CaseStudy as ProjectCaseStudy } from "@/content/projects";

type VisualProject = Pick<ProjectCaseStudy, "visual" | "media">;

export const PORTRAIT_PATH = "public/headshot.jpg";

export function projectVisualPath(project: VisualProject): string {
  return project.media === "diagram"
    ? `public/diagrams/${project.visual}.svg`
    : `public/work/${project.visual}.webp`;
}

async function readPublicFile(relativePath: string): Promise<Buffer> {
  const publicPath = relativePath.replace(/^public\//, "");
  return readFile(path.join(process.cwd(), "public", publicPath));
}

async function toPngDataUri(input: Buffer, project?: ProjectCaseStudy): Promise<string> {
  const isDiagram = project?.media === "diagram";
  const pipeline = isDiagram ? sharp(input, { density: 144 }) : sharp(input);

  const resized = pipeline.resize(880, 560, {
    fit: "contain",
    background: { r: 255, g: 254, b: 250, alpha: 1 },
  });

  const output = await resized.png().toBuffer();
  return `data:image/png;base64,${output.toString("base64")}`;
}

export async function loadProjectVisualDataUri(project: ProjectCaseStudy): Promise<string> {
  const input = await readPublicFile(projectVisualPath(project));
  return toPngDataUri(input, project);
}

export async function loadPortraitDataUri(): Promise<string> {
  const input = await readPublicFile(PORTRAIT_PATH);
  const output = await sharp(input)
    .resize(480, 630, { fit: "cover", position: "top" })
    .png()
    .toBuffer();
  return `data:image/png;base64,${output.toString("base64")}`;
}
