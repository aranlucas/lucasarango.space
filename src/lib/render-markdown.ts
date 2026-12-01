import { rehypePrettyCode } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { isValidElement } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

import { markdownImage } from "@/lib/markdown-images";

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { handlers: { image: markdownImage } })
  .use(rehypeSlug)
  .use(rehypePrettyCode, {
    theme: { light: "github-light", dark: "github-dark-dimmed" },
    keepBackground: false,
  });

export async function renderMarkdown(markdown: string) {
  const tree = await processor.run(processor.parse(markdown));

  const element: unknown = toJsxRuntime(tree, { Fragment, jsx, jsxs });

  if (!isValidElement(element)) {
    throw new TypeError("Expected a React element from the Markdown renderer");
  }

  return element;
}
