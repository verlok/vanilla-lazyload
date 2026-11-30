import { getExtendedSettings } from "./defaults.js";
import { autoInitialize } from "./autoInitialize.js";
import { load } from "./load.js";
import { setObserver, updateObserver } from "./intersectionObserver.js";
import { isBot, runningOnBrowser } from "./environment.js";
import { loadAllNative, shouldUseNative } from "./native.js";
import { resetOnlineCheck, setOnlineCheck } from "./online.js";
import { getElementsToLoad, queryElements } from "./dom.js";
import { resetStatus } from "./data.js";
import { setToLoadCount } from "./counters.js";
import { unobserve } from "./unobserve.js";
import { restore } from "./restore.js";
import { cleanupElementListeners } from "./event.js";
import { deleteOriginalAttrsForElement } from "./restoreAttributes.js";

class LazyLoad {
  constructor(customSettings, elements) {
    const settings = getExtendedSettings(customSettings);
    this._settings = settings;
    this.loadingCount = 0;
    setObserver(settings, this);
    setOnlineCheck(settings, this);
    this.update(elements);
  }

  update(givenNodeset) {
    const settings = this._settings;
    if (!settings) {return;}
    const elementsToLoad = getElementsToLoad(givenNodeset, settings);
    setToLoadCount(this, elementsToLoad.length);

    if (isBot) {
      this.loadAll(elementsToLoad);
      return;
    }
    if (shouldUseNative(settings)) {
      loadAllNative(elementsToLoad, settings, this);
      return;
    }

    updateObserver(this._observer, elementsToLoad);
  }

  destroy() {
    if (!this._settings) {return;}
    // Observer
    if (this._observer) {
      this._observer.disconnect();
    }
    // Clean handlers
    resetOnlineCheck(this);
    // Clean custom attributes and active listeners on elements
    queryElements(this._settings).forEach((element) => {
      cleanupElementListeners(element);
      deleteOriginalAttrsForElement(element);
    });
    // Delete all internal props
    delete this._observer;
    delete this._settings;
    delete this._onlineHandler;
    delete this.loadingCount;
    delete this.toLoadCount;
  }

  loadAll(elements) {
    const settings = this._settings;
    if (!settings) {return;}
    const elementsToLoad = getElementsToLoad(elements, settings);
    elementsToLoad.forEach((element) => {
      unobserve(element, this);
      load(element, settings, this);
    });
  }

  restoreAll() {
    const settings = this._settings;
    if (!settings) {return;}
    queryElements(settings).forEach((element) => {
      restore(element, settings);
    });
  }

  static load(element, customSettings) {
    const settings = getExtendedSettings(customSettings);
    load(element, settings);
  }

  static resetStatus(element) {
    resetStatus(element);
  }
}

// Automatic instances creation if required (useful for async script loading)
if (runningOnBrowser) {
  autoInitialize(LazyLoad, window.lazyLoadOptions);
}

export default LazyLoad;
