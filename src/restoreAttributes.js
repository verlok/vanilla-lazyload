import { forEachPictureSource, forEachVideoSource } from "./forEachSource.js";
import {
  attrsData,
  attrsSrc,
  attrsSrcPoster,
  attrsSrcSrcsetSizes,
  deleteOriginalAttrs,
  restoreOriginalAttrs,
  restoreOriginalBgImage
} from "./originalAttributes.js";

export const restoreImg = (imgEl) => {
  forEachPictureSource(imgEl, (sourceEl) => {
    restoreOriginalAttrs(sourceEl, attrsSrcSrcsetSizes);
  });
  restoreOriginalAttrs(imgEl, attrsSrcSrcsetSizes);
};

export const restoreVideo = (videoEl) => {
  forEachVideoSource(videoEl, (sourceEl) => {
    restoreOriginalAttrs(sourceEl, attrsSrc);
  });
  restoreOriginalAttrs(videoEl, attrsSrcPoster);
  videoEl.load();
};

export const restoreIframe = (iframeEl) => {
  restoreOriginalAttrs(iframeEl, attrsSrc);
};

export const restoreObject = (objectEl) => {
  restoreOriginalAttrs(objectEl, attrsData);
};

const restoreFunctions = {
  IMG: restoreImg,
  IFRAME: restoreIframe,
  VIDEO: restoreVideo,
  OBJECT: restoreObject
};

export const restoreAttributes = (element) => {
  const restoreFunction = restoreFunctions[element.tagName];
  if (!restoreFunction) {
    restoreOriginalBgImage(element);
    return;
  }
  restoreFunction(element);
};

export const deleteOriginalAttrsForElement = (element) => {
  if (element.tagName === "IMG") {
    forEachPictureSource(element, (sourceEl) => {
      deleteOriginalAttrs(sourceEl);
    });
  } else if (element.tagName === "VIDEO") {
    forEachVideoSource(element, (sourceEl) => {
      deleteOriginalAttrs(sourceEl);
    });
  }
  deleteOriginalAttrs(element);
};
