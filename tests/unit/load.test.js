import expectExtend from "./lib/expectExtend.js";
import getFakeInstance from "./lib/getFakeInstance.js";
import { expect, beforeEach, afterEach, describe, test, vi } from "vitest";

import { load } from "../../src/load.js";
import { getExtendedSettings } from "../../src/defaults.js";
import { getStatus } from "../../src/data.js";
import { statusApplied, statusLoading } from "../../src/elementStatus.js";
import { getTempImage } from "../../src/tempImage.js";
import { hasEventListeners } from "../../src/event.js";

expectExtend(expect);

let outerDiv, settings, instance;

beforeEach(() => {
  outerDiv = document.createElement("div");
  settings = getExtendedSettings();
  instance = getFakeInstance();
});

afterEach(() => {
  outerDiv = null;
  settings = null;
  instance = null;
});

describe("load...", () => {
  let img;

  beforeEach(() => {
    outerDiv.appendChild((img = document.createElement("img")));
  });

  afterEach(() => {
    outerDiv.removeChild(img);
    img = null;
  });

  test("status is set", () => {
    load(img, settings);
    const status = getStatus(img);
    expect(status).toBe(statusLoading);
  });

  test("callbacks are called", () => {
    const loadingCb = vi.fn();
    settings.callback_loading = loadingCb;
    load(img, settings, instance);
    expect(loadingCb).toHaveBeenCalledTimes(1);
    expect(loadingCb).toHaveBeenCalledWith(img, instance);
  });

  test("does not allocate tempImage or listeners for data-bg-multi, data-bg-set, or empty elements", () => {
    const multiDiv = document.createElement("div");
    multiDiv.setAttribute("data-bg-multi", "url(1.gif), url(2.gif)");
    load(multiDiv, settings, instance);
    expect(getStatus(multiDiv)).toBe(statusApplied);
    expect(getTempImage(multiDiv)).toBeUndefined();
    expect(hasEventListeners(multiDiv)).toBe(false);

    const setDiv = document.createElement("div");
    setDiv.setAttribute("data-bg-set", 'url("1.gif") 1x');
    load(setDiv, settings, instance);
    expect(getStatus(setDiv)).toBe(statusApplied);
    expect(getTempImage(setDiv)).toBeUndefined();
    expect(hasEventListeners(setDiv)).toBe(false);

    const lazyFnDiv = document.createElement("div");
    load(lazyFnDiv, settings, instance);
    expect(getTempImage(lazyFnDiv)).toBeUndefined();
    expect(hasEventListeners(lazyFnDiv)).toBe(false);
  });

  test("allocates tempImage and listeners only when data-bg is present", () => {
    const bgDiv = document.createElement("div");
    bgDiv.setAttribute("data-bg", "1.gif");
    load(bgDiv, settings, instance);
    const tempImg = getTempImage(bgDiv);
    expect(tempImg).toBeDefined();
    expect(hasEventListeners(tempImg)).toBe(true);
    expect(hasEventListeners(bgDiv)).toBe(false);
  });
});
