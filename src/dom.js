import { hasEmptyStatus, hasStatusError } from "./data.js";

export const toArray = (nodeSet) => Array.from(nodeSet);

export const queryElements = (settings) =>
  settings.container ? settings.container.querySelectorAll(settings.elements_selector) : [];

export const excludeManagedElements = (elements) => toArray(elements).filter(hasEmptyStatus);

export const filterErrorElements = (elements) => toArray(elements).filter(hasStatusError);

export const getElementsToLoad = (elements, settings) =>
  excludeManagedElements(elements || queryElements(settings));
