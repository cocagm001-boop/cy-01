/**
 * An interactive button container that combines a background image with optional text and icon layers.
 * Supports hover/click scaling animations, locking (with optional grayscale tint), and custom hit areas.
 *
 * @extends Phaser.GameObjects.Container
 */
class GameButton extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene - The scene this button belongs to.
   * @param {number} [x=0] - The x position of the button.
   * @param {number} [y=0] - The y position of the button.
   * @param {string} texture - The key of the background image texture.
   * @param {Function} callback - The function to call when the button is clicked.
   * @param {*} context - The `this` context for the callback.
   * @param {string} [soundKey='navigation_up'] - The sound key to play on click.
   * @param {number} [hoverScale=1.05] - The scale multiplier when the mouse hovers over the button.
   * @param {object} [options] - Optional atlas/pressed-state configuration.
   */
  constructor(
    scene,
    x = 0,
    y = 0,
    texture,
    callback,
    context,
    soundKey = "navigation_up",
    hoverScale = 1.05,
    options = {},
  ) {
    super(scene, x, y);

    this.scene = scene;
    scene.add.existing(this);

    // Public properties
    this.hoverMultiplier = hoverScale;
    this.playSound = soundKey;
    this.locked = false;
    this.texts = [];
    this.icons = [];
    this.textureKey = options.textureKey || "spritesheet";
    this.defaultFrame = texture;
    this.pressedFrame = options.pressedFrame || null;
    this.scaleTweenDuration = options.scaleTweenDuration || 100;
    this.pointerDownTweenDuration = options.pointerDownTweenDuration || 80;
    this.pointerUpTweenDuration = options.pointerUpTweenDuration || 150;

    // Build the button visuals and interactivity
    this.drawButton(x, y, texture, this.textureKey);
    this.setInteractivity(callback, context);
  }

  /**
   * Creates the background image and positions the container.
   * @param {number} x - The x position.
   * @param {number} y - The y position.
   * @param {string} texture - The background image key.
   * @param {string} textureKey - The atlas texture key.
   */
  drawButton(x, y, texture, textureKey) {
    this.x = x;
    this.y = y;
    this.background = new GameImage(this.scene, 0, 0, texture, 1, textureKey);
    this.add(this.background);
  }

  /**
   * Sets up pointer events (click, hover, etc.) with scaling tweens.
   * @param {Function} callback - The function to invoke on a valid click.
   * @param {*} context - The `this` context for the callback.
   */
  setInteractivity(callback, context) {
    // Store the base scale (the container's current scale) as a reference
    this.baseScale = this.scale;
    this.pointerDown = false;

    // Helper to create a scale tween
    const animateScale = (
      targetScale,
      ease = "Quad.easeOut",
      duration = this.scaleTweenDuration,
    ) => {
      if (this.scaleTween) {
        this.scaleTween.stop();
      }
      this.scaleTween = this.scene.tweens.add({
        targets: this,
        scale: targetScale,
        duration: duration,
        ease: ease,
      });
    };

    // Pointer down: play sound (if not locked) and shrink slightly
    this.background.on("pointerdown", () => {
      this.pointerDown = true;

      if (this.locked) {
        // Play an error sound (assumes global playSound function exists)
        playSound(this.scene, "incorrect_button");
      } else {
        if (this.pressedFrame) {
          this.background.setTexture(this.textureKey, this.pressedFrame);
        }
        if (this.playSound) {
          playSound(this.scene, this.playSound);
        }
        animateScale(
          0.9 * this.baseScale,
          "Quad.easeOut",
          this.pointerDownTweenDuration,
        );
      }
    });

    // Pointer up: if the button is not locked and the down event happened on this button,
    // execute the callback and spring back to base scale.
    this.background.on("pointerup", () => {
      if (!this.locked && this.pointerDown) {
        this.resetFrame();
        animateScale(
          this.baseScale,
          "Back.easeOut",
          this.pointerUpTweenDuration,
        );
        callback.call(context);
      }
      this.pointerDown = false;
    });

    // Pointer over: scale up (if not locked)
    this.background.on("pointerover", () => {
      if (!this.locked) {
        animateScale(this.baseScale * this.hoverMultiplier);
      }
    });

    // Pointer out: reset scale (if not locked) and clear the down flag
    this.background.on("pointerout", () => {
      this.pointerDown = false;
      this.resetFrame();
      if (!this.locked) {
        animateScale(this.baseScale);
      }
    });

    // Make the background interactive
    this.background.setInteractive();
  }

  /**
   * Adds a text label to the button.
   * @param {string} text - The text string.
   * @param {number} fontSize - The font size.
   * @param {string} color - The text color.
   * @param {number} [offsetX=0] - Horizontal offset from the button center.
   * @param {number} [offsetY=0] - Vertical offset from the button center.
   * @param {boolean} [translatable=true] - Whether the text should be tracked for translations.
   * @param {number} [widthRatio=0.65] - The width of the text relative to the background width.
   * @returns {GameText} The created text object.
   */
  addText(
    text,
    fontSize,
    color,
    offsetX = 0,
    offsetY = 0,
    translatable = true,
    widthRatio = 0.65,
  ) {
    // Auto-detect if text contains digits – if so, treat as non‑translatable
    if (/\d/.test(text)) {
      translatable = false;
    }

    const textObj = new GameText(
      this.scene,
      offsetX,
      offsetY - 2, // slight vertical adjustment (original offset)
      text,
      this.background.width * widthRatio,
      fontSize,
      color,
      translatable,
    );

    this.add(textObj);
    this.texts.push(textObj);
    return textObj;
  }

  /**
   * Adds an icon (image) to the button.
   * @param {string} texture - The image key.
   * @param {number} [scale=1] - The scale of the icon.
   * @param {number} [offsetX=0] - Horizontal offset from the button center.
   * @param {number} [offsetY=0] - Vertical offset from the button center.
   * @param {string} [textureKey='spritesheet'] - The atlas texture key.
   * @returns {GameImage} The created image object.
   */
  addIcon(
    texture,
    scale = 1,
    offsetX = 0,
    offsetY = 0,
    textureKey = "spritesheet",
  ) {
    const icon = new GameImage(
      this.scene,
      offsetX,
      offsetY,
      texture,
      scale,
      textureKey,
    );
    this.add(icon);
    this.icons.push(icon);
    return icon;
  }

  /**
   * Locks the button, preventing interaction and optionally applying a grey tint.
   * @param {boolean} [applyTint=false] - Whether to tint the button grey.
   */
  lock(applyTint = false) {
    this.locked = true;

    if (applyTint) {
      const tintColor = 0x888888;
      this.background.setTint(tintColor);
      for (const text of this.texts) {
        text.setTint(tintColor);
      }
      for (const icon of this.icons) {
        icon.setTint(tintColor);
      }
    }
  }

  /**
   * Unlocks the button and optionally clears any grey tint.
   * @param {boolean} [clearTint=false] - Whether to clear the tint.
   */
  unlock(clearTint = false) {
    this.locked = false;

    if (clearTint) {
      this.background.clearTint();
      for (const text of this.texts) {
        text.clearTint();
      }
      for (const icon of this.icons) {
        icon.clearTint();
      }
    }
  }

  /**
   * Sets a new base scale for the button (used for animations).
   * @param {number} scale - The new base scale.
   * @returns {this} The button instance for chaining.
   */
  setBaseScale(scale) {
    this.baseScale = scale;
    this.setScale(scale);
    return this;
  }

  /**
   * Changes the hit area of the button to a circle.
   * @param {number} radius - The radius of the circular hit area.
   * @param {number} [offsetX=0] - Horizontal offset of the circle center.
   * @param {number} [offsetY=0] - Vertical offset of the circle center.
   */
  setHitArea(radius, offsetX = 0, offsetY = 0) {
    // Ensure the background is interactive
    if (!this.background.input) {
      this.background.setInteractive();
    }

    // Define a circular hit area
    this.background.input.hitArea = new Phaser.Geom.Circle(
      this.background.displayWidth / 2 + offsetX,
      this.background.displayHeight / 2 + offsetY,
      radius,
    );
    this.background.input.hitAreaCallback = Phaser.Geom.Circle.Contains;
  }

  resetFrame() {
    if (this.pressedFrame) {
      this.background.setTexture(this.textureKey, this.defaultFrame);
    }
  }
}

// Registration and export (assumes `src` is a global registry)
src.register("ui.GameButton", GameButton);
src.expose({ GameButton });

export { GameButton };
