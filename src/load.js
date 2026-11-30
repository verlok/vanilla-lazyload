import {
  setBackground,
  setImgsetBackground,
  setMultiBackground,
  setSources,
  setSourcesNative
} from "./set.js";
import { setStatus } from "./data.js";
import { addOneShotEventListeners, hasLoadEvent } from "./event.js";
import { statusNative } from "./elementStatus.js";

const loadBackground = (element, settings, instance) => {
  setBackground(element, settings, instance);
  setMultiBackground(element, settings, instance);
  setImgsetBackground(element, settings, instance);
};

const loadRegular = (element, settings, instance) => {
  addOneShotEventListeners(element, settings, instance);
  setSources(element, settings, instance);
};

export const load = (element, settings, instance) => {
  if (hasLoadEvent(element)) {
    loadRegular(element, settings, instance);
  } else {
    loadBackground(element, settings, instance);
  }
};

export const loadNative = (element, settings, instance) => {
  element.setAttribute("loading", "lazy");
  addOneShotEventListeners(element, settings, instance);
  setSourcesNative(element, settings);
  setStatus(element, statusNative);
};
