import { expect, test } from "@playwright/test";

test("Multiple background images", async ({ page }) => {
  await page.goto("/demos/background_images_multi.html");
  await page.waitForLoadState("load");

  const lazyElements = page.locator(".lazy");
  const elementsCount = await lazyElements.count();
  expect(elementsCount).toBeGreaterThan(2);

  await expect(lazyElements.last()).not.toHaveAttribute("data-ll-status", /.+/);

  const devicePixelRatio = await page.evaluate(() => window.devicePixelRatio);

  for (let i = 0; i < elementsCount; i++) {
    const element = lazyElements.nth(i);
    await element.scrollIntoViewIfNeeded();

    const dataBgMulti = await element.getAttribute("data-bg-multi");
    const dataBgMultiHidpi = await element.getAttribute("data-bg-multi-hidpi");
    const expectedBg =
      devicePixelRatio > 1 && dataBgMultiHidpi ? dataBgMultiHidpi : dataBgMulti;

    await expect(element).toHaveAttribute("style", `background-image: ${expectedBg};`);
    await expect(element).toHaveAttribute("data-ll-status", "applied");
    await expect(element).toHaveClass(/\bapplied\b/);
  }
});
