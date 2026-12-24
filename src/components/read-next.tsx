import { PostList } from "@/components/post-list";
import { ProjectLine } from "@/components/project-line";
import { SectionHeading } from "@/components/section-heading";
import type { Post } from "@/interfaces/post";
import { getPostProject } from "@/lib/project-pages";
import { relatedPosts } from "@/lib/related-posts";

type ReadNextProps = { post: Post; posts: Post[] };

/** The foot of an article: the project it belongs to, then up to two related posts. */
export function ReadNext({ post, posts }: ReadNextProps) {
  const project = getPostProject(post);
  const related = relatedPosts(post, posts, project?.posts);

  if (project === undefined && related.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="read-next">
      <hr />
      <SectionHeading id="read-next">Read next</SectionHeading>
      {project !== undefined && <ProjectLine project={project} />}
      {/* Older and Newer can name the same post, and only one title can hold the morph. */}
      {related.length > 0 && <PostList posts={related} morph={false} />}
    </section>
  );
}
