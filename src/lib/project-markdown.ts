import type { ProjectWithPosts } from "@/lib/project-pages";
import { postLink, projectMarkdownPath, projectPath, projectUrl, SITE } from "@/lib/site";

const postItems = (project: ProjectWithPosts) =>
  project.posts.map((post) => `- ${postLink(post.title, post.slug)}: ${post.summary}`).join("\n");

/** A project as agents receive it: the facts as frontmatter, then the text its page shows. */
export function projectToMarkdown(project: ProjectWithPosts) {
  // JSON strings are valid YAML scalars, so any punctuation stays intact.
  const frontmatter = [
    `title: ${JSON.stringify(project.name)}`,
    `author: ${JSON.stringify(SITE.name)}`,
    `url: ${projectPath(project.slug)}`,
    `canonical_url: ${projectUrl(project.slug)}`,
    `summary: ${JSON.stringify(project.description)}`,
    `status: ${JSON.stringify(project.status)}`,
    `status_checked: ${project.checked}`,
    `source: ${project.source}`,
    ...(project.demo === undefined ? [] : [`hosted_app: ${project.demo}`]),
  ].join("\n");

  const posts =
    project.posts.length > 0 ? `\n\n## Posts, in reading order\n\n${postItems(project)}` : "";

  return `---\n${frontmatter}\n---\n\n# ${project.name}\n\n${project.description}\n\n${project.about}\n\n## Where it stands\n\n${project.now}${posts}\n`;
}

/** The home page's projects in one document, with links agents can share. */
export function projectsMarkdown(projects: readonly ProjectWithPosts[]) {
  const sections = projects.map((project) => {
    const links = [
      `- [Project page](${projectUrl(project.slug)}) ([Markdown](${SITE.url}${projectMarkdownPath(project.slug)}))`,
      `- [Source](${project.source})`,
      ...(project.demo === undefined ? [] : [`- [Hosted app](${project.demo})`]),
      ...project.posts.map((post) => `- Post: ${postLink(post.title, post.slug)}`),
    ].join("\n");

    return `## ${project.name}\n\n${project.description}\n\nStatus: ${project.status}\n\n${links}`;
  });

  return `# Projects by ${SITE.name}\n\n${sections.join("\n\n")}\n`;
}
