import { expect, type Page, test } from "@playwright/test";

test("a discovery survives reopening the journal and only counts once", async ({ page }) => {
  // Render on demand so software WebGL does not compete with journal interactions.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/resume");
  await page.getByRole("main").getByRole("link", { name: "Play Career Dig" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.getByText("Preparing the island…")).toHaveCount(0);
  await page.keyboard.press("Space");
  await expect(page.getByRole("status")).toContainText("Already dug.");

  // Follow the directions shown to players, independent of the résumé's length.
  const status = page.getByRole("status");
  const directions = await status.innerText();
  const remaining = Number(/(\d+) to find/u.exec(directions)?.[1]);

  for (const [, count, direction] of directions.matchAll(/(\d+) (left|right|up|down)/gu)) {
    for (let i = 0; i < Number(count); i++) {
      // Each move must land before the next one starts.
      // oxlint-disable-next-line no-await-in-loop
      await page.getByRole("button", { name: `Move ${direction}` }).click();
    }
  }

  await expect(status).toContainText("Dig here!");
  await page.getByRole("button", { name: /^Dig/u }).click();
  const dialog = page.getByRole("dialog");
  const entry = dialog.getByRole("heading");
  await expect(entry).toBeVisible();
  const name = await entry.innerText();
  await page.keyboard.press("h");
  await page.keyboard.press("Escape");
  await expect(status).toContainText(`${remaining - 1} to find`);
  await expect(status).not.toContainText("Dig here!");
  await page.keyboard.press("h");
  await expect(page.getByRole("button", { name: "Hint" })).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: /^Dig/u }).click();
  await expect(entry).toHaveText(name);
  await dialog.getByRole("button", { name: "Journal" }).click();
  await expect(dialog.getByText(`1 of ${remaining} discoveries`, { exact: true })).toBeVisible();
  await expect(dialog).toContainText(name);
});

test("leaving the island restores navigation and releases game keys to Ask", async ({ page }) => {
  await page.goto("/game");
  await page.getByRole("link", { name: "Resume", exact: true }).click();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  await page.getByRole("button", { name: "Ask about my work", exact: true }).click();
  const question = page.getByLabel("Your question");

  await expect(question).toBeFocused();
  await page.keyboard.type("What does Lucas build?");
  await expect(question).toHaveValue("What does Lucas build?");
  await page.getByRole("button", { name: "Hide conversation", exact: true }).click();
  await expect(question).toBeHidden();
});

async function openIsland(page: Page) {
  await page.goto("/game");
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.getByText("Preparing the island…")).toHaveCount(0);
}

test.describe("short touch screens", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } });

  test("a find survives rotation and reopening", async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openIsland(page);
    await page.getByRole("button", { name: "Move left" }).tap();
    await page.getByRole("button", { name: "Move left" }).tap();
    await page.getByRole("button", { name: "Move up" }).tap();
    await expect(page.getByRole("status")).toContainText("Square B2");
    await page.screenshot({ path: testInfo.outputPath("before-dig.png") });
    await page.getByRole("button", { name: /^Dig/u }).tap();
    const journal = page.getByRole("dialog");
    const heading = journal.getByRole("heading");
    await expect(heading).toBeVisible();
    const discovery = await heading.innerText();
    await page.setViewportSize({ width: 568, height: 320 });
    await journal.getByRole("button", { name: "Journal" }).tap();
    await journal.getByRole("button", { name: discovery }).tap();
    await expect(heading).toHaveText(discovery);
    await expect(heading).toBeInViewport();
    await page.screenshot({ path: testInfo.outputPath("after-reopen.png") });
    await journal.getByRole("button", { name: "Close" }).tap();
    await expect(journal).toBeHidden();
    await expect(page.getByRole("status")).toContainText("Square B2");
  });

  test("touch and keyboard share hints and movement before a dig", async ({ page }) => {
    await openIsland(page);
    const status = page.getByRole("status");
    const hint = page.getByRole("button", { name: "Hint" });
    await hint.tap();
    await expect(status).toBeInViewport({ ratio: 1 });
    await expect(status).toContainText("to find");
    await page.getByRole("button", { name: "Move left" }).tap();
    await expect(status).toContainText("Square C3");
    await page.keyboard.press("ArrowUp");
    await expect(status).toContainText("Square C2");
    await page.keyboard.press("h");
    await expect(hint).toHaveAttribute("aria-pressed", "false");
    await expect(status).not.toContainText("to find");

    // Exercise the full dig animation on the way to the first discovery at B2.
    await page.getByRole("button", { name: "Move left" }).tap();
    await expect(status).toContainText("Square B2");
    await page.getByRole("button", { name: /^Dig/u }).tap();
    await expect(page.getByRole("dialog").getByRole("heading")).toBeVisible();
  });
});
