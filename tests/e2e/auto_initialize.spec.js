import { expect, test } from "@playwright/test";

test("Async auto-initialization with single options object", async ({ page }) => {
  await page.addInitScript(() => {
    window.__initializedCount = 0;
    window.addEventListener("LazyLoad::Initialized", () => {
      window.__initializedCount += 1;
    });
  });

  await page.goto("/demos/async.html");
  await page.waitForLoadState("load");

  await expect.poll(() => page.evaluate(() => window.__initializedCount)).toBe(1);

  const lazyImages = page.locator("img.lazy");
  const lastImage = lazyImages.last();
  await expect(lastImage).not.toHaveAttribute("data-ll-status", /.+/);

  await lastImage.scrollIntoViewIfNeeded();
  const expectedSrc = await lastImage.getAttribute("data-src");
  await expect(lastImage).toHaveAttribute("src", expectedSrc);
  await expect(lastImage).toHaveAttribute("data-ll-status", "loaded");
});

test("Async auto-initialization with multiple instances array", async ({ page }) => {
  await page.goto("/demos/async_multiple.html");
  await page.waitForLoadState("load");

  await expect.poll(() => page.evaluate(() => window.lazyLoadInstances.length)).toBe(2);

  for (const containerSelector of ["#results1", "#results2"]) {
    const lastImage = page.locator(`${containerSelector} img.lazy`).last();
    await expect(lastImage).not.toHaveAttribute("data-ll-status", /.+/);
    await lastImage.scrollIntoViewIfNeeded();
    const expectedSrc = await lastImage.getAttribute("data-src");
    await expect(lastImage).toHaveAttribute("src", expectedSrc);
    await expect(lastImage).toHaveAttribute("data-ll-status", "loaded");
  }
});
