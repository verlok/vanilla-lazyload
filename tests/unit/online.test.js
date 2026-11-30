import { describe, test, expect, vi } from "vitest";
import { retryLazyLoad, setOnlineCheck, resetOnlineCheck } from "../../src/online.js";
import { getStatus, setStatus } from "../../src/data.js";
import { statusError, statusLoaded } from "../../src/elementStatus.js";
import { getExtendedSettings } from "../../src/defaults.js";

describe("online retry", () => {
  test("retries only error elements and calls instance.update()", () => {
    const container = document.createElement("div");
    const errImg = document.createElement("img");
    errImg.className = "lazy error";
    setStatus(errImg, statusError);

    const okImg = document.createElement("img");
    okImg.className = "lazy loaded";
    setStatus(okImg, statusLoaded);

    container.append(errImg, okImg);
    const settings = getExtendedSettings({ container });
    const instance = { update: vi.fn() };

    retryLazyLoad(settings, instance);

    expect(errImg.classList.contains("error")).toBe(false);
    expect(getStatus(errImg)).toBeNull();
    expect(okImg.classList.contains("loaded")).toBe(true);
    expect(getStatus(okImg)).toBe(statusLoaded);
    expect(instance.update).toHaveBeenCalledTimes(1);
  });

  test("setOnlineCheck attaches and resetOnlineCheck removes window online listener", () => {
    const container = document.createElement("div");
    const settings = getExtendedSettings({ container });
    const instance = { update: vi.fn() };

    setOnlineCheck(settings, instance);
    window.dispatchEvent(new Event("online"));
    expect(instance.update).toHaveBeenCalledTimes(1);

    resetOnlineCheck(instance);
    window.dispatchEvent(new Event("online"));
    expect(instance.update).toHaveBeenCalledTimes(1);
  });
});
