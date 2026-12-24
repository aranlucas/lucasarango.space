import { MARKDOWN_HEADERS } from "@/lib/post-markdown";
import { projectToMarkdown } from "@/lib/project-markdown";
import { getProject, getProjects } from "@/lib/project-pages";

// Reached through the rewrites in next.config.ts, from `/projects/:slug.md` or an
// `Accept: text/markdown` request for `/projects/:slug`.
export function generateStaticParams() {
  return getProjects().map(({ slug }) => ({ slug }));
}

type Context = { params: Promise<{ slug: string }> };

export async function GET(_: Request, { params }: Context) {
  const project = getProject((await params).slug);

  if (project === undefined) {
    return new Response("Project not found.\n", { status: 404, headers: MARKDOWN_HEADERS });
  }

  return new Response(projectToMarkdown(project), { headers: MARKDOWN_HEADERS });
}
