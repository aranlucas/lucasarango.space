import { createChat } from "@shadcn/helpers/ai-sdk";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { StrictMode } from "react";
import { useAsk } from "@/hooks/use-ask";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { AskProvider } from "@/components/chat/ask-provider";
import { Messages } from "@/components/chat/messages";
import { MultimodalInput } from "@/components/chat/multimodal-input";
import { ActiveChatProvider } from "@/components/chat/active-chat-provider";
import type { ChatMessage } from "@/lib/types";

const writeText = vi.fn<(text: string) => Promise<void>>();

beforeEach(() => {
  // jsdom has no layout: no media queries, element scrolling, or clipboard.
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query }));
  Element.prototype.scrollTo = () => {};

  writeText.mockResolvedValue();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
});

afterEach(() => {
  vi.unstubAllGlobals();
  writeText.mockReset();
  Reflect.deleteProperty(navigator, "clipboard");
});

type Script = ReturnType<typeof createChat<ChatMessage>>;

/** The Ask panel's transcript and question box, answered by a script instead of the model. */
function renderChat(script: Script, options: Parameters<Script["transport"]>[0] = {}) {
  render(
    <AskProvider>
      <ActiveChatProvider transport={script.transport({ delayMs: 0, ...options })}>
        <Messages postSources={[]} />
        <MultimodalInput id="question" />
      </ActiveChatProvider>
    </AskProvider>,
  );
}

function ask(question: string) {
  fireEvent.change(screen.getByLabelText("Your question"), { target: { value: question } });
  fireEvent.click(screen.getByRole("button", { name: "Ask" }));
}

/** A status label, given time to come up past the row's hold. */
const label = (text: string) => screen.findByText(text, {}, { timeout: 3000 });

const finished = () =>
  waitFor(() => screen.getByRole("button", { name: "Ask" }), { timeout: 4000 });

test("questions queued before the chat mounts are delivered once and keep the busy draft", async () => {
  const script = createChat<ChatMessage>().user("First question").assistant("First answer.");
  const transport = script.transport({ delayMs: 0 });

  function DeferredChat() {
    const { ask: askFromPage, activated } = useAsk();

    return (
      <>
        <button
          type="button"
          onClick={() => {
            askFromPage("First question");
            askFromPage("Second question");
          }}
        >
          Ask from page
        </button>
        {activated && (
          <ActiveChatProvider transport={transport}>
            <Messages postSources={[]} />
            <MultimodalInput id="question" />
          </ActiveChatProvider>
        )}
      </>
    );
  }

  render(
    <StrictMode>
      <AskProvider>
        <DeferredChat />
      </AskProvider>
    </StrictMode>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Ask from page" }));
  await screen.findByText("First answer.");
  expect(screen.getAllByRole("heading", { name: "First question" })).toHaveLength(1);
  expect(screen.getByDisplayValue("Second question")).toBeDefined();
});

test("a finished answer offers Copy and Retry, and Copy copies its Markdown", async () => {
  const script = createChat<ChatMessage>()
    .user("What does Lucas work on?")
    .assistant("He builds **developer tools**.");

  renderChat(script);

  ask("What does Lucas work on?");
  await finished();

  // Rendered as Markdown, so the bold words are their own element.
  expect(screen.getByText("developer tools")).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Copy" }));

  await waitFor(() => {
    expect(writeText).toHaveBeenCalledWith("He builds **developer tools**.");
  });
  expect(await screen.findByRole("button", { name: "Copied" })).toBeDefined();
  expect(screen.getByRole("button", { name: "Retry" })).toBeDefined();
});

test("the answer links known sources and leaves unverified destinations as text", async () => {
  const script = createChat<ChatMessage>()
    .user("Where can I check?")
    .assistant(
      "Read [experience](/resume#experience) or [an unknown source](https://evil.example).",
    );

  renderChat(script);
  ask("Where can I check?");
  await finished();

  expect(screen.getByRole("link", { name: "experience" }).getAttribute("href")).toBe(
    "/resume#experience",
  );
  expect(screen.queryByRole("link", { name: "an unknown source" })).toBeNull();
  expect(screen.getByText("an unknown source")).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Copy" }));
  await waitFor(() => {
    expect(writeText).toHaveBeenCalledWith(
      "Read [experience](/resume#experience) or an unknown source.",
    );
  });
});

test("Retry asks again and replaces the latest answer", async () => {
  let answers = 0;
  // Unscripted, so every request (the question, then the retry) gets the next answer.
  renderChat(createChat<ChatMessage>(), {
    fallback: ({ writer }) => {
      answers += 1;
      writer.text(`Answer ${answers}.`);
    },
  });

  ask("Hi");
  await screen.findByText("Answer 1.");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));

  expect(await screen.findByText("Answer 2.")).toBeDefined();
  expect(screen.queryByText("Answer 1.")).toBeNull();
  expect(screen.getAllByRole("heading", { name: "Hi" })).toHaveLength(1);
});

const post = {
  title: "Hello, world",
  date: "2026-01-01",
  summary: "The first post.",
  topics: [],
  url: "https://example.com/blog/hello",
  link: "[Hello, world](https://example.com/blog/hello)",
};

test("while a tool runs, the answer says what it's doing and offers no actions yet", async () => {
  const script = createChat<ChatMessage>()
    .user("What has he written?")
    .assistant(({ writer }) => {
      // Past the status row's hold, so the tool's label gets its turn.
      writer.tool("listPosts", { input: {} }).sleep(1500).output([post]);
      writer.text("One post.");
    });

  renderChat(script);

  ask("What has he written?");

  expect(await label("Looking through the posts")).toBeDefined();
  expect(screen.getByRole("log").getAttribute("aria-busy")).toBe("true");
  expect(screen.queryByRole("button", { name: "Copy" })).toBeNull();

  await finished();
  expect(screen.getByText("One post.")).toBeDefined();
  expect(screen.getByRole("log").getAttribute("aria-busy")).toBe("false");
  // The finished step stays above the answer.
  expect(screen.getByText("Looked through 1 post")).toBeDefined();
});

test("one status row carries the whole wait, so it never restarts between steps", async () => {
  const script = createChat<ChatMessage>()
    .user("What has he written?")
    .assistant(({ writer }) => {
      writer.tool("listPosts", { input: {} }).sleep(1500).output([post]);
      writer.stepStart();
      writer.reasoning("Picking the best post. Then", { delayMs: 300 });
      writer.text("One post.");
    });

  renderChat(script);

  ask("What has he written?");
  const status = await screen.findByRole("status");

  expect(status.contains(await label("Looking through the posts"))).toBe(true);
  expect(status.contains(await label("Thinking it over"))).toBe(true);
  // The next step's reasoning shows its latest thought in the same row.
  expect(status.contains(await label("Picking the best post"))).toBe(true);
  expect(screen.getByRole("status")).toBe(status);

  await finished();
  expect(screen.queryByRole("status")).toBeNull();
});

test("a failed answer shows the error with Try again instead of Retry", async () => {
  const script = createChat<ChatMessage>().user("Hi").error("The model is busy.");
  renderChat(script);

  ask("Hi");
  const alert = await screen.findByRole("alert");

  expect(alert.textContent).toContain("The model is busy.");
  expect(within(alert).getByRole("button", { name: "Try again" })).toBeDefined();
  expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();

  // Let the aborted stream settle before cleanup.
  await act(() => Promise.resolve());
});
