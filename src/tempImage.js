const tempImages = new WeakMap();

export const addTempImage = (element) => {
  tempImages.set(element, document.createElement("IMG"));
};

export const deleteTempImage = (element) => {
  tempImages.delete(element);
};

export const getTempImage = (element) => tempImages.get(element);
