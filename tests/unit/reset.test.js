import expectExtend from "./lib/expectExtend.js";
import { expect, beforeEach, afterEach, describe, test } from "vitest";

import { resetSourcesImg } from "../../src/reset.js";

expectExtend(expect);

let outerDiv;

beforeEach(() => {
  outerDiv = document.createElement("div");
});

afterEach(() => {
  outerDiv = null;
});

describe("resetSourcesImg", () => {
  let img;
  const url1 = "1.gif";
  const url200 = "200.gif";
  const sizes50 = "50vw";

  beforeEach(() => {
    outerDiv.appendChild((img = document.createElement("img")));
  });

  afterEach(() => {
    outerDiv.removeChild(img);
    img = null;
  });

  test("removes src, srcset and sizes from img", () => {
    img.setAttribute("src", url1);
    img.setAttribute("srcset", url200);
    img.setAttribute("sizes", sizes50);
    resetSourcesImg(img);
    expect(img).not.toHaveAttribute("src");
    expect(img).not.toHaveAttribute("srcset");
    expect(img).not.toHaveAttribute("sizes");
  });

  test("removes src, srcset and sizes from picture sources as well", () => {
    const picture = document.createElement("picture");
    const source = document.createElement("source");
    source.setAttribute("srcset", url200);
    source.setAttribute("sizes", sizes50);
    const picImg = document.createElement("img");
    picImg.setAttribute("src", url1);
    picture.appendChild(source);
    picture.appendChild(picImg);

    resetSourcesImg(picImg);
    expect(source).not.toHaveAttribute("srcset");
    expect(source).not.toHaveAttribute("sizes");
    expect(picImg).not.toHaveAttribute("src");
  });
});
