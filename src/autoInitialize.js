/* Creates instance and notifies it through the window element */
const createInstance = (classObj, options) => {
  const eventString = "LazyLoad::Initialized";
  const instance = new classObj(options);
  const event = new CustomEvent(eventString, { detail: { instance } });
  window.dispatchEvent(event);
};

/* Auto initialization of one or more instances of LazyLoad, depending on the
    options passed in (plain object or an array) */
export const autoInitialize = (classObj, options) => {
  if (!options) {
    return;
  }
  if (!Array.isArray(options)) {
    // Plain object
    createInstance(classObj, options);
  } else {
    // Array of objects
    for (const optionsItem of options) {
      createInstance(classObj, optionsItem);
    }
  }
};
