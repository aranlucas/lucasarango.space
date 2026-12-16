import { Blob } from "node:buffer";
import { afterAll, expect, test, vi } from "vitest";

import { render } from "@testing-library/react";
import { renderMarkdown } from "@/lib/render-markdown";

// Shiki decompresses its WASM with Blob.stream(), which jsdom lacks.
vi.stubGlobal("Blob", Blob);

afterAll(() => {
  vi.unstubAllGlobals();
});

test.each([
  ["system-design-entry", 720],
  ["roomform-studio", 1000],
] as const)(
  "sizes and defers the local %s screenshot while preserving Markdown text",
  async (name, height) => {
    const { container } = render(
      await renderMarkdown(`![A screenshot](/case-studies/${name}.webp "Screenshot caption")`),
    );

    const html = container.innerHTML;

    expect(html).toContain(`src="/case-studies/${name}.webp"`);
    expect(html).toContain('alt="A screenshot"');
    expect(html).toContain('title="Screenshot caption"');
    expect(html).toContain('width="1280"');
    expect(html).toContain(`height="${height}"`);
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('decoding="async"');
    expect(html).toContain(`srcset="/_next/image?url=%2Fcase-studies%2F${name}.webp`);
    expect(html).toContain('sizes="(min-width: 36rem) 34rem, calc(100vw - 2rem)"');
    expect(html).not.toContain("[object Object]");
  },
);

test.each(["/another-image.webp", "https://example.com/image.webp"])(
  "preserves the default Markdown behavior for %s",
  async (url) => {
    const { container } = render(await renderMarkdown(`![Another image](${url} "Caption")`));

    const expected = new DOMParser().parseFromString(
      `<p><img src="${url}" alt="Another image" title="Caption"></p>`,
      "text/html",
    );

    expect(container.childNodes).toHaveLength(1);
    expect(expected.body.firstChild?.isEqualNode(container.firstChild)).toBe(true);
  },
);
