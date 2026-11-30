import expectExtend from "./lib/expectExtend.js";
import getFakeInstance from "./lib/getFakeInstance.js";
import { getExtendedSettings } from "../../src/defaults.js";
import { expect, beforeEach, afterEach, describe, test, vi } from "vitest";

import {
  setBackground,
  setMultiBackground,
  setImgsetBackground,
  setSources,
  setSourcesNative
} from "../../src/set.js";
import { decreaseToLoadCount, setToLoadCount } from "../../src/counters.js";

expectExtend(expect);

describe("applied backgrounds", () => {
  test.each([
    ["data-bg-multi", "url(1.gif), url(2.gif)", setMultiBackground],
    ["data-bg-set", 'url("1.gif") 1x, url("2.gif") 2x', setImgsetBackground]
  ])("unobserves completed %s elements", (attribute, value, applyBackground) => {
    const element = document.createElement("div");
    const unobserve = vi.fn();
    element.setAttribute(attribute, value);
    applyBackground(element, getExtendedSettings(), { _observer: { unobserve }, toLoadCount: 1, loadingCount: 0 });
    expect(unobserve).toHaveBeenCalledWith(element);
  });

  test("decrements toLoadCount and triggers callback_finish when last applied background completes", () => {
    const element = document.createElement("div");
    const callback_applied = vi.fn();
    const callback_finish = vi.fn();
    const mockInstance = { _observer: { unobserve: vi.fn() }, toLoadCount: 1, loadingCount: 0 };
    const bgSetter = vi.fn();
    Object.defineProperty(element.style, "backgroundImage", {
      set: bgSetter,
      get: () => "",
      configurable: true
    });
    element.setAttribute("data-bg-set", 'url("1.gif") 1x|url("2.gif") 1x');

    setImgsetBackground(
      element,
      getExtendedSettings({ callback_applied, callback_finish }),
      mockInstance
    );

    expect(mockInstance.toLoadCount).toBe(0);
    expect(bgSetter).toHaveBeenCalledWith('image-set(url("1.gif") 1x),image-set(url("2.gif") 1x)');
    expect(callback_applied).toHaveBeenCalledWith(element, mockInstance);
    expect(callback_finish).toHaveBeenCalledWith(mockInstance);
  });

  test("keeps observing when unobserve_completed is disabled", () => {
    const element = document.createElement("div");
    const unobserve = vi.fn();
    element.setAttribute("data-bg-multi", "url(1.gif), url(2.gif)");
    setMultiBackground(element, getExtendedSettings({ unobserve_completed: false }), { _observer: { unobserve } });
    expect(unobserve).not.toHaveBeenCalled();
  });
});

var outerDiv, settings, instance;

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

describe("setCounters", () => {
  test('decreaseToLoadCount decreases toLoadCount by 1', () => {
    const mockInstance = { toLoadCount: 5 };
    decreaseToLoadCount(mockInstance);
    expect(mockInstance.toLoadCount).toBe(4);
  });

  test('setToLoadCount sets toLoadCount to the given value', () => {
    const mockInstance = {};
    setToLoadCount(mockInstance, 10);
    expect(mockInstance.toLoadCount).toBe(10);
  });
})

describe("setSources for image", () => {
  let img;
  const url1 = "1.gif";
  const url200 = "200.gif";
  const url400 = "400.gif";

  beforeEach(() => {
    outerDiv.appendChild((img = document.createElement("img")));
  });

  afterEach(() => {
    outerDiv.removeChild(img);
    img = null;
  });

  test("with initially empty src and srcset", () => {
    img.setAttribute("data-src", url200);
    img.setAttribute("data-srcset", url400);
    setSources(img, settings, instance);
    expect(img).toHaveAttribute("src", url200);
    expect(img).toHaveAttribute("srcset", url400);
  });

  test("with initial values in src and srcset", () => {
    img.setAttribute("data-src", url200);
    img.setAttribute("data-srcset", url400);
    img.setAttribute("src", url1);
    img.setAttribute("srcset", url1);
    setSources(img, settings, instance);
    expect(img).toHaveAttribute("src", url200);
    expect(img).toHaveAttribute("srcset", url400);
  });
  test("with initial values in src and srcset and empty data-*", () => {
    img.setAttribute("data-src", "");
    img.setAttribute("data-srcset", "");
    img.setAttribute("src", url200);
    img.setAttribute("srcset", url400);
    setSources(img, settings, instance);
    expect(img).toHaveAttribute("src", url200);
    expect(img).toHaveAttribute("srcset", url400);
  });
});

describe("setSources for iframe", () => {
  let iframe;
  const srcToLoad = "http://www.google.it";
  const preloadedSrc = srcToLoad + "/doodle";

  beforeEach(() => {
    outerDiv.appendChild((iframe = document.createElement("iframe")));
  });

  afterEach(() => {
    outerDiv.removeChild(iframe);
    iframe = null;
  });

  test("with initially empty src", () => {
    iframe.setAttribute("data-src", srcToLoad);
    setSources(iframe, settings, instance);
    expect(iframe).toHaveAttribute("src", srcToLoad);
  });
  test("with initial value in src", () => {
    iframe.setAttribute("data-src", srcToLoad);
    iframe.setAttribute("src", preloadedSrc);
    setSources(iframe, settings, instance);
    expect(iframe).toHaveAttribute("src", srcToLoad);
  });
  test("with initial value in src and empty data-src", () => {
    iframe.setAttribute("data-src", "");
    iframe.setAttribute("src", preloadedSrc);
    setSources(iframe, settings, instance);
    expect(iframe).toHaveAttribute("src", preloadedSrc);
  });
});

const expectBackgroundUrl = (element, url) => {
  expect(element.style.backgroundImage).toMatch(
    new RegExp(`^url\\("?${url.replace(".", "\\.")}"?\\)$`)
  );
};

describe("setBackground for single background image", () => {
  let innerDiv;
  const url100 = "100.gif";
  const url200 = "200.gif";

  beforeEach(() => {
    outerDiv.appendChild((innerDiv = document.createElement("div")));
  });

  afterEach(() => {
    outerDiv.removeChild(innerDiv);
    innerDiv = null;
  });

  test("with initially empty style attribute", () => {
    innerDiv.setAttribute("data-bg", url200);
    setBackground(innerDiv, settings, instance);
    expectBackgroundUrl(innerDiv, url200);
  });
  test("with initially present style attribute", () => {
    innerDiv.setAttribute("data-bg", url100);
    innerDiv.style.padding = "1px";
    setBackground(innerDiv, settings, instance);
    expectBackgroundUrl(innerDiv, url100);
    expect(innerDiv.style.padding).toBe("1px");
  });
  test("with initially present style and background", () => {
    innerDiv.setAttribute("data-bg", url200);
    innerDiv.style.padding = "1px";
    innerDiv.style.backgroundImage = `url(${url100})`;
    setBackground(innerDiv, settings, instance);
    expectBackgroundUrl(innerDiv, url200);
    expect(innerDiv.style.padding).toBe("1px");
  });
  test("uses data-bg-hidpi when devicePixelRatio > 1", () => {
    const originalDpr = window.devicePixelRatio;
    Object.defineProperty(window, "devicePixelRatio", { value: 2, configurable: true });
    innerDiv.setAttribute("data-bg", url100);
    innerDiv.setAttribute("data-bg-hidpi", url200);
    setBackground(innerDiv, settings, instance);
    expectBackgroundUrl(innerDiv, url200);
    Object.defineProperty(window, "devicePixelRatio", { value: originalDpr, configurable: true });
  });
});

describe("setMultiBackground for multiple background image", () => {
  let innerDiv;
  const url100 = "100.gif";
  const url200 = "200.gif";

  beforeEach(() => {
    outerDiv.appendChild((innerDiv = document.createElement("div")));
  });

  afterEach(() => {
    outerDiv.removeChild(innerDiv);
    innerDiv = null;
  });

  test("with initially empty style attribute", () => {
    innerDiv.setAttribute("data-bg-multi", `url(${url200})`);
    setMultiBackground(innerDiv, settings, instance);
    expectBackgroundUrl(innerDiv, url200);
  });
  test("with initially present style attribute", () => {
    innerDiv.setAttribute("data-bg-multi", `url(${url100})`);
    innerDiv.style.padding = "1px";
    setMultiBackground(innerDiv, settings, instance);
    expectBackgroundUrl(innerDiv, url100);
    expect(innerDiv.style.padding).toBe("1px");
  });
  test("with initially present style and background", () => {
    innerDiv.setAttribute("data-bg-multi", `url(${url200})`);
    innerDiv.style.padding = "1px";
    innerDiv.style.backgroundImage = `url(${url100})`;
    setMultiBackground(innerDiv, settings, instance);
    expectBackgroundUrl(innerDiv, url200);
    expect(innerDiv.style.padding).toBe("1px");
  });
  test("uses data-bg-multi-hidpi when devicePixelRatio > 1", () => {
    const originalDpr = window.devicePixelRatio;
    Object.defineProperty(window, "devicePixelRatio", { value: 2, configurable: true });
    innerDiv.setAttribute("data-bg-multi", `url(${url100})`);
    innerDiv.setAttribute("data-bg-multi-hidpi", `url(${url200})`);
    setMultiBackground(innerDiv, settings, instance);
    expectBackgroundUrl(innerDiv, url200);
    Object.defineProperty(window, "devicePixelRatio", { value: originalDpr, configurable: true });
  });
});

describe("setSources for video", () => {
  let video, source1, source2;
  const videoUrlMp4 = "foobar.mp4";
  const videoUrlAvi = "foobar.avi";
  const videoUrlWebm = "foobar.webm";

  beforeEach(() => {
    outerDiv.appendChild((video = document.createElement("video")));
    /* video.appendChild(document.createElement("source"));
    video.appendChild(document.createElement("source")); */
  });

  afterEach(() => {
    outerDiv.removeChild(video);
    source1 = null;
    source2 = null;
    video = null;
  });

  test("with initially empty src", () => {
    video.load = vi.fn();
    video.setAttribute("data-src", videoUrlAvi);
    video.setAttribute("data-poster", "poster.jpg");
    setSources(video, settings, instance);
    expect(video).toHaveAttribute("src", videoUrlAvi);
    expect(video).toHaveAttribute("poster", "poster.jpg");
    expect(video.load).toHaveBeenCalled();
  });

  test("with source elements", () => {
    video.load = vi.fn();
    video.setAttribute("data-src", videoUrlAvi);
    video.appendChild((source1 = document.createElement("source")));
    video.appendChild((source2 = document.createElement("source")));
    source1.setAttribute("data-src", videoUrlMp4);
    source2.setAttribute("data-src", videoUrlWebm);
    setSources(video, settings, instance);
    expect(video).toHaveAttribute("src", videoUrlAvi);
    expect(source1).toHaveAttribute("src", videoUrlMp4);
    expect(source2).toHaveAttribute("src", videoUrlWebm);
    expect(video.load).toHaveBeenCalled();
  });
});

describe("setSources for picture", () => {
  let img, picture, source1, source2;
  const url1 = "1.gif";
  const url200 = "200.gif";
  const url400 = "400.gif";

  beforeEach(() => {
    outerDiv.appendChild((picture = document.createElement("picture")));
    picture.appendChild((source1 = document.createElement("source")));
    picture.appendChild((source2 = document.createElement("source")));
    picture.appendChild((img = document.createElement("img")));
  });

  afterEach(() => {
    outerDiv.removeChild(picture);
    picture = null;
    source1 = null;
    source2 = null;
    img = null;
  });

  test("with initially empty srcset", () => {
    source1.setAttribute("data-srcset", url200);
    source2.setAttribute("data-srcset", url400);
    setSources(img, settings, instance);
    expect(source1).toHaveAttribute("srcset", url200);
    expect(source2).toHaveAttribute("srcset", url400);
  });

  test("with initial value in srcset", () => {
    source1.setAttribute("data-srcset", url200);
    source2.setAttribute("data-srcset", url400);
    source1.setAttribute("srcset", url1);
    source2.setAttribute("srcset", url1);
    setSources(img, settings, instance);
    expect(source1).toHaveAttribute("srcset", url200);
    expect(source2).toHaveAttribute("srcset", url400);
  });

  test("with initial value in srcset and empty data-srcset", () => {
    source1.setAttribute("data-srcset", "");
    source2.setAttribute("data-srcset", "");
    source1.setAttribute("srcset", url200);
    source2.setAttribute("srcset", url400);
    setSources(img, settings, instance);
    expect(source1).toHaveAttribute("srcset", url200);
    expect(source2).toHaveAttribute("srcset", url400);
  });
});

describe("setSources for object and native", () => {
  test("sets data attribute on object", () => {
    const obj = document.createElement("object");
    obj.setAttribute("data-src", "diagram.svg");
    setSources(obj, settings, instance);
    expect(obj).toHaveAttribute("data", "diagram.svg");
  });

  test("setSourcesNative sets attributes without incrementing loadingCount", () => {
    const img = document.createElement("img");
    img.setAttribute("data-src", "1.gif");
    img.setAttribute("data-sizes", "50vw");
    setSourcesNative(img, settings);
    expect(img).toHaveAttribute("src", "1.gif");
    expect(img).toHaveAttribute("sizes", "50vw");
    expect(instance.loadingCount).toBe(0);
  });
});
