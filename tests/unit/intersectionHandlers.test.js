import { describe, test, expect, vi, beforeEach } from "vitest";
import { onEnter, onExit } from "../../src/intersectionHandlers.js";
import { getExtendedSettings } from "../../src/defaults.js";
import { getStatus, setStatus } from "../../src/data.js";
import { statusEntered, statusLoaded, statusLoading } from "../../src/elementStatus.js";

describe("intersectionHandlers", () => {
  let settings, instance, unobserve;

  beforeEach(() => {
    unobserve = vi.fn();
    instance = {
      loadingCount: 0,
      toLoadCount: 1,
      _observer: { unobserve }
    };
    settings = getExtendedSettings();
  });

  test("onEnter sets entered status, updates classes, fires callback_enter, and loads fresh element", () => {
    const callback_enter = vi.fn();
    settings = getExtendedSettings({ callback_enter, unobserve_entered: true });
    const img = document.createElement("img");
    img.classList.add("exited");
    img.setAttribute("data-src", "1.gif");
    const entry = { isIntersecting: true };

    onEnter(img, entry, settings, instance);

    expect(img.classList.contains("entered")).toBe(true);
    expect(img.classList.contains("exited")).toBe(false);
    expect(unobserve).toHaveBeenCalledWith(img);
    expect(callback_enter).toHaveBeenCalledWith(img, entry, instance);
    expect(img.getAttribute("src")).toBe("1.gif");
    expect(getStatus(img)).toBe(statusLoading);
  });

  test("onEnter does not clobber loaded status or reload on repeated re-entry", () => {
    const callback_loading = vi.fn();
    settings = getExtendedSettings({ callback_loading });
    const img = document.createElement("img");
    img.setAttribute("data-src", "2.gif");
    setStatus(img, statusLoaded);

    onEnter(img, {}, settings, instance);
    expect(getStatus(img)).toBe(statusLoaded);
    expect(callback_loading).not.toHaveBeenCalled();

    // Second re-entry must still preserve status and not reload
    onEnter(img, {}, settings, instance);
    expect(getStatus(img)).toBe(statusLoaded);
    expect(callback_loading).not.toHaveBeenCalled();
  });

  test("onEnter sets entered status when element has not started loading yet", () => {
    const div = document.createElement("div");
    onEnter(div, {}, settings, instance);
    expect(getStatus(div)).toBe(statusEntered);
  });

  test("onExit ignores elements with empty status (initial pass)", () => {
    const callback_exit = vi.fn();
    settings = getExtendedSettings({ callback_exit });
    const img = document.createElement("img");

    onExit(img, {}, settings, instance);

    expect(img.classList.contains("exited")).toBe(false);
    expect(callback_exit).not.toHaveBeenCalled();
  });

  test("onExit adds exited class, cancels loading img, and calls callback_exit", () => {
    const callback_exit = vi.fn();
    const callback_cancel = vi.fn();
    settings = getExtendedSettings({ callback_exit, callback_cancel });
    const img = document.createElement("img");
    img.setAttribute("data-src", "1.gif");

    onEnter(img, {}, settings, instance);
    expect(instance.loadingCount).toBe(1);

    const entry = { isIntersecting: false };
    onExit(img, entry, settings, instance);

    expect(img.classList.contains("exited")).toBe(true);
    expect(instance.loadingCount).toBe(0);
    expect(callback_cancel).toHaveBeenCalledWith(img, entry, instance);
    expect(callback_exit).toHaveBeenCalledWith(img, entry, instance);
  });
});
