import { expect, test } from "@playwright/test";

test("error_no_restore marks broken images with custom error class", async ({ page }) => {
  await page.goto("/demos/error_no_restore.html");
  await page.waitForLoadState("load");

  // Find broken images (data-src pointing to missing files) and scroll to them
  const brokenImg = page.locator('img.lazy[data-src*="440x560-00"], img.lazy[data-src*="error"], img.lazy[data-src*="missing"], img.lazy[data-src*="404"]').first();
  if ((await brokenImg.count()) > 0) {
    await brokenImg.scrollIntoViewIfNeeded();
    await expect(brokenImg).toHaveAttribute("data-ll-status", "error");
    await expect(brokenImg).toHaveClass(/\blz-error\b/);
  } else {
    // Scroll through all lazy images and ensure at least one errors with lz-error
    const imgs = page.locator("img.lazy");
    const count = await imgs.count();
    for (let i = 0; i < count; i++) {
      await imgs.nth(i).scrollIntoViewIfNeeded();
    }
    const errored = page.locator('img.lazy[data-ll-status="error"]');
    await expect(errored.first()).toHaveClass(/\blz-error\b/);
  }
});

test("error_restore restores original placeholder src when restore_on_error is true", async ({ page }) => {
  await page.goto("/demos/error_restore.html");
  await page.waitForLoadState("load");

  const imgs = page.locator("img.lazy");
  const count = await imgs.count();
  for (let i = 0; i < count; i++) {
    await imgs.nth(i).scrollIntoViewIfNeeded();
  }

  const errored = page.locator('img.lazy[data-ll-status="error"]');
  await expect(errored.first()).toHaveClass(/\blz-error\b/);
  const errorCount = await errored.count();
  expect(errorCount).toBeGreaterThan(0);

  for (let i = 0; i < errorCount; i++) {
    const el = errored.nth(i);
    const dataSrc = await el.getAttribute("data-src");
    await expect(el).not.toHaveAttribute("src", dataSrc);
  }
});

test("hundreds demo handles stress page and cancel_on_exit when scrolling past a slow image", async ({
  page
}) => {
  let releaseDelayedImage;
  const delayedImageStarted = new Promise((resolve) => {
    releaseDelayedImage = resolve;
  });

  await page.route("**/440x560-35.webp", async (route) => {
    releaseDelayedImage();
    await new Promise((r) => setTimeout(r, 800));
    await route.continue();
  });

  await page.goto("/demos/hundreds.html");
  await page.waitForLoadState("load");

  const targetImg = page.locator('img.lazy[data-src*="440x560-35.webp"]').first();
  await expect(targetImg).not.toHaveAttribute("src", /.+/);

  await targetImg.scrollIntoViewIfNeeded();
  await delayedImageStarted;
  await expect(targetImg).toHaveAttribute("data-ll-status", "loading");

  // Scroll far away immediately while the delayed image is still loading
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(targetImg).not.toHaveAttribute("src", /.+/);
  await expect(targetImg).not.toHaveAttribute("data-ll-status", /.+/);

  // Scroll to the very bottom and confirm the last image loads cleanly
  const lastImg = page.locator("img.lazy").last();
  await lastImg.scrollIntoViewIfNeeded();
  await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
});
