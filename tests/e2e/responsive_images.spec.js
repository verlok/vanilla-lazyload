import { expect, test } from "@playwright/test";

test("image_srcset sets src and srcset on scroll", async ({ page }) => {
  await page.goto("/demos/image_srcset.html");
  await page.waitForLoadState("load");

  const lastImg = page.locator("img.lazy").last();
  await expect(lastImg).not.toHaveAttribute("srcset", /.+/);

  await lastImg.scrollIntoViewIfNeeded();
  const expectedSrc = await lastImg.getAttribute("data-src");
  const expectedSrcset = await lastImg.getAttribute("data-srcset");
  await expect(lastImg).toHaveAttribute("src", expectedSrc);
  await expect(lastImg).toHaveAttribute("srcset", expectedSrcset);
  await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
});

test("image_srcset_sizes preserves eager sizes and sets srcset", async ({ page }) => {
  await page.goto("/demos/image_srcset_sizes.html");
  await page.waitForLoadState("load");

  const lastImg = page.locator("img.lazy").last();
  await expect(lastImg).not.toHaveAttribute("srcset", /.+/);
  await expect(lastImg).toHaveAttribute("sizes", /.+/);

  await lastImg.scrollIntoViewIfNeeded();
  const expectedSrcset = await lastImg.getAttribute("data-srcset");
  await expect(lastImg).toHaveAttribute("srcset", expectedSrcset);
  await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
});

test("image_srcset_lazy_sizes sets data-sizes lazily alongside srcset", async ({ page }) => {
  await page.goto("/demos/image_srcset_lazy_sizes.html");
  await page.waitForLoadState("load");

  const lastImg = page.locator("img.lazy").last();
  await expect(lastImg).not.toHaveAttribute("sizes", /.+/);
  await expect(lastImg).not.toHaveAttribute("srcset", /.+/);

  await lastImg.scrollIntoViewIfNeeded();
  const expectedSizes = await lastImg.getAttribute("data-sizes");
  const expectedSrcset = await lastImg.getAttribute("data-srcset");
  await expect(lastImg).toHaveAttribute("sizes", expectedSizes);
  await expect(lastImg).toHaveAttribute("srcset", expectedSrcset);
  await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
});

for (const url of ["/demos/picture_media.html", "/demos/picture_type_avif.html"]) {
  test(`picture sources load lazily in ${url}`, async ({ page }) => {
    await page.goto(url);
    await page.waitForLoadState("load");

    const lastImg = page.locator("picture img.lazy").last();
    const lastPicture = lastImg.locator("..");
    const lastSource = lastPicture.locator("source").first();

    await expect(lastImg).not.toHaveAttribute("src", /.+/);
    await expect(lastSource).not.toHaveAttribute("srcset", /.+/);

    await lastImg.scrollIntoViewIfNeeded();
    const expectedSrc = await lastImg.getAttribute("data-src");
    const expectedSourceSrcset = await lastSource.getAttribute("data-srcset");
    await expect(lastImg).toHaveAttribute("src", expectedSrc);
    await expect(lastSource).toHaveAttribute("srcset", expectedSourceSrcset);
    await expect(lastImg).toHaveAttribute("data-ll-status", "loaded");
  });
}
