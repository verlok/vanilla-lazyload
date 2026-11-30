import expectExtend from "./lib/expectExtend.js";
import getFakeInstance from "./lib/getFakeInstance.js";
import { getExtendedSettings } from "../../src/defaults.js";
import { expect, beforeEach, afterEach, describe, test, vi } from "vitest";

import { setSources, setBackground, setMultiBackground } from "../../src/set.js";
import { getOriginalAttrs, hasOriginalAttrs } from "../../src/originalAttributes.js";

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

describe("Original attributes", () => {
  test("are saved correctly for img", () => {
    const img = document.createElement("img");
    outerDiv.appendChild(img);
    img.setAttribute("src", "1.gif");
    img.setAttribute("srcset", "2.gif");
    img.setAttribute("sizes", "100vw");
    img.setAttribute("data-src", "200.gif");
    img.setAttribute("data-srcset", "400.gif");
    img.setAttribute("data-sizes", "50vw");
    setSources(img, settings, instance);
    const originals = getOriginalAttrs(img);
    expect(originals.src).toBe("1.gif");
    expect(originals.srcset).toBe("2.gif");
    expect(originals.sizes).toBe("100vw");
  });

  test("are saved correctly for iframe", () => {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("src", "about:blank");
    iframe.setAttribute("data-src", "https://example.com");
    setSources(iframe, settings, instance);
    expect(getOriginalAttrs(iframe)).toEqual({ src: "about:blank" });
  });

  test("are saved correctly for video and its sources", () => {
    const video = document.createElement("video");
    video.load = vi.fn();
    video.setAttribute("poster", "poster1.jpg");
    video.setAttribute("data-src", "video.mp4");
    video.setAttribute("data-poster", "poster2.jpg");
    const source = document.createElement("source");
    source.setAttribute("src", "old.mp4");
    source.setAttribute("data-src", "new.mp4");
    video.appendChild(source);

    setSources(video, settings, instance);
    expect(getOriginalAttrs(video)).toEqual({ src: null, poster: "poster1.jpg" });
    expect(getOriginalAttrs(source)).toEqual({ src: "old.mp4" });
  });

  test("are saved correctly for picture and its sources", () => {
    const picture = document.createElement("picture");
    const source = document.createElement("source");
    const img = document.createElement("img");
    source.setAttribute("srcset", "old.webp");
    source.setAttribute("data-srcset", "new.webp");
    img.setAttribute("data-src", "new.jpg");
    picture.appendChild(source);
    picture.appendChild(img);

    setSources(img, settings, instance);
    expect(getOriginalAttrs(source)).toEqual({ srcset: "old.webp", sizes: null, src: null });
    expect(hasOriginalAttrs(img)).toBe(true);
  });

  test("are saved correctly for object", () => {
    const obj = document.createElement("object");
    obj.setAttribute("data", "old.svg");
    obj.setAttribute("data-src", "new.svg");
    setSources(obj, settings, instance);
    expect(getOriginalAttrs(obj)).toEqual({ data: "old.svg" });
  });

  test("are saved correctly for background images", () => {
    const bgDiv = document.createElement("div");
    bgDiv.style.backgroundImage = "url(initial.gif)";
    bgDiv.setAttribute("data-bg", "lazy.gif");
    setBackground(bgDiv, settings, instance);
    expect(getOriginalAttrs(bgDiv).backgroundImage).toMatch(/initial\.gif/);

    const multiDiv = document.createElement("div");
    multiDiv.setAttribute("data-bg-multi", "url(1.gif), url(2.gif)");
    setMultiBackground(multiDiv, settings, instance);
    expect(getOriginalAttrs(multiDiv)).toEqual({ backgroundImage: "" });
  });
});
