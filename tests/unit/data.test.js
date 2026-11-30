import { describe, test, expect } from "vitest";
import {
  getData,
  setData,
  getStatus,
  setStatus,
  resetStatus,
  hasEmptyStatus,
  hasStatusLoading,
  hasStatusError,
  hasStatusNative,
  hadStartedLoading
} from "../../src/data.js";
import {
  statusApplied,
  statusEntered,
  statusError,
  statusLoaded,
  statusLoading,
  statusNative
} from "../../src/elementStatus.js";

describe("data helpers", () => {
  test("getData and setData read, write, and remove data-* attributes", () => {
    const el = document.createElement("img");
    expect(getData(el, "src")).toBeNull();
    setData(el, "src", "foo.jpg");
    expect(el.getAttribute("data-src")).toBe("foo.jpg");
    expect(getData(el, "src")).toBe("foo.jpg");
    setData(el, "src", null);
    expect(el.hasAttribute("data-src")).toBe(false);
  });

  test("status helpers reflect current data-ll-status", () => {
    const el = document.createElement("img");
    expect(hasEmptyStatus(el)).toBe(true);
    expect(hadStartedLoading(el)).toBe(false);

    setStatus(el, statusEntered);
    expect(getStatus(el)).toBe(statusEntered);
    expect(hadStartedLoading(el)).toBe(false);

    setStatus(el, statusLoading);
    expect(hasStatusLoading(el)).toBe(true);
    expect(hadStartedLoading(el)).toBe(true);

    setStatus(el, statusLoaded);
    expect(hadStartedLoading(el)).toBe(true);

    setStatus(el, statusApplied);
    expect(hadStartedLoading(el)).toBe(true);

    setStatus(el, statusError);
    expect(hasStatusError(el)).toBe(true);
    expect(hadStartedLoading(el)).toBe(true);

    setStatus(el, statusNative);
    expect(hasStatusNative(el)).toBe(true);
    expect(hadStartedLoading(el)).toBe(false);

    resetStatus(el);
    expect(hasEmptyStatus(el)).toBe(true);
  });
});
