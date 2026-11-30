import { describe, test, expect } from "vitest";
import { addClass, removeClass } from "../../src/class.js";

describe("class helpers", () => {
  test("addClass and removeClass toggle non-empty classes and ignore empty strings", () => {
    const el = document.createElement("div");

    addClass(el, "");
    expect(el.className).toBe("");

    addClass(el, "loaded");
    expect(el.classList.contains("loaded")).toBe(true);

    removeClass(el, "");
    expect(el.classList.contains("loaded")).toBe(true);

    removeClass(el, "loaded");
    expect(el.classList.contains("loaded")).toBe(false);
  });
});
