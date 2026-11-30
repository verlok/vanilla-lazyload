import { addClass, removeClass } from "./class.js";
import { safeCallback } from "./callback.js";
import { hasStatusNative, setStatus } from "./data.js";
import { statusError, statusLoaded } from "./elementStatus.js";
import { deleteTempImage, getTempImage } from "./tempImage.js";
import { unobserve } from "./unobserve.js";
import {
  decreaseToLoadCount,
  haveElementsToLoad,
  isSomethingLoading,
  updateLoadingCount
} from "./counters.js";
import { restoreAttributes } from "./restoreAttributes.js";

const elementsWithLoadEvent = ["IMG", "IFRAME", "VIDEO", "OBJECT"];
export const hasLoadEvent = (element) => elementsWithLoadEvent.includes(element.tagName);

const eventListenersMap = new WeakMap();

export const checkFinish = (settings, instance) => {
  if (instance && !isSomethingLoading(instance) && !haveElementsToLoad(instance)) {
    safeCallback(settings.callback_finish, instance);
  }
};

export const addEventListener = (element, eventName, handler) => {
  element.addEventListener(eventName, handler);
  let listeners = eventListenersMap.get(element);
  if (!listeners) {
    listeners = {};
    eventListenersMap.set(element, listeners);
  }
  listeners[eventName] = handler;
};

export const removeEventListener = (element, eventName, handler) => {
  element.removeEventListener(eventName, handler);
};

export const hasEventListeners = (element) => eventListenersMap.has(element);

export const addEventListeners = (element, loadHandler, errorHandler) => {
  if (!hasEventListeners(element)) {
    eventListenersMap.set(element, {});
  }
  const loadEventName = element.tagName === "VIDEO" ? "loadeddata" : "load";
  addEventListener(element, loadEventName, loadHandler);
  addEventListener(element, "error", errorHandler);
};

export const removeEventListeners = (element) => {
  const eventListeners = eventListenersMap.get(element);
  if (!eventListeners) {
    return;
  }
  for (const [eventName, handler] of Object.entries(eventListeners)) {
    removeEventListener(element, eventName, handler);
  }
  eventListenersMap.delete(element);
};

export const cleanupElementListeners = (element) => {
  const tempImage = getTempImage(element);
  if (tempImage) {
    removeEventListeners(tempImage);
    deleteTempImage(element);
  }
  removeEventListeners(element);
};

export const doneHandler = (element, settings, instance, goingNative = false) => {
  deleteTempImage(element);
  if (!goingNative) {
    updateLoadingCount(instance, -1);
    decreaseToLoadCount(instance);
  }
  removeClass(element, settings.class_loading);
  if (settings.unobserve_completed) {
    unobserve(element, instance);
  }
};

export const loadHandler = (event, element, settings, instance) => {
  const goingNative = hasStatusNative(element);
  doneHandler(element, settings, instance, goingNative);
  addClass(element, settings.class_loaded);
  setStatus(element, statusLoaded);
  safeCallback(settings.callback_loaded, element, instance);
  if (!goingNative) {checkFinish(settings, instance);}
};

export const errorHandler = (event, element, settings, instance) => {
  const goingNative = hasStatusNative(element);
  doneHandler(element, settings, instance, goingNative);
  addClass(element, settings.class_error);
  setStatus(element, statusError);
  safeCallback(settings.callback_error, element, instance);
  if (settings.restore_on_error) {restoreAttributes(element);}
  if (!goingNative) {checkFinish(settings, instance);}
};

export const addOneShotEventListeners = (element, settings, instance) => {
  const elementToListenTo = getTempImage(element) || element;
  if (hasEventListeners(elementToListenTo)) {
    // This happens when loading is retried twice
    return;
  }
  const _loadHandler = (event) => {
    loadHandler(event, element, settings, instance);
    removeEventListeners(elementToListenTo);
  };
  const _errorHandler = (event) => {
    errorHandler(event, element, settings, instance);
    removeEventListeners(elementToListenTo);
  };
  addEventListeners(elementToListenTo, _loadHandler, _errorHandler);
};
