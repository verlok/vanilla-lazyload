import { describe, test, expect, afterEach } from "vitest";
import { isHiDpi, runningOnBrowser } from "../../src/environment.js";

describe("environment helpers", () => {
  const originalDpr = window.devicePixelRatio;

  afterEach(() => {
    Object.defineProperty(window, "devicePixelRatio", {
      value: originalDpr,
      configurable: true
    });
  });

  test("runningOnBrowser is true in jsdom", () => {
    expect(runningOnBrowser).toBe(true);
  });

  test("isHiDpi evaluates window.devicePixelRatio dynamically", () => {
    Object.defineProperty(window, "devicePixelRatio", { value: 1, configurable: true });
    expect(isHiDpi()).toBe(false);

    Object.defineProperty(window, "devicePixelRatio", { value: 2, configurable: true });
    expect(isHiDpi()).toBe(true);
  });
});
