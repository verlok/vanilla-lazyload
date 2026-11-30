import { runningOnBrowser } from "./environment.js";
import { loadNative } from "./load.js";
import { setToLoadCount } from "./counters.js";

const tagsWithNativeLazy = ["IMG", "IFRAME", "VIDEO"];

export const shouldUseNative = (settings) =>
  runningOnBrowser && settings.use_native && "loading" in HTMLImageElement.prototype;

export const loadAllNative = (elements, settings, instance) => {
  elements.forEach((element) => {
    if (!tagsWithNativeLazy.includes(element.tagName)) {
      return;
    }
    loadNative(element, settings, instance);
  });
  setToLoadCount(instance, 0);
};
