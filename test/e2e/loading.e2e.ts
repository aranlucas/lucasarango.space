import { expect, test, type Page } from "@playwright/test";

test("ordinary browsers keep the initial bundle small and can still open Ask", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(document, "modelContext", { value: undefined, configurable: true });
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  const scriptBytes = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .filter(
        (entry): entry is PerformanceResourceTiming => entry instanceof PerformanceResourceTiming,
      )
      .filter((entry) => entry.initiatorType === "script")
      .reduce((sum, entry) => sum + entry.encodedBodySize, 0),
  );

  // Compressed production JS, including prefetched routes; baseline was 204 KB.
  expect(scriptBytes).toBeGreaterThan(0);
  expect(scriptBytes).toBeLessThan(185_000);
  const font = await page.locator("body").evaluate((body) => getComputedStyle(body).fontFamily);
  await page.getByRole("button", { name: "Ask about my work", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("textbox")).toBeVisible();
  expect(await page.locator("body").evaluate((body) => getComputedStyle(body).fontFamily)).toBe(
    font,
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Ask about my work", exact: true })).toBeFocused();
});

test.describe("static articles", () => {
  test.use({ javaScriptEnabled: false });

  test("article text is readable before JavaScript runs", async ({ page }) => {
    await page.goto("/blog/practicing-system-design-with-an-ai-on-the-whiteboard");
    await expect(page.getByRole("heading", { name: "How I practiced with it" })).toBeVisible();
    await expect(page.getByText("Loading post…")).toHaveCount(0);
    const screenshot = page.getByRole("img", { name: /System Design Companion entry screen/u });
    await expect(screenshot).toHaveAttribute("width", "1280");
    await expect(screenshot).toHaveAttribute("height", "720");
    await expect(screenshot).toHaveAttribute("loading", "lazy");
  });
});

test("unknown articles still return a useful 404", async ({ page }) => {
  const response = await page.goto("/blog/this-post-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Nothing at this address" })).toBeVisible();
});

test("the old forest link now reaches a playable game at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/forest");
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveURL(/\/game$/u);
  await expect(page.getByRole("heading", { name: /Career Dig/iu })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: "Dig", exact: true })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: "How to play" })).toBeInViewport({ ratio: 1 });
});

async function mockChatAnswer(page: Page) {
  const chunks = [
    { type: "start", messageId: "style-check" },
    { type: "text-start", id: "answer" },
    { type: "text-delta", id: "answer", delta: "# Rendered answer\n\nA **bold** answer." },
    { type: "text-end", id: "answer" },
    { type: "finish" },
  ];

  await page.route("**/api/chat", (route) =>
    route.fulfill({
      headers: { "content-type": "text/event-stream", "x-vercel-ai-ui-message-stream": "v1" },
      body: `${chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("")}data: [DONE]\n\n`,
    }),
  );
}

test("asking about a role keeps the reader's unsent question", async ({ page }, testInfo) => {
  await mockChatAnswer(page);
  await page.goto("/resume");
  await page.getByRole("button", { name: "Ask about my work", exact: true }).click();
  const question = page.getByRole("textbox", { name: "Your question" });
  const draft = "How do you measure reliability?";
  await question.fill(draft);
  await page.screenshot({ path: testInfo.outputPath("before-role-question.png") });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.getByRole("button", { name: "Ask about this role" }).first().click();
  await expect(page.getByRole("heading", { name: "Rendered answer" })).toBeVisible();
  await expect(question).toHaveValue(draft);
  await page.screenshot({ path: testInfo.outputPath("after-role-question.png") });
});

test("lazy chat styles include the theme values needed to render an answer", async ({ page }) => {
  await mockChatAnswer(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Ask about my work", exact: true }).click();
  await page.getByRole("textbox", { name: "Your question" }).fill("Show an answer");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  const heading = page.getByRole("heading", { name: "Rendered answer" });
  await expect(heading).toBeVisible();
  await expect(heading).toHaveCSS("font-size", "30px");
  await expect(heading).toHaveCSS("font-weight", "600");
});

test("stopping an answer keeps the next question as a draft", async ({ page }) => {
  let questions = 0;
  // Never answered, so the reader can only stop it.
  await page.route("**/api/chat", () => {
    questions += 1;
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Ask about my work", exact: true }).click();
  const question = page.getByRole("textbox", { name: "Your question" });
  await question.fill("What has Lucas built?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();
  await question.fill("What does he");
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByRole("button", { name: "Ask", exact: true })).toBeVisible();
  await expect(question).toHaveValue("What does he");
  await expect(page.getByRole("heading", { name: "What does he" })).toHaveCount(0);
  expect(questions).toBe(1);
});
