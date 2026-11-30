import { describe, test, expect, vi } from "vitest";
import { safeCallback } from "../../src/callback.js";

describe("safeCallback", () => {
  test("ignores null, undefined, and non-function values", () => {
    expect(() => safeCallback(null, "a")).not.toThrow();
    expect(() => safeCallback(undefined, "a")).not.toThrow();
    expect(() => safeCallback("not-a-fn", "a")).not.toThrow();
  });

  test("forwards 1, 2, or 3 arguments when callback is a function", () => {
    const fn = vi.fn();
    safeCallback(fn, "el");
    safeCallback(fn, "el", "instance");
    safeCallback(fn, "el", "entry", "instance");

    expect(fn).toHaveBeenNthCalledWith(1, "el");
    expect(fn).toHaveBeenNthCalledWith(2, "el", "instance");
    expect(fn).toHaveBeenNthCalledWith(3, "el", "entry", "instance");
  });
});
