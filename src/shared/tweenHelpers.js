/**
 * Tween Helpers Module
 * Provides reusable animation functions for common UI effects:
 * floating text, highlight pulse, move, fade, blink red, shake, and color transitions.
 * Tracks all running tweens in a global array for bulk stopping.
 *
 * @module shared/tweenHelpers
 */

// --- Private State ---
/** Array of currently active tweens (for cleanup) */
let playingTweens = [];

/**
 * Stops all currently playing tweens and clears the tracking array.
 */
const StopAllTweens = () => {
  for (let i = 0; i < playingTweens.length; i++) {
    const tween = playingTweens[i];
    if (tween.progress < 1) {
      tween.stop();
    }
  }
  playingTweens = [];
};

// --- Tween Functions ---

/**
 * Creates a floating text that appears at a random offset, moves upward/downward, and fades out.
 *
 * @param {Phaser.Scene} scene - The scene to add the text to.
 * @param {number} x - X position of the text.
 * @param {number} y - Y position of the text.
 * @param {string} text - The text content.
 * @param {number} maxWidth - Max width for text fitting.
 * @param {number} fontSize - Font size.
 * @param {string} color - Text color.
 * @param {boolean} [upward=true] - Direction: true = moves upward, false = moves downward.
 */
const FloatingTextTween = (
  scene,
  x,
  y,
  text,
  maxWidth,
  fontSize,
  color,
  upward = true,
) => {
  // Determine random vertical offset
  const randomOffset = 30 + 20 * Math.random();
  const startY = upward ? y + randomOffset : y - randomOffset;

  // Create the GameText (non-translatable)
  const textObj = new GameText(
    scene,
    x,
    startY,
    text,
    maxWidth,
    fontSize,
    color,
    false, // not translatable
  );

  // Tween: fade out, shrink, move to center y, and slight horizontal jitter
  const tween = scene.add.tween({
    targets: textObj,
    alpha: 0.25,
    scale: 0.6,
    x: x + 10 * Math.random() - 5, // random horizontal shift
    y: y, // end at the original y position
    duration: 750,
    onComplete: () => {
      textObj.destroy();
    },
  });

  playingTweens.push(tween);
  return tween;
};

/**
 * Creates a pulsing highlight scale effect on a target (or array of targets).
 *
 * @param {Phaser.Scene} scene - The scene (not directly used; inferred from targets).
 * @param {Phaser.GameObjects.GameObject|Phaser.GameObjects.GameObject[]} targets - Target(s) to highlight.
 * @param {number} duration - Total duration of the highlight (one full pulse).
 * @param {number} scaleMultiplier - Scale factor to apply (e.g., 2 means double size).
 * @param {number} delay - Delay before starting the animation.
 * @param {Function} [onComplete] - Callback when the animation finishes.
 * @param {*} [context] - Context for the callback.
 * @param {string} [ease='Linear'] - Easing function.
 * @returns {Phaser.Tweens.Timeline} The created timeline.
 */
const HighlightTween = (
  scene,
  targets,
  duration = 1000,
  scaleMultiplier = 2,
  delay = 0,
  onComplete = null,
  context = null,
  ease = "Linear",
) => {
  // Get the base scale (from first target if array)
  const firstTarget = Array.isArray(targets) ? targets[0] : targets;
  const baseScale = firstTarget.scaleX;

  // Create a timeline with two tweens: scale up then down
  const timeline = scene.tweens.createTimeline({
    onComplete: () => {
      if (onComplete) onComplete.call(context);
    },
  });

  timeline.add({
    delay: delay,
    targets: targets,
    scale: baseScale * scaleMultiplier,
    duration: duration / 2,
    ease: ease,
  });

  timeline.add({
    targets: targets,
    scale: baseScale,
    duration: duration / 2,
    ease: ease,
  });

  timeline.play();
  playingTweens.push(timeline);
  return timeline;
};

/**
 * Moves, rotates, and scales a target (or array) to a new position with optional callbacks.
 *
 * @param {Phaser.GameObjects.GameObject|Phaser.GameObjects.GameObject[]} targets - The object(s) to move.
 * @param {number} x - Target X position.
 * @param {number} y - Target Y position.
 * @param {number} duration - Duration of the tween.
 * @param {number} angle - Final angle (in degrees).
 * @param {number} alpha - Final alpha.
 * @param {number} scale - Final scale.
 * @param {Function} [onComplete] - Callback on completion.
 * @param {*} [context] - Context for the callback.
 * @param {number} delay - Delay before starting.
 * @param {string} ease - Easing function.
 * @returns {Phaser.Tweens.Timeline} The created timeline.
 */
const MoveToTween = (
  targets,
  x,
  y,
  duration = 1000,
  angle = 0,
  alpha = 1,
  scale = 1,
  onComplete = null,
  context = null,
  delay = 0,
  ease = "Linear",
) => {
  // Determine the scene from the first target
  const firstTarget = Array.isArray(targets) ? targets[0] : targets;
  const scene = firstTarget.scene;

  const timeline = scene.tweens.createTimeline({
    onComplete: () => {
      if (onComplete) onComplete.call(context);
    },
  });

  timeline.add({
    targets: targets,
    x: x,
    y: y,
    alpha: alpha,
    angle: angle,
    scale: scale,
    duration: duration,
    delay: delay,
    ease: ease,
  });

  timeline.play();
  playingTweens.push(timeline);
  return timeline;
};

/**
 * Tweens the alpha of a target (or array) and optionally destroys it on completion.
 *
 * @param {Phaser.Scene} scene - The scene to create the tween in.
 * @param {Phaser.GameObjects.GameObject|Phaser.GameObjects.GameObject[]} targets - Target(s) to fade.
 * @param {number} targetAlpha - Desired final alpha.
 * @param {number} duration - Duration of the tween.
 * @param {Function} [onComplete] - Callback on completion.
 * @param {*} [context] - Context for the callback.
 * @param {boolean} [autoPlay=true] - Whether to start immediately.
 * @param {boolean} [destroyOnComplete=false] - Whether to destroy the targets after the tween.
 * @returns {Phaser.Tweens.Timeline} The created timeline.
 */
const AlphaTween = (
  scene,
  targets,
  targetAlpha,
  duration = 1000,
  onComplete = null,
  context = null,
  autoPlay = true,
  destroyOnComplete = false,
) => {
  const timeline = scene.tweens.createTimeline({
    onComplete: () => {
      if (destroyOnComplete) {
        const arr = Array.isArray(targets) ? targets : [targets];
        arr.forEach((obj) => obj.destroy());
      }
      if (onComplete) onComplete.call(context);
    },
  });

  timeline.add({
    targets: targets,
    alpha: targetAlpha,
    duration: duration,
  });

  if (autoPlay) {
    timeline.play();
    playingTweens.push(timeline);
  }
  return timeline;
};

/**
 * Makes a target blink red for a short duration (200ms) by toggling tint.
 *
 * @param {Phaser.Scene} scene - The scene to create the tween in.
 * @param {Phaser.GameObjects.GameObject} target - The object to blink.
 * @param {number} [duration=200] - Total duration of the blink effect.
 */
const BlinkRedTween = (scene, target, duration = 200) => {
  scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: duration,
    onUpdate: (counter) => {
      const progress = counter.getValue();
      // Tint red (0xFF0000) for the first half, then white (0xFFFFFF) for the second
      target.setTint(progress < 0.5 ? 0xff0000 : 0xffffff);
    },
    onComplete: () => {
      target.clearTint();
    },
  });
};

/**
 * Shakes a target by rotating it back and forth.
 *
 * @param {Phaser.Scene} scene - The scene to create the tween in.
 * @param {Phaser.GameObjects.GameObject} target - The object to shake.
 * @param {number} angle - Maximum angle offset (in degrees).
 * @param {number} duration - Total duration of one shake cycle.
 * @param {number} delay - Delay before starting.
 * @param {number} loops - Number of shake cycles.
 * @returns {Phaser.Tweens.Timeline} The created timeline.
 */
const ButtonShakeTween = (scene, target, angle, duration, delay, loops) => {
  const timeline = scene.tweens.createTimeline({
    onComplete: () => {
      target.angle = 0;
    },
    loop: loops,
  });

  const halfDuration = (duration / 5) * 2; // 2/5 of total for each swing

  timeline.add({
    delay,
    targets: target,
    angle: -angle,
    duration: halfDuration,
  });
  timeline.add({ targets: target, angle: angle, duration: halfDuration });
  timeline.add({ targets: target, angle: 0, duration: duration / 5 });

  timeline.play();
  playingTweens.push(timeline);
  return timeline;
};

/**
 * Animates the color of a Text, Rectangle, or Camera background from current to target.
 *
 * @param {Phaser.GameObjects.Text|Phaser.GameObjects.Rectangle|Phaser.Cameras.Scene2D.Camera} target - The object to recolor.
 * @param {string} targetColor - Hex color string (e.g., '#FF0000').
 * @param {number} [duration=100] - Duration of the transition.
 * @returns {Phaser.Tweens.Tween} The created counter tween.
 */
const AnimateColor = (target, targetColor, duration = 100) => {
  let currentColorHex;

  // Extract current color based on target type
  if (target instanceof Phaser.GameObjects.Text) {
    currentColorHex = target.style.color;
  } else if (target instanceof Phaser.GameObjects.Rectangle) {
    const color = Phaser.Display.Color.IntegerToColor(target.fillColor);
    currentColorHex = `#${Phaser.Display.Color.ComponentToHex(target.fillColor).padStart(6, "0")}`;
  } else if (target === target.scene.cameras.main) {
    const bgColor = target.backgroundColor;
    currentColorHex = `#${Phaser.Display.Color.ComponentToHex(bgColor).padStart(6, "0")}`;
  } else {
    console.warn("Unsupported target for animateColor");
    return null;
  }

  // Parse colors into RGB components
  const fromColor = Phaser.Display.Color.HexStringToColor(currentColorHex);
  const toColor = Phaser.Display.Color.HexStringToColor(targetColor);

  // Create tween that interpolates RGB values
  return target.scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: duration,
    onUpdate: (counter) => {
      const progress = counter.getValue();
      const r = Phaser.Math.Linear(fromColor.red, toColor.red, progress);
      const g = Phaser.Math.Linear(fromColor.green, toColor.green, progress);
      const b = Phaser.Math.Linear(fromColor.blue, toColor.blue, progress);
      const hex = Phaser.Display.Color.GetColor(r, g, b);

      if (target instanceof Phaser.GameObjects.Text) {
        target.setColor(
          `#${Phaser.Display.Color.ComponentToHex(hex).padStart(6, "0")}`,
        );
      } else if (target instanceof Phaser.GameObjects.Rectangle) {
        target.fillColor = hex;
      } else if (target === target.scene.cameras.main) {
        target.setBackgroundColor(hex);
      }
    },
  });
};

// --- Polyfill: BigInt toJSON ---
// Allows BigInt values to be serialized in JSON.stringify.
Object.defineProperty(BigInt.prototype, "toJSON", {
  configurable: true,
  value() {
    return this.toString();
  },
});

// --- Registration ---
src.register("shared.tweenHelpers", {
  StopAllTweens,
  FloatingTextTween,
  HighlightTween,
  MoveToTween,
  AlphaTween,
  BlinkRedTween,
  ButtonShakeTween,
  AnimateColor,
});

src.expose({
  StopAllTweens,
  FloatingTextTween,
  HighlightTween,
  MoveToTween,
  AlphaTween,
  BlinkRedTween,
  ButtonShakeTween,
  AnimateColor,
});

// --- ES Module Exports ---
export {
  StopAllTweens,
  FloatingTextTween,
  HighlightTween,
  MoveToTween,
  AlphaTween,
  BlinkRedTween,
  ButtonShakeTween,
  AnimateColor,
};
