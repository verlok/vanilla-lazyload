import { describe, test, expect, vi, afterEach } from "vitest";
import { autoInitialize } from "../../src/autoInitialize.js";

describe("autoInitialize", () => {
  const listeners = [];

  afterEach(() => {
    while (listeners.length) {
      window.removeEventListener("LazyLoad::Initialized", listeners.pop());
    }
  });

  test("does nothing when options are null or undefined", () => {
    const MockLazyLoad = vi.fn();
    autoInitialize(MockLazyLoad, undefined);
    autoInitialize(MockLazyLoad, null);
    expect(MockLazyLoad).not.toHaveBeenCalled();
  });

  test("does nothing when options is an empty array", () => {
    const MockLazyLoad = vi.fn();
    const eventSpy = vi.fn();
    listeners.push(eventSpy);
    window.addEventListener("LazyLoad::Initialized", eventSpy);

    autoInitialize(MockLazyLoad, []);
    expect(MockLazyLoad).not.toHaveBeenCalled();
    expect(eventSpy).not.toHaveBeenCalled();
  });

  test("creates one instance and dispatches LazyLoad::Initialized for plain object", () => {
    const MockLazyLoad = vi.fn(function (opts) {
      this.opts = opts;
    });
    const received = [];
    const listener = (e) => received.push(e.detail.instance);
    listeners.push(listener);
    window.addEventListener("LazyLoad::Initialized", listener);

    const opts = { threshold: 100 };
    autoInitialize(MockLazyLoad, opts);

    expect(MockLazyLoad).toHaveBeenCalledTimes(1);
    expect(MockLazyLoad).toHaveBeenCalledWith(opts);
    expect(received).toHaveLength(1);
    expect(received[0].opts).toBe(opts);
  });

  test("creates N instances and dispatches N events for array of options", () => {
    const MockLazyLoad = vi.fn(function (opts) {
      this.opts = opts;
    });
    const received = [];
    const listener = (e) => received.push(e.detail.instance);
    listeners.push(listener);
    window.addEventListener("LazyLoad::Initialized", listener);

    const optsList = [{ elements_selector: ".a" }, { elements_selector: ".b" }];
    autoInitialize(MockLazyLoad, optsList);

    expect(MockLazyLoad).toHaveBeenCalledTimes(2);
    expect(received).toHaveLength(2);
    expect(received[0].opts).toBe(optsList[0]);
    expect(received[1].opts).toBe(optsList[1]);
  });
});
