const extensions = {
  toHaveAttributeValue: (element, attributeName, valueToVerify) => {
    const actualValue = element.getAttribute(attributeName);
    const pass = actualValue === valueToVerify;
    return pass
      ? {
          message: () => `${element.tagName} has attribute "${attributeName}" set to "${valueToVerify}"`,
          pass: true
        }
      : {
          message: () =>
            `expected ${element.tagName} to have attribute "${attributeName}" set to "${valueToVerify}", received "${actualValue}"`,
          pass: false
        };
  },
  toHaveAttribute: (element, attributeName, expectedValue) => {
    const hasAttr = element.hasAttribute(attributeName);
    if (expectedValue === undefined) {
      return hasAttr
        ? {
            message: () =>
              `${element.tagName} has attribute "${attributeName}" with value "${element.getAttribute(attributeName)}"`,
            pass: true
          }
        : {
            message: () => `expected ${element.tagName} to have attribute "${attributeName}"`,
            pass: false
          };
    }
    const actualValue = element.getAttribute(attributeName);
    const pass = hasAttr && actualValue === expectedValue;
    return pass
      ? {
          message: () => `${element.tagName} has attribute "${attributeName}" set to "${expectedValue}"`,
          pass: true
        }
      : {
          message: () =>
            `expected ${element.tagName} to have attribute "${attributeName}" set to "${expectedValue}", received "${actualValue}"`,
          pass: false
        };
  },
  toHaveClassName: (element, className) => {
    const pass = element.classList.contains(className);
    return pass
      ? {
          message: () => `${element.tagName} has class "${className}"`,
          pass: true
        }
      : {
          message: () => `expected ${element.tagName} to have class "${className}"`,
          pass: false
        };
  }
};

export default (expect) => {
  expect.extend(extensions);
};
