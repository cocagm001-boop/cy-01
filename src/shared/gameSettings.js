/**
 * Game Configuration Constants
 * Defines the base dimensions and scaling behavior for the game.
 * These values are used for the Phaser game configuration.
 *
 * @module shared/gameSettings
 */

/** Default game width (logical resolution) */
const DEFAULT_WIDTH = 450;

/** Default game height (logical resolution) */
const DEFAULT_HEIGHT = 1080;

/** Maximum allowed width (for scaling up) */
const MAX_WIDTH = 3000; // 3e3

/** Maximum allowed height (for scaling up) */
const MAX_HEIGHT = 1080;

/** Scaling mode used by the game (SMOOTH for crisp scaling) */
const SCALE_MODE = "SMOOTH";

// Register with the global `src` registry
src.register("shared.gameSettings", {
  DEFAULT_WIDTH,
  DEFAULT_HEIGHT,
  MAX_WIDTH,
  MAX_HEIGHT,
  SCALE_MODE,
});

// Expose constants globally
src.expose({
  DEFAULT_WIDTH,
  DEFAULT_HEIGHT,
  MAX_WIDTH,
  MAX_HEIGHT,
  SCALE_MODE,
});

// ES Module exports
export { DEFAULT_WIDTH, DEFAULT_HEIGHT, MAX_WIDTH, MAX_HEIGHT, SCALE_MODE };
