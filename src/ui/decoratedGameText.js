/**
 * A container that holds multiple layered text objects (GameText) to create a decorated,
 * stroke-heavy text effect. It supports translatable text and automatic font-size syncing.
 *
 * @extends Phaser.GameObjects.Container
 */
class DecoratedGameText extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene - The scene this container belongs to.
   * @param {number} x - The x position of the container.
   * @param {number} y - The y position of the container.
   * @param {string} text - The initial text to display.
   * @param {Object} styles - Style configuration for each text layer.
   * @param {string} styles.strokeUp - Fill/stroke color for the upper shadow text.
   * @param {string} styles.strokeDown - Fill/stroke color for the lower shadow text.
   * @param {string} styles.strokeBg - Fill/stroke color for the background outline text.
   * @param {string} styles.text - Fill color for the main text.
   * @param {string} styles.strokeText - Stroke color for the main text.
   * @param {boolean} [translatable=true] - Whether this text should be tracked for language updates.
   */
  constructor(scene, x, y, text, styles, translatable = true) {
    super(scene, x, y);

    this.scene = scene;
    scene.add.existing(this);

    if (translatable) {
      this.translatableText = true;
      // Assumes scene.ACTIVE_GAME_TEXTS is an array defined elsewhere.
      scene.ACTIVE_GAME_TEXTS.push(this);
    }

    const {
      strokeUp: strokeUpColor,
      strokeDown: strokeDownColor,
      strokeBg: strokeBgColor,
      text: textColor,
      strokeText: strokeTextColor,
    } = styles;

    // Fixed text dimensions – can be made configurable if needed.
    const TEXT_WIDTH = 440;
    const TEXT_HEIGHT = 54;

    // Upper stroke shadow (shifted up)
    this.textStrokeUp = new GameText(
      scene,
      0,
      -2,
      text,
      TEXT_WIDTH,
      TEXT_HEIGHT,
      strokeUpColor,
      translatable,
    ).setStroke(strokeUpColor, 15);

    // Lower stroke shadow (shifted down)
    this.textStrokeDown = new GameText(
      scene,
      0,
      3,
      text,
      TEXT_WIDTH,
      TEXT_HEIGHT,
      strokeDownColor,
      translatable,
    ).setStroke(strokeDownColor, 15);

    // Background outline stroke (centered)
    this.textStrokeBg = new GameText(
      scene,
      0,
      0,
      text,
      TEXT_WIDTH,
      TEXT_HEIGHT,
      strokeBgColor,
      translatable,
    ).setStroke(strokeBgColor, 15);

    // Main foreground text (with a thinner stroke)
    this.text = new GameText(
      scene,
      0,
      0,
      text,
      TEXT_WIDTH,
      TEXT_HEIGHT,
      textColor,
      translatable,
    ).setStroke(strokeTextColor, 5);

    // Add all layers to the container (order determines z‑index)
    this.add([
      this.textStrokeUp,
      this.textStrokeDown,
      this.textStrokeBg,
      this.text,
    ]);
  }

  /**
   * Updates the displayed text on all layers.
   * @param {string} newText - The new text to set.
   */
  setText(newText) {
    this.textStrokeUp.setNewText(newText);
    this.textStrokeDown.setNewText(newText);
    this.textStrokeBg.setNewText(newText);
    this.text.setNewText(newText);
    this.updateLanguage();
  }

  /**
   * Synchronises the font size of all layers to match the background text layer.
   * Uses a brief delay to allow rendering to settle – a known workaround in the original code.
   */
  updateLanguage() {
    setTimeout(() => {
      const baseFontSize = this.textStrokeBg.style.fontSize;
      this.textStrokeUp.setFontSize(baseFontSize);
      this.textStrokeDown.setFontSize(baseFontSize);
      this.text.setFontSize(baseFontSize);
    }, 250);
  }
}

// Registration with the global `src` object (assumed to exist)
src.register("ui.DecoratedGameText", DecoratedGameText);
src.expose({ DecoratedGameText });

export { DecoratedGameText };
