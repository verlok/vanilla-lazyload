import { expect, test } from "@playwright/test";

test("Single custom scrolling container loads on container scroll", async ({ page }) => {
  await page.goto("/demos/container_single.html");
  await page.waitForLoadState("load");

  const lastImg = page.locator("#results1 img.lazy").last();
  await expect(lastImg).not.toHaveAttribute("src", /.+/);

  await lastImg.scrollIntoViewIfNeeded();
  const expectedSrc = await lastImg.getAttribute("data-src");
  await expect(lastImg).toHaveAttribute("src", expectedSrc);
  await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
});

test("Multiple custom scrolling containers load independently", async ({ page }) => {
  await page.goto("/demos/container_multiple.html");
  await page.waitForLoadState("load");

  const last1 = page.locator("#results1 img.lazy").last();
  const last2 = page.locator("#results2 img.lazy").last();
  await expect(last1).not.toHaveAttribute("src", /.+/);
  await expect(last2).not.toHaveAttribute("src", /.+/);

  await last1.scrollIntoViewIfNeeded();
  await expect(last1).toHaveAttribute("data-ll-status", "loaded");
  await expect(last2).not.toHaveAttribute("src", /.+/);

  await last2.scrollIntoViewIfNeeded();
  await expect(last2).toHaveAttribute("data-ll-status", "loaded");
});

test("Thresholds and threshold containers start loading when activated", async ({ page }) => {
  await page.goto("/demos/thresholds.html");
  await page.waitForLoadState("load");

  const buttons = page.locator(".loadBtn");
  const btnCount = await buttons.count();
  for (let i = 0; i < btnCount; i++) {
    await buttons.nth(i).click({ force: true });
  }

  for (const selector of ["#results1", "#results2", "#results3"]) {
    const firstLazy = page.locator(`${selector} img.lazy`).first();
    await expect(firstLazy).toHaveAttribute("data-ll-status", "loaded");

    const lastLazy = page.locator(`${selector} img.lazy`).last();
    await lastLazy.scrollIntoViewIfNeeded();
    await expect(lastLazy).toHaveAttribute("data-ll-status", "loaded");
  }
});

test("CSS-only horizontal sliders load slides when scrolled horizontally", async ({ page }) => {
  await page.goto("/demos/sliders_css_only.html");
  await page.waitForLoadState("load");

  const lastSliderWrapper = page.locator(".slider-wrapper").last();
  const lastSlideImg = lastSliderWrapper.locator(".slider-slide--lazy img").last();
  await expect(lastSlideImg).not.toHaveAttribute("src", /.+/);

  await lastSliderWrapper.scrollIntoViewIfNeeded();
  await lastSliderWrapper.evaluate((el) => {
    el.scrollLeft = el.scrollWidth;
  });

  const expectedSrc = await lastSlideImg.getAttribute("data-src");
  await expect(lastSlideImg).toHaveAttribute("src", expectedSrc);
  await expect(lastSlideImg).toHaveAttribute("data-ll-status", "loaded");
});

test("Embedded iframes lazy-load their internal images", async ({ page }) => {
  await page.goto("/demos/embedded.html");
  await page.waitForLoadState("load");

  const frames = page.locator("iframe");
  await expect(frames).toHaveCount(2);

  for (let i = 0; i < 2; i++) {
    const frame = page.frameLocator("iframe").nth(i);
    const lastImg = frame.locator("img.lazy").last();
    await lastImg.scrollIntoViewIfNeeded();
    const expectedSrc = await lastImg.getAttribute("data-src");
    await expect(lastImg).toHaveAttribute("src", expectedSrc);
    await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
  }
});
