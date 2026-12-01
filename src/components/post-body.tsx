import { cacheLife } from "next/cache";

import { renderMarkdown } from "@/lib/render-markdown";

type PostBodyProps = { markdown: string };

export async function PostBody({ markdown }: PostBodyProps) {
  "use cache";
  cacheLife("max");

  const content = await renderMarkdown(markdown);

  return (
    <div className="prose prose-lg max-w-none wrap-break-word prose-headings:font-semibold prose-h2:mbs-11 prose-pre:rounded-md prose-pre:text-sm prose-pre:leading-relaxed">
      {content}
    </div>
  );
}
