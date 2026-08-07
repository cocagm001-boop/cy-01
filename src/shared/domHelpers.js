/**
 * DOM and Utility Helpers Module
 * Provides logging, text width adjustment, URL parameter parsing, and DOM element visibility control.
 *
 * @module shared/domHelpers
 */

/**
 * A no-op logging function (stub). Can be replaced with a proper logger if needed.
 * @param {*} message - The message to log.
 */
const LOG = (message) => {
  if (!gameConfig.debugVersion) return;
  console.log(message);
  // Intentionally empty – placeholder for development logging.
  // Replace with `console.log(message)` during development if needed.
};

/**
 * Adjusts the font size of a Phaser Text object so that its width fits within a given maximum width.
 * If the text width exceeds the max width, the font size is reduced proportionally.
 *
 * @param {Phaser.GameObjects.Text} textObject - The text object to adjust.
 * @param {number} maxWidth - The maximum allowed width.
 * @param {number} [maxFontSize] - The maximum font size to use (defaults to the current fontSize).
 */
const updateTextToWidth = (textObject, maxWidth, maxFontSize) => {
  // If maxFontSize is not provided, use the current font size
  const currentFontSize = maxFontSize || textObject.fontSize;

  // Set the font size to the maximum and check width
  textObject.setFontSize(currentFontSize);

  // If the text is too wide, reduce the font size proportionally
  if (textObject.width > maxWidth) {
    const reducedFontSize = currentFontSize * (maxWidth / textObject.width);
    textObject.setFontSize(Math.floor(reducedFontSize));
  }
};

/**
 * Extracts a URL parameter value from the current URL or a custom URL.
 *
 * @param {string} parameterName - The name of the parameter to look for.
 * @param {string} [url=window.location.href] - The URL to parse (defaults to current location).
 * @returns {string|null} The decoded parameter value, or `null` if not found.
 */
const getUrlParameterByName = (parameterName, url = window.location.href) => {
  // Escape special characters in the parameter name for safe regex use
  const escapedName = parameterName.replace(/[\[\]]/g, "\\$&");

  // Build regex to find the parameter
  const regex = new RegExp("[?&]" + escapedName + "(=([^&#]*)|&|#|$)");
  const results = regex.exec(url);

  if (!results) {
    return null;
  }

  // If the parameter has no value (e.g., ?param), return empty string
  if (!results[2]) {
    return "";
  }

  // Decode the value (handle URL encoding)
  return decodeURIComponent(results[2].replace(/\+/g, " "));
};

/**
 * Shows a DOM element by its ID.
 * By default, this only works on desktop devices (unless forced).
 *
 * @param {string} elementId - The ID of the DOM element.
 * @param {boolean} [forceShow=false] - If `true`, shows the element regardless of device.
 */
const showDiv = (elementId, forceShow = false) => {
  // Only execute on desktop or if forced
  if (!game.device.desktop && !forceShow) {
    return;
  }

  const element = document.getElementById(elementId);
  if (element) {
    element.style.display = "block";
  }
};

/**
 * Hides a DOM element by its ID.
 * By default, this only works on desktop devices (unless forced).
 *
 * @param {string} elementId - The ID of the DOM element.
 * @param {boolean} [forceHide=false] - If `true`, hides the element regardless of device.
 */
const hideDiv = (elementId, forceHide = false) => {
  // Only execute on desktop or if forced
  if (!game.device.desktop && !forceHide) {
    return;
  }

  const element = document.getElementById(elementId);
  if (element) {
    element.style.display = "none";
  }
};

/**
 * Reloads the current page, forcing a full reload (bypassing cache).
 */
const reloadPage = () => {
  window.location.reload(true);
};

// Register the module with the global `src` registry
src.register("shared.domHelpers", {
  LOG,
  updateTextToWidth,
  getUrlParameterByName,
  showDiv,
  hideDiv,
  reloadPage,
});

// Expose individual functions for global access
src.expose({
  LOG,
  updateTextToWidth,
  getUrlParameterByName,
  showDiv,
  hideDiv,
  reloadPage,
});

// ES module exports
export {
  LOG,
  updateTextToWidth,
  getUrlParameterByName,
  showDiv,
  hideDiv,
  reloadPage,
};
