import { MARKDOWN_HEADERS } from "@/lib/post-markdown";
import { projectsMarkdown } from "@/lib/project-markdown";
import { getProjects } from "@/lib/project-pages";

export function GET() {
  return new Response(projectsMarkdown(getProjects()), { headers: MARKDOWN_HEADERS });
}
