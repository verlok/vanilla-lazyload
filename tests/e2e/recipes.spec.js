import { expect, test } from "@playwright/test";

test("lazy_functions executes callbacks once when elements enter viewport", async ({ page }) => {
  await page.goto("/demos/lazy_functions.html");
  await page.waitForLoadState("load");

  const booya = page.locator('[data-lazy-function="booya"]');
  await expect(booya).not.toHaveClass(/\bboo\b/);

  await booya.scrollIntoViewIfNeeded();
  await expect(booya).toHaveClass(/\bboo\b/);

  const foo = page.locator('[data-lazy-function="foo"]');
  await foo.scrollIntoViewIfNeeded();
  await expect(foo).toHaveAttribute("style", /color:\s*red/);
});

test("lazily_load_lazyLoad initializes nested horizontal LazyLoad containers", async ({
  page
}) => {
  await page.goto("/demos/lazily_load_lazyLoad.html");
  await page.waitForLoadState("load");

  const lastRow = page.locator(".horizContainer").last();
  await expect(lastRow).not.toHaveAttribute("data-ll-status", /.+/);

  await lastRow.scrollIntoViewIfNeeded();
  await expect(lastRow).toHaveAttribute("data-ll-status", "entered");

  const firstImgInLastRow = lastRow.locator("img.lazy").first();
  const expectedSrc = await firstImgInLastRow.getAttribute("data-src");
  await expect(firstImgInLastRow).toHaveAttribute("src", expectedSrc);
  await expect(firstImgInLastRow).toHaveAttribute("data-ll-status", "loaded");
});

test("print demo loads all images when print media or beforeprint triggers", async ({ page }) => {
  await page.goto("/demos/print.html");
  await page.waitForLoadState("load");

  const lastImg = page.locator("img.lazy").last();
  await expect(lastImg).not.toHaveAttribute("src", /.+/);

  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => {
    window.dispatchEvent(new Event("beforeprint"));
  });

  const expectedSrc = await lastImg.getAttribute("data-src");
  await expect(lastImg).toHaveAttribute("src", expectedSrc);
  await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
});
