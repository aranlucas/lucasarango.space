import type { Metadata } from "next";

import { PageTransition } from "@/components/page-transition";
import { getProjects } from "@/lib/project-pages";
import { markdownAlternate, projectMarkdownPath, projectPath, SITE } from "@/lib/site";

import { findProject } from "./find-project";
import { ProjectContent } from "./project-content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProjects().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, name, description } = await findProject(params);

  return {
    title: name,
    description,
    alternates: {
      canonical: projectPath(slug),
      types: markdownAlternate(projectMarkdownPath(slug)),
    },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      title: name,
      description,
      url: projectPath(slug),
    },
  };
}

export default function ProjectPage({ params }: Props) {
  return (
    <PageTransition>
      <ProjectContent params={params} />
    </PageTransition>
  );
}
