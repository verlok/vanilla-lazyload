import { expect, test } from "@playwright/test";

test("Background images", async ({ page }) => {
  await page.goto("/demos/background_images.html");
  await page.waitForLoadState("load");

  const lazyElements = page.locator(".lazy");
  const elementsCount = await lazyElements.count();
  expect(elementsCount).toBeGreaterThan(2);

  await expect(lazyElements.last()).not.toHaveAttribute("data-ll-status", /.+/);

  const devicePixelRatio = await page.evaluate(() => window.devicePixelRatio);

  for (let i = 0; i < elementsCount; i++) {
    const element = lazyElements.nth(i);
    await element.scrollIntoViewIfNeeded();

    const dataBg = await element.getAttribute("data-bg");
    const dataBgHidpi = await element.getAttribute("data-bg-hidpi");
    const expectedUrl = devicePixelRatio > 1 && dataBgHidpi ? dataBgHidpi : dataBg;

    await expect(element).toHaveAttribute("style", `background-image: url("${expectedUrl}");`);
    await expect(element).toHaveAttribute("data-ll-status", "loaded");
    await expect(element).toHaveClass(/\bloaded\b/);
  }
});
