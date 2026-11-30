import { describe, test, expect, afterEach } from "vitest";
import { shouldUseNative, loadAllNative } from "../../src/native.js";
import { getStatus } from "../../src/data.js";
import { statusNative } from "../../src/elementStatus.js";
import { getExtendedSettings } from "../../src/defaults.js";

describe("native helpers", () => {
  afterEach(() => {
    delete HTMLImageElement.prototype.loading;
  });

  test("shouldUseNative checks settings.use_native and browser support", () => {
    expect(shouldUseNative({ use_native: false })).toBe(false);
    expect(shouldUseNative({ use_native: true })).toBe(false);

    Object.defineProperty(HTMLImageElement.prototype, "loading", {
      value: "eager",
      configurable: true
    });
    expect(shouldUseNative({ use_native: true })).toBe(true);
  });

  test("loadAllNative loads supported tags and sets toLoadCount to 0", () => {
    const img = document.createElement("img");
    img.setAttribute("data-src", "1.gif");
    const iframe = document.createElement("iframe");
    iframe.setAttribute("data-src", "frame.html");
    const div = document.createElement("div");
    div.setAttribute("data-bg", "bg.gif");

    const instance = { toLoadCount: 3, loadingCount: 0 };
    loadAllNative([img, iframe, div], getExtendedSettings(), instance);

    expect(img.getAttribute("loading")).toBe("lazy");
    expect(getStatus(img)).toBe(statusNative);
    expect(iframe.getAttribute("loading")).toBe("lazy");
    expect(getStatus(iframe)).toBe(statusNative);
    expect(div.hasAttribute("loading")).toBe(false);
    expect(getStatus(div)).toBeNull();
    expect(instance.toLoadCount).toBe(0);
  });
});
