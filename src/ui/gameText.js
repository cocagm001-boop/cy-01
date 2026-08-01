/**
 * A custom text object that automatically adjusts font size to fit within a specified width.
 * Supports translatable text (with a global `STR` function) and registers itself for language updates.
 *
 * @extends Phaser.GameObjects.Text
 */
class GameText extends Phaser.GameObjects.Text {
  /**
   * @param {Phaser.Scene} scene - The scene this text belongs to.
   * @param {number} [x=0] - The x position.
   * @param {number} [y=0] - The y position.
   * @param {string} [text='HELLO'] - The initial text string.
   * @param {number} [width=50] - The maximum width the text should occupy (used for auto-scaling).
   * @param {number} [maxFontSize=24] - The maximum font size allowed.
   * @param {string} [color='#ffffff'] - The text color.
   * @param {boolean} [translatable=true] - Whether the text should be registered for translation updates.
   */
  constructor(
    scene,
    x = 0,
    y = 0,
    text = "HELLO",
    width = 50,
    maxFontSize = 24,
    color = "#ffffff",
    translatable = true,
  ) {
    // Choose the raw text or the translated version based on translatable flag
    const displayText = translatable ? STR(text) : text;

    super(scene, x, y, displayText, {
      fontFamily: "baloo_cyrillic",
      fontSize: maxFontSize,
      align: "center",
      color: color,
    });

    this.scene = scene;
    scene.add.existing(this);

    // Store properties for later use
    this.defaultX = x;
    this.defaultY = y;
    this.textWidth = width;
    this.textMaxFontSize = maxFontSize;
    this.originalText = text;
    this.translatableText = translatable;

    // Register for translation updates if needed
    if (translatable) {
      // Assumes `scene.ACTIVE_GAME_TEXTS` is an array defined elsewhere
      scene.ACTIVE_GAME_TEXTS.push(this);
    }

    // Center alignment (origin)
    this.setOrigin(0.5, 0.5);

    // Apply auto-scaling to fit the text into the defined width
    // Note: `updateTextToWidth` is a global utility function that adjusts fontSize to fit.
    updateTextToWidth(this, this.textWidth, this.textMaxFontSize);
  }

  /**
   * Updates the displayed text and re-applies width-based auto-scaling.
   * @param {string} newText - The new text to display.
   */
  setNewText(newText) {
    this.setText(newText);
    updateTextToWidth(this, this.textWidth, this.textMaxFontSize);
  }

  /**
   * Called when the language changes – updates the text using the stored original string.
   * Uses the global `STR` function to translate.
   */
  updateLanguage() {
    this.setNewText(STR(this.originalText));
  }
}

// Registration with the global `src` object (assumed to exist)
src.register("ui.GameText", GameText);
src.expose({ GameText });

export { GameText };
