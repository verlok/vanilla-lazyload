import { describe, test, expect, vi, beforeEach } from "vitest";
import {
  addOneShotEventListeners,
  cleanupElementListeners,
  hasEventListeners
} from "../../src/event.js";
import { getExtendedSettings } from "../../src/defaults.js";
import { getStatus, setStatus } from "../../src/data.js";
import { statusError, statusLoaded, statusNative } from "../../src/elementStatus.js";
import { load } from "../../src/load.js";
import { getTempImage } from "../../src/tempImage.js";

describe("event handlers", () => {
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

  test("load event on img updates status, classes, counters, unobserves, and calls callback_finish", () => {
    const callback_loaded = vi.fn();
    const callback_finish = vi.fn();
    settings = getExtendedSettings({ callback_loaded, callback_finish });

    const img = document.createElement("img");
    img.setAttribute("data-src", "1.gif");
    load(img, settings, instance);
    expect(instance.loadingCount).toBe(1);
    expect(hasEventListeners(img)).toBe(true);

    img.dispatchEvent(new Event("load"));

    expect(instance.loadingCount).toBe(0);
    expect(instance.toLoadCount).toBe(0);
    expect(img.classList.contains("loading")).toBe(false);
    expect(img.classList.contains("loaded")).toBe(true);
    expect(getStatus(img)).toBe(statusLoaded);
    expect(unobserve).toHaveBeenCalledWith(img);
    expect(callback_loaded).toHaveBeenCalledWith(img, instance);
    expect(callback_finish).toHaveBeenCalledWith(instance);
    expect(hasEventListeners(img)).toBe(false);
  });

  test("video listens to loadeddata event", () => {
    const callback_loaded = vi.fn();
    settings = getExtendedSettings({ callback_loaded });
    const video = document.createElement("video");
    video.load = vi.fn();
    video.setAttribute("data-src", "movie.mp4");

    load(video, settings, instance);
    video.dispatchEvent(new Event("loadeddata"));

    expect(getStatus(video)).toBe(statusLoaded);
    expect(callback_loaded).toHaveBeenCalledWith(video, instance);
  });

  test("error event with restore_on_error restores img, picture sources, data-bg, video, and object", () => {
    settings = getExtendedSettings({ restore_on_error: true });

    // 1. picture + source
    const picture = document.createElement("picture");
    const source = document.createElement("source");
    source.setAttribute("data-srcset", "bad.webp");
    const picImg = document.createElement("img");
    picImg.setAttribute("src", "fallback.jpg");
    picImg.setAttribute("data-src", "bad.jpg");
    picture.append(source, picImg);
    load(picImg, settings, { ...instance, loadingCount: 0, toLoadCount: 1 });
    picImg.dispatchEvent(new Event("error"));
    expect(getStatus(picImg)).toBe(statusError);
    expect(source.hasAttribute("srcset")).toBe(false);
    expect(picImg.getAttribute("src")).toBe("fallback.jpg");

    // 2. data-bg element
    const bgDiv = document.createElement("div");
    bgDiv.style.backgroundImage = "url(orig.gif)";
    bgDiv.setAttribute("data-bg", "bad-bg.gif");
    load(bgDiv, settings, { ...instance, loadingCount: 0, toLoadCount: 1 });
    const tempImg = getTempImage(bgDiv);
    tempImg.dispatchEvent(new Event("error"));
    expect(getStatus(bgDiv)).toBe(statusError);
    expect(bgDiv.style.backgroundImage).toMatch(/orig\.gif/);
    expect(getTempImage(bgDiv)).toBeUndefined();

    // 3. video + source
    const video = document.createElement("video");
    video.load = vi.fn();
    const vidSource = document.createElement("source");
    vidSource.setAttribute("data-src", "bad.mp4");
    video.appendChild(vidSource);
    video.setAttribute("data-poster", "bad-poster.jpg");
    load(video, settings, { ...instance, loadingCount: 0, toLoadCount: 1 });
    video.dispatchEvent(new Event("error"));
    expect(vidSource.hasAttribute("src")).toBe(false);
    expect(video.hasAttribute("poster")).toBe(false);

    // 4. object
    const obj = document.createElement("object");
    obj.setAttribute("data", "orig.svg");
    obj.setAttribute("data-src", "bad.svg");
    load(obj, settings, { ...instance, loadingCount: 0, toLoadCount: 1 });
    obj.dispatchEvent(new Event("error"));
    expect(obj.getAttribute("data")).toBe("orig.svg");
  });

  test("native mode does not decrement counters into negative numbers", () => {
    const callback_loaded = vi.fn();
    const callback_finish = vi.fn();
    settings = getExtendedSettings({ callback_loaded, callback_finish });

    const img = document.createElement("img");
    setStatus(img, statusNative);
    instance.loadingCount = 0;
    instance.toLoadCount = 0;

    addOneShotEventListeners(img, settings, instance);
    img.dispatchEvent(new Event("load"));

    expect(instance.loadingCount).toBe(0);
    expect(instance.toLoadCount).toBe(0);
    expect(callback_loaded).toHaveBeenCalledWith(img, instance);
    expect(callback_finish).not.toHaveBeenCalled();
  });

  test("addOneShotEventListeners ignores duplicate registration while active, cleanup removes listeners", () => {
    const img = document.createElement("img");
    addOneShotEventListeners(img, settings, instance);
    addOneShotEventListeners(img, settings, instance);
    expect(hasEventListeners(img)).toBe(true);

    cleanupElementListeners(img);
    expect(hasEventListeners(img)).toBe(false);
  });
});
