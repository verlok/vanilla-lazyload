import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import LazyLoad from "../../src/lazyload.js";
import { getStatus } from "../../src/data.js";
import { hasOriginalAttrs } from "../../src/originalAttributes.js";
import { hasEventListeners } from "../../src/event.js";
import { getTempImage } from "../../src/tempImage.js";
import { statusLoaded, statusLoading, statusNative } from "../../src/elementStatus.js";

describe("LazyLoad class", () => {
  let container;
  let originalIntersectionObserver;
  let observeSpy;
  let unobserveSpy;
  let disconnectSpy;
  let lastObserverCallback;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);

    observeSpy = vi.fn();
    unobserveSpy = vi.fn();
    disconnectSpy = vi.fn();
    originalIntersectionObserver = globalThis.IntersectionObserver;
    globalThis.IntersectionObserver = vi.fn(function (cb) {
      lastObserverCallback = cb;
      return {
        observe: observeSpy,
        unobserve: unobserveSpy,
        disconnect: disconnectSpy
      };
    });
  });

  afterEach(() => {
    globalThis.IntersectionObserver = originalIntersectionObserver;
    container.remove();
    delete HTMLImageElement.prototype.loading;
  });

  test("creates an ES6 class instance, sets counts, and observes matching elements", () => {
    container.innerHTML = '<img class="lazy" data-src="1.gif"><img class="lazy" data-src="2.gif">';
    const instance = new LazyLoad({ container });

    expect(instance).toBeInstanceOf(LazyLoad);
    expect(instance.constructor).toBe(LazyLoad);
    expect(instance.loadingCount).toBe(0);
    expect(instance.toLoadCount).toBe(2);
    expect(observeSpy).toHaveBeenCalledTimes(2);

    instance.destroy();
  });

  test("loadAll loads all unmanaged elements and unobserves them", () => {
    container.innerHTML = '<img class="lazy" data-src="1.gif"><img class="lazy" data-src="2.gif">';
    const instance = new LazyLoad({ container });
    instance.loadAll();

    const imgs = container.querySelectorAll("img");
    expect(imgs[0].getAttribute("src")).toBe("1.gif");
    expect(imgs[1].getAttribute("src")).toBe("2.gif");
    expect(getStatus(imgs[0])).toBe(statusLoading);
    expect(unobserveSpy).toHaveBeenCalledTimes(2);

    instance.destroy();
  });

  test("update(nodeSet) observes explicitly provided elements", () => {
    const instance = new LazyLoad({ container });
    const extra = document.createElement("img");
    extra.setAttribute("data-src", "extra.gif");
    container.appendChild(extra);

    instance.update([extra]);
    expect(observeSpy).toHaveBeenCalledWith(extra);
    expect(instance.toLoadCount).toBe(1);

    instance.destroy();
  });

  test("restoreAll restores DOM attributes and destroy cleans listeners, tempImages, and is idempotent", () => {
    container.innerHTML = `
      <picture>
        <source data-srcset="1.webp">
        <img class="lazy" data-src="1.jpg">
      </picture>
      <div class="lazy" data-bg="bg.jpg"></div>
    `;
    const instance = new LazyLoad({ container });
    const img = container.querySelector("img");
    const source = container.querySelector("source");
    const bgDiv = container.querySelector("div");

    lastObserverCallback([
      { target: img, isIntersecting: true },
      { target: bgDiv, isIntersecting: true }
    ]);

    expect(hasOriginalAttrs(source)).toBe(true);
    expect(hasEventListeners(img)).toBe(true);
    expect(getTempImage(bgDiv)).toBeDefined();

    instance.restoreAll();
    expect(source.hasAttribute("srcset")).toBe(false);
    expect(img.hasAttribute("src")).toBe(false);
    expect(bgDiv.style.backgroundImage).toBe("");
    expect(hasOriginalAttrs(source)).toBe(false);
    expect(hasEventListeners(img)).toBe(false);
    expect(getTempImage(bgDiv)).toBeUndefined();

    // Destroy cleans up and double-destroy / post-destroy methods are safe no-ops
    disconnectSpy.mockClear();
    const removeListenerSpy = vi.spyOn(window, "removeEventListener");
    instance.destroy();
    expect(disconnectSpy).toHaveBeenCalledTimes(1);
    expect(removeListenerSpy).toHaveBeenCalledWith("online", expect.any(Function));
    expect(() => instance.destroy()).not.toThrow();
    expect(() => instance.restoreAll()).not.toThrow();
    expect(() => instance.update()).not.toThrow();
    expect(() => instance.loadAll()).not.toThrow();
    removeListenerSpy.mockRestore();
  });

  test("static LazyLoad.load and LazyLoad.resetStatus work independently", () => {
    const img = document.createElement("img");
    img.setAttribute("data-src", "static.gif");
    LazyLoad.load(img);
    expect(img.getAttribute("src")).toBe("static.gif");
    expect(getStatus(img)).toBe(statusLoading);

    img.dispatchEvent(new Event("load"));
    expect(getStatus(img)).toBe(statusLoaded);

    LazyLoad.resetStatus(img);
    expect(getStatus(img)).toBeNull();
  });

  test("use_native sets loading=lazy and delegates without IntersectionObserver", () => {
    Object.defineProperty(HTMLImageElement.prototype, "loading", {
      value: "eager",
      configurable: true
    });
    container.innerHTML = '<img class="lazy" data-src="native.gif">';
    const instance = new LazyLoad({ container, use_native: true });

    const img = container.querySelector("img");
    expect(globalThis.IntersectionObserver).not.toHaveBeenCalled();
    expect(img.getAttribute("loading")).toBe("lazy");
    expect(img.getAttribute("src")).toBe("native.gif");
    expect(getStatus(img)).toBe(statusNative);
    expect(instance.toLoadCount).toBe(0);

    instance.destroy();
  });
});
