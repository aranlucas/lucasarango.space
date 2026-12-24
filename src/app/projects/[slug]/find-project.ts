import { notFound } from "next/navigation";

import { getProject } from "@/lib/project-pages";

type FindProjectOptions = { slug: string };

/** Resolve route params and return the project, or render the 404. */
export async function findProject(params: Promise<FindProjectOptions>) {
  const { slug } = await params;
  const project = getProject(slug);

  if (project === undefined) {
    notFound();
  }

  return project;
}
