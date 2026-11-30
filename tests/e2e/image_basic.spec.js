import { expect, test } from "@playwright/test";

const pagesWithSimpleImages = [
  { url: "/demos/image_basic.html", description: "Basic usage with image", hasPlaceholder: false },
  {
    url: "/demos/image_ph_inline.html",
    description: "With inline placeholder image",
    hasPlaceholder: true
  },
  {
    url: "/demos/image_ph_external.html",
    description: "With external placeholder image",
    hasPlaceholder: true
  }
];

for (const { url, description, hasPlaceholder } of pagesWithSimpleImages) {
  test(description, async ({ page }) => {
    await page.goto(url);
    await page.waitForLoadState("load");

    const lazyImages = page.locator("img.lazy");
    const imageCount = await lazyImages.count();
    expect(imageCount).toBeGreaterThan(2);

    // Below-the-fold last image must not be loaded before scrolling
    const lastImage = lazyImages.last();
    await expect(lastImage).not.toHaveAttribute("data-ll-status", /.+/);
    const lastDataSrc = await lastImage.getAttribute("data-src");
    if (hasPlaceholder) {
      await expect(lastImage).not.toHaveAttribute("src", lastDataSrc);
    } else {
      await expect(lastImage).not.toHaveAttribute("src", /.+/);
    }

    // Scroll into view and check loaded attributes, status, and class
    for (let i = 0; i < imageCount; i++) {
      const image = lazyImages.nth(i);
      await image.scrollIntoViewIfNeeded();
      const expectedSrc = await image.getAttribute("data-src");
      await expect(image).toHaveAttribute("src", expectedSrc);
      await expect(image).toHaveAttribute("data-ll-status", "loaded");
      await expect(image).toHaveClass(/\bloaded\b/);
    }
  });
}
