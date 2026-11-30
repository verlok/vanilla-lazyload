import { expect, test } from "@playwright/test";

test("Image-set background images", async ({ page }) => {
  await page.goto("/demos/background_images_image-set.html");
  await page.waitForLoadState("load");

  const lazyElements = page.locator(".lazy");
  const elementsCount = await lazyElements.count();
  expect(elementsCount).toBeGreaterThan(2);

  await expect(lazyElements.last()).not.toHaveAttribute("data-ll-status", /.+/);

  for (const index of [0, Math.floor(elementsCount / 2), elementsCount - 1]) {
    const element = lazyElements.nth(index);
    await element.scrollIntoViewIfNeeded();
    await expect(element).toHaveAttribute("data-ll-status", "applied");
    await expect(element).toHaveClass(/\bapplied\b/);
    await expect(element).toHaveAttribute("style", /background-image:.*image-set\(/);
  }
});
