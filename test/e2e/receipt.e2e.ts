import { expect, test } from "@playwright/test";
import { decodeQR } from "qr/decode.js";

test("a post read to the end is rung up on the reader's receipt, which they can clear", async ({
  page,
}) => {
  await page.goto("/blog/a-website-for-every-adventure");
  const stamp = page.getByRole("link", { name: "On your receipt" });
  // Opening a post is not reading it.
  await expect(stamp).toBeHidden();

  await page.getByRole("navigation", { name: "More writing" }).scrollIntoViewIfNeeded();
  await stamp.click();
  await expect(page).toHaveURL("/receipt");

  const rungUp = page.getByRole("region", { name: "Read to the end" });
  await expect(rungUp.getByRole("link")).toContainText(["A website for every adventure"]);
  await expect(page.getByText("Total reading")).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Still on the shelf" }).getByRole("link", {
      name: /A website for every adventure/u,
    }),
  ).toHaveCount(0);

  // The receipt survives a reload; it lives in the browser.
  await page.reload();
  await expect(rungUp.getByRole("link")).toHaveCount(1);

  await page.getByRole("button", { name: "Clear receipt" }).click();
  await expect(page.getByText("Nothing rung up yet")).toBeVisible();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`the footer code scans to the site in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    const code = page.getByRole("img", { name: "QR code for https://lucasarango.space" });
    await code.scrollIntoViewIfNeeded();
    const png = await code.screenshot();

    // Read the screenshot back as pixels, the way a camera would see the screen.
    const image = await page.evaluate(async (base64) => {
      const bytes = Uint8Array.from(atob(base64), (char) => char.codePointAt(0) ?? 0);
      const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext("2d");

      if (context === null) {
        throw new Error("No 2D canvas to read the screenshot with.");
      }

      context.drawImage(bitmap, 0, 0);

      return {
        width: bitmap.width,
        height: bitmap.height,
        data: [...context.getImageData(0, 0, bitmap.width, bitmap.height).data],
      };
    }, png.toString("base64"));

    expect(decodeQR({ ...image, data: Uint8Array.from(image.data) })).toBe(
      "https://lucasarango.space",
    );
  });
}
