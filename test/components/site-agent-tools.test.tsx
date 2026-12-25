import { act, render } from "@testing-library/react";
import type { WebMCPToolResponse } from "use-webmcp-tool";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import type { ListPostsArgs, ReadPostArgs } from "@/lib/site-agent-inputs";

import { SiteAgentTools } from "@/components/site-agent-tools";

type SiteAgentToolsTestProps = { signal: AbortSignal };

function mount() {
  return act(() => Promise.resolve(render(<SiteAgentTools />)));
}

type ToolArgs = ListPostsArgs & ReadPostArgs;

type Tool = {
  name: string;
  execute: (args: ToolArgs, options: { signal: AbortSignal }) => Promise<WebMCPToolResponse>;
};

const tools = new Map<string, Tool>();

const fetchMock = vi.fn<typeof fetch>();

const POST = "---\ntitle: Hello world\n---\n\n# Hello world\n\nBody.\n";

const MARKDOWN_ROUTES = new Map<unknown, string>([
  ["/blog/sitemap.md", "the blog index"],
  ["/blog/hello-world.md", POST],
]);

beforeEach(() => {
  Object.defineProperty(document, "modelContext", {
    configurable: true,
    value: {
      registerTool: (tool: Tool, { signal }: SiteAgentToolsTestProps) => {
        tools.set(tool.name, tool);
        signal.addEventListener("abort", () => {
          tools.delete(tool.name);
        });

        return Promise.resolve();
      },
    },
  });
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation((path) => {
    const body = MARKDOWN_ROUTES.get(path);

    return Promise.resolve(
      body === undefined ? new Response("Post not found.\n", { status: 404 }) : new Response(body),
    );
  });
});

afterEach(() => {
  Reflect.deleteProperty(document, "modelContext");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
  window.history.replaceState(null, "", "/");
});

function call(name: string, args: ToolArgs = {}) {
  const tool = tools.get(name);

  if (tool === undefined) {
    throw new Error(`${name} is not registered`);
  }

  return act(() => tool.execute(args, { signal: new AbortController().signal }));
}

const text = (value: string) => ({ content: [{ type: "text", text: value }] });

const error = (value: string) => ({ ...text(value), isError: true });

test("unregisters the WebMCP tools on unmount", async () => {
  const { unmount } = await mount();

  expect(tools.size).toBeGreaterThan(0);
  unmount();
  expect(tools.size).toBe(0);
});

test("read_post reads a named post, or the post open in this tab", async () => {
  await mount();

  expect(await call("read_post", { post: "https://lucasarango.space/blog/hello-world" })).toEqual(
    text(POST),
  );

  window.history.replaceState(null, "", "/blog/hello-world");
  expect(await call("read_post")).toEqual(text(POST));
});

test("read_post reports missing posts as errors the agent can act on", async () => {
  await mount();

  // An agent can ignore the schema; it must learn which field to correct.
  // @ts-expect-error -- deliberately malformed agent input
  expect(await call("read_post", { post: 42 })).toEqual(
    error("Invalid read_post input: post Invalid input: expected string, received number"),
  );
  expect(await call("read_post", { post: "nope" })).toEqual(
    error('No post at "nope". Call list_posts for valid posts.'),
  );
  expect(await call("read_post")).toEqual(
    error("This tab isn't showing a post. Pass a post from list_posts."),
  );
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("list_posts encodes search keywords and leaves blank queries unfiltered", async () => {
  MARKDOWN_ROUTES.set("/blog/sitemap.md?query=MCP+%26+agents", "matching posts");

  try {
    await mount();
    expect(await call("list_posts", { query: " MCP & agents " })).toEqual(text("matching posts"));
    expect(await call("list_posts", { query: "  " })).toEqual(text("the blog index"));
  } finally {
    MARKDOWN_ROUTES.delete("/blog/sitemap.md?query=MCP+%26+agents");
  }
});

test("list_posts asks the index for one topic", async () => {
  MARKDOWN_ROUTES.set("/blog/sitemap.md?topic=interview-practice", "practice posts");

  try {
    await mount();
    expect(await call("list_posts", { topic: "interview-practice" })).toEqual(
      text("practice posts"),
    );
  } finally {
    MARKDOWN_ROUTES.delete("/blog/sitemap.md?topic=interview-practice");
  }
});
