import { PostTitleTransition } from "@/components/page-transition";
import type { Post } from "@/interfaces/post";
import { SITE } from "@/lib/site";
import { formatDate } from "@/lib/utils";

type PostHeaderProps = { post: Post };

export function PostHeader({ post }: PostHeaderProps) {
  return (
    <header className="mbe-2">
      <div className="article-title">
        <PostTitleTransition slug={post.slug}>
          <h1>{post.title}</h1>
        </PostTitleTransition>
      </div>
      <div className="post-meta">
        <span>{SITE.name}</span>
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span>{post.readingMinutes} min read</span>
      </div>
      <hr />
    </header>
  );
}
