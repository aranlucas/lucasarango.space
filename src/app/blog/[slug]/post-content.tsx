import { PostBody } from "@/components/post-body";
import { PostHeader } from "@/components/post-header";
import { PostNav } from "@/components/post-nav-link";
import { ReadNext } from "@/components/read-next";
import { ReceiptStamp } from "@/components/receipt/receipt-stamp";
import { getAllPosts } from "@/lib/api";

import { getPost } from "./get-post";

type Props = { params: Promise<{ slug: string }> };

/** Published posts are static; render their content before the shell can paint. */
export async function PostContent({ params }: Props) {
  const post = await getPost(params);
  const posts = getAllPosts();

  return (
    <>
      <PostHeader post={post} />
      <PostBody markdown={post.content} />
      {/* Keyed so the next article starts unread instead of inheriting this one's foot. */}
      <ReceiptStamp key={post.slug} slug={post.slug} />
      <ReadNext post={post} posts={posts} />
      <PostNav post={post} posts={posts} />
    </>
  );
}
