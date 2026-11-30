export const safeCallback = (callback, ...args) => {
  if (typeof callback === "function") {
    callback(...args);
  }
};
