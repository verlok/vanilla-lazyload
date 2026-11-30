import { expect, test } from "@playwright/test";

test("Lazy iframes load src when scrolled into view", async ({ page }) => {
  await page.goto("/demos/iframes.html");
  await page.waitForLoadState("load");

  const iframes = page.locator("iframe.lazy");
  const count = await iframes.count();
  expect(count).toBe(3);

  await expect(iframes.last()).not.toHaveAttribute("src", /.+/);

  for (let i = 0; i < count; i++) {
    const iframe = iframes.nth(i);
    await iframe.scrollIntoViewIfNeeded();
    const expectedSrc = await iframe.getAttribute("data-src");
    await expect(iframe).toHaveAttribute("src", expectedSrc);
    await expect(iframe).toHaveAttribute("data-ll-status", "loaded");
  }
});

for (const url of ["/demos/video.html", "/demos/video_autoplay.html"]) {
  test(`Lazy video sets src, poster, and child sources on scroll in ${url}`, async ({ page }) => {
    await page.goto(url);
    await page.waitForLoadState("load");

    const videos = page.locator("video.lazy");
    const count = await videos.count();
    expect(count).toBe(3);

    const firstVideo = videos.first();
    await expect(firstVideo).not.toHaveAttribute("src", /.+/);
    await expect(firstVideo).not.toHaveAttribute("poster", /.+/);
    await expect(firstVideo.locator("source").first()).not.toHaveAttribute("src", /.+/);

    for (let i = 0; i < count; i++) {
      const video = videos.nth(i);
      await video.scrollIntoViewIfNeeded();
      const expectedPoster = await video.getAttribute("data-poster");
      const firstSource = video.locator("source").first();
      const expectedSourceSrc = await firstSource.getAttribute("data-src");

      await expect(video).toHaveAttribute("poster", expectedPoster);
      await expect(firstSource).toHaveAttribute("src", expectedSourceSrc);
      await expect(video).toHaveAttribute("data-ll-status", /loading|loaded|error/);
    }
  });
}

test("Lazy objects set data attribute on scroll", async ({ page }) => {
  await page.goto("/demos/object.html");
  await page.waitForLoadState("load");

  const objects = page.locator("object.lazy");
  const count = await objects.count();
  expect(count).toBe(2);

  await expect(objects.first()).not.toHaveAttribute("data", /.+/);

  for (let i = 0; i < count; i++) {
    const obj = objects.nth(i);
    await obj.scrollIntoViewIfNeeded();
    const expectedData = await obj.getAttribute("data-src");
    await expect(obj).toHaveAttribute("data", expectedData);
    await expect(obj).toHaveAttribute("data-ll-status", /loading|loaded/);
  }
});
