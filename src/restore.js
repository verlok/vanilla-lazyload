import { removeClass } from "./class.js";
import { hasEmptyStatus, hasStatusNative, resetStatus } from "./data.js";
import { cleanupElementListeners } from "./event.js";
import {
  deleteOriginalAttrsForElement,
  restoreAttributes,
  restoreIframe,
  restoreImg,
  restoreObject,
  restoreVideo
} from "./restoreAttributes.js";

export { restoreImg, restoreVideo, restoreIframe, restoreObject };

const resetClasses = (element, settings) => {
  if (hasEmptyStatus(element) || hasStatusNative(element)) {
    return;
  }
  removeClass(element, settings.class_entered);
  removeClass(element, settings.class_exited);
  removeClass(element, settings.class_applied);
  removeClass(element, settings.class_loading);
  removeClass(element, settings.class_loaded);
  removeClass(element, settings.class_error);
};

export const restore = (element, settings) => {
  cleanupElementListeners(element);
  restoreAttributes(element);
  resetClasses(element, settings);
  resetStatus(element);
  deleteOriginalAttrsForElement(element);
};
