import { expect, test } from "@playwright/test";

test("dynamic_content adds and removes items and updates LazyLoad", async ({ page }) => {
  await page.goto("/demos/dynamic_content.html");
  await page.waitForLoadState("load");

  const initialCount = await page.locator("#results1 img").count();
  await page.locator("#addContent").click();
  await expect(page.locator("#results1 img")).toHaveCount(initialCount + 6);

  const newLastImg = page.locator("#results1 img.lazy").last();
  await newLastImg.scrollIntoViewIfNeeded();
  const expectedSrc = await newLastImg.getAttribute("data-src");
  await expect(newLastImg).toHaveAttribute("src", expectedSrc);
  await expect(newLastImg).toHaveAttribute("data-ll-status", "loaded");

  const countBeforeRemove = await page.locator("#results1 img").count();
  await page.locator("#removeContent").click();
  await expect(page.locator("#results1 img")).toHaveCount(countBeforeRemove - 3);
});

test("dynamic_content_nodeset updates LazyLoad with explicit NodeList", async ({ page }) => {
  await page.goto("/demos/dynamic_content_nodeset.html");
  await page.waitForLoadState("load");

  const initialCount = await page.locator("#results1 img").count();
  await page.locator("#addContent").click();
  await expect(page.locator("#results1 img")).toHaveCount(initialCount + 6);

  const newLastImg = page.locator("#results1 img.lazy").last();
  await newLastImg.scrollIntoViewIfNeeded();
  const expectedSrc = await newLastImg.getAttribute("data-src");
  await expect(newLastImg).toHaveAttribute("src", expectedSrc);
  await expect(newLastImg).toHaveAttribute("data-ll-status", "loaded");
});

test("Static LazyLoad.load loads element on mouseover", async ({ page }) => {
  await page.goto("/demos/load.html");
  await page.waitForLoadState("load");

  const firstProduct = page.locator(".product").first();
  const hoverImg = firstProduct.locator("img.lazy-hover");
  await expect(hoverImg).not.toHaveAttribute("src", /.+/);

  await firstProduct.dispatchEvent("mouseover");
  const expectedSrc = await hoverImg.getAttribute("data-src");
  await expect(hoverImg).toHaveAttribute("src", expectedSrc);
  await expect(hoverImg).toHaveAttribute("data-ll-status", "loaded");
});

test("instance.loadAll loads all remaining images including hidden ones", async ({ page }) => {
  await page.goto("/demos/load_all.html");
  await page.waitForLoadState("load");

  const lastImg = page.locator("img.lazy").last();
  await expect(lastImg).not.toHaveAttribute("src", /.+/);

  await page.locator("#loadAll").click();
  const expectedSrc = await lastImg.getAttribute("data-src");
  await expect(lastImg).toHaveAttribute("src", expectedSrc);
  await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
});

test("restore_destroy supports Restore, Destroy, and Init without errors", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/demos/restore_destroy.html");
  await page.waitForLoadState("load");

  const firstLazy = page.locator("img.lazy").first();
  await firstLazy.scrollIntoViewIfNeeded();
  await expect(firstLazy).toHaveAttribute("data-ll-status", "loaded");

  // Restore resets DOM back to pre-LazyLoad state
  await page.locator("#restore").click();
  await expect(page.locator("#restore")).toHaveText("Restored");
  await expect(firstLazy).not.toHaveAttribute("src", /.+/);
  await expect(firstLazy).not.toHaveAttribute("data-ll-status", /.+/);

  // Destroy tears down instance and prevents further lazy loading
  await page.locator("#destroy").click();
  await expect(page.locator("#destroy")).toHaveText("Destroyed");
  await expect(page.locator("#restore")).toBeDisabled();
  await expect(page.locator("#init")).toBeEnabled();

  const lastLazy = page.locator("img.lazy").last();
  await lastLazy.scrollIntoViewIfNeeded();
  await expect(lastLazy).not.toHaveAttribute("src", /.+/);

  // Init creates a new instance and resumes loading
  await page.locator("#init").click();
  await expect(page.locator("#init")).toBeDisabled();
  await expect(lastLazy).toHaveAttribute("data-ll-status", "loaded");

  expect(pageErrors).toEqual([]);
});
