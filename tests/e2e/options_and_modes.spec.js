import { expect, test } from "@playwright/test";

test("image_no_classes applies no entered/loading/loaded classes when configured empty", async ({
  page
}) => {
  await page.goto("/demos/image_no_classes.html");
  await page.waitForLoadState("load");

  const lastImg = page.locator("img.lazy").last();
  await lastImg.scrollIntoViewIfNeeded();
  await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
  await expect(lastImg).toHaveAttribute("class", "lazy");
});

test("image_hidden loads hidden images on scroll unless display:none (in supported browsers)", async ({
  page
}) => {
  await page.goto("/demos/image_hidden.html");
  await page.waitForLoadState("load");

  const lastImg = page.locator("img.lazy").last();
  await lastImg.scrollIntoViewIfNeeded();
  await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
});

test("fade_in sets loaded class and src on scroll with threshold 0", async ({ page }) => {
  await page.goto("/demos/fade_in.html");
  await page.waitForLoadState("load");

  const lastImg = page.locator("img.lazy").last();
  await expect(lastImg).not.toHaveAttribute("src", /.+/);
  await lastImg.scrollIntoViewIfNeeded();
  await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
  await expect(lastImg).toHaveClass(/\bloaded\b/);
});

test("esm demo loads single ESM bundle cleanly without errors", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/demos/esm.html");
  await page.waitForLoadState("load");

  const lastImg = page.locator("img.lazy").last();
  await expect(lastImg).not.toHaveAttribute("src", /.+/);
  await lastImg.scrollIntoViewIfNeeded();

  const expectedSrc = await lastImg.getAttribute("data-src");
  await expect(lastImg).toHaveAttribute("src", expectedSrc);
  await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
  expect(pageErrors).toEqual([]);
});

test("native_lazyload_conditional applies loading=lazy and native status", async ({ page }) => {
  await page.goto("/demos/native_lazyload_conditional.html");
  await page.waitForLoadState("load");

  const firstLazyImg = page.locator("img.lazy").first();
  await expect(firstLazyImg).toHaveAttribute("loading", "lazy");
  await expect(firstLazyImg).toHaveAttribute("data-ll-status", /native|loaded/);
  const firstExpectedSrc = await firstLazyImg.getAttribute("data-src");
  await expect(firstLazyImg).toHaveAttribute("src", firstExpectedSrc);

  const lastLazyImg = page.locator("img.lazy").last();
  await expect(lastLazyImg).toHaveAttribute("loading", "lazy");
  await expect(lastLazyImg).toHaveAttribute("data-ll-status", /native|loaded/);
  const lastExpectedSrc = await lastLazyImg.getAttribute("data-src");
  await expect(lastLazyImg).toHaveAttribute("src", lastExpectedSrc);
});
