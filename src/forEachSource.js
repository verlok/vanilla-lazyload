const getSourceTags = (parentTag) => {
  const sourceTags = [];
  for (const childTag of parentTag.children) {
    if (childTag.tagName === "SOURCE") {
      sourceTags.push(childTag);
    }
  }
  return sourceTags;
};

export const forEachPictureSource = (element, fn) => {
  const parent = element.parentNode;
  if (!parent || parent.tagName !== "PICTURE") {
    return;
  }
  getSourceTags(parent).forEach(fn);
};

export const forEachVideoSource = (element, fn) => {
  getSourceTags(element).forEach(fn);
};
