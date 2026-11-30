import { describe, test, expect } from "vitest";
import {
  toArray,
  queryElements,
  excludeManagedElements,
  filterErrorElements,
  getElementsToLoad
} from "../../src/dom.js";
import { setStatus } from "../../src/data.js";
import {
  statusApplied,
  statusEntered,
  statusError,
  statusLoaded,
  statusLoading,
  statusNative
} from "../../src/elementStatus.js";

describe("dom helpers", () => {
  test("toArray converts NodeList to Array", () => {
    const div = document.createElement("div");
    div.innerHTML = "<img class='a'><img class='a'>";
    const arr = toArray(div.querySelectorAll(".a"));
    expect(Array.isArray(arr)).toBe(true);
    expect(arr).toHaveLength(2);
  });

  test("queryElements returns empty array when container is null", () => {
    expect(queryElements({ container: null, elements_selector: ".lazy" })).toEqual([]);
  });

  test("excludeManagedElements filters out elements with any ll-status", () => {
    const statuses = [
      statusLoading,
      statusLoaded,
      statusApplied,
      statusEntered,
      statusError,
      statusNative
    ];
    const managed = statuses.map((s) => {
      const el = document.createElement("img");
      setStatus(el, s);
      return el;
    });
    const fresh = document.createElement("img");

    expect(excludeManagedElements([...managed, fresh])).toEqual([fresh]);
  });

  test("filterErrorElements returns only elements with error status", () => {
    const errEl = document.createElement("img");
    const loadedEl = document.createElement("img");
    setStatus(errEl, statusError);
    setStatus(loadedEl, statusLoaded);
    expect(filterErrorElements([errEl, loadedEl])).toEqual([errEl]);
  });

  test("getElementsToLoad uses provided elements or queries container", () => {
    const container = document.createElement("div");
    const img1 = document.createElement("img");
    img1.className = "lazy";
    const img2 = document.createElement("img");
    img2.className = "lazy";
    setStatus(img2, statusLoaded);
    container.append(img1, img2);

    const settings = { container, elements_selector: ".lazy" };
    expect(getElementsToLoad(undefined, settings)).toEqual([img1]);

    const explicit = document.createElement("img");
    expect(getElementsToLoad([explicit, img2], settings)).toEqual([explicit]);
  });
});
