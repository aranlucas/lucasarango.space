import { ogImage, OG_SIZE } from "@/lib/og";
import { getProjects } from "@/lib/project-pages";
import { SITE } from "@/lib/site";

import { findProject } from "./find-project";

type ImageProps = { params: Promise<{ slug: string }> };

export const alt = `A project by ${SITE.name}`;

export const size = OG_SIZE;

export const contentType = "image/png";

export function generateStaticParams() {
  return getProjects().map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: ImageProps) {
  const project = await findProject(params);

  return ogImage({
    eyebrow: `${SITE.name} · Projects`,
    title: project.name,
    footer: project.status,
  });
}
