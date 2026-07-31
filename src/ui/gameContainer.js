/**
 * A container that can be shown/hidden with animated scale and alpha transitions.
 * Uses a "pop" effect with Back easing – appears scaled up from 0.5 to 1.0,
 * and hides by scaling down to 0.5 and fading out.
 *
 * @extends Phaser.GameObjects.Container
 */
class GameContainer extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene - The scene this container belongs to.
   * @param {number} [x=0] - The initial x position.
   * @param {number} [y=0] - The initial y position.
   */
  constructor(scene, x = 0, y = 0) {
    super(scene, x, y);

    this.defaultX = x;
    this.defaultY = y;
    this.scene = scene;
    this.baseScale = 1;

    // Add the container to the scene
    scene.add.existing(this);
  }

  /**
   * Shows the container with a "pop-in" animation (scale from 0.5 to 1.0, alpha 0→1).
   * @param {Function} [onComplete] - Callback when the show animation finishes.
   * @param {*} [context] - The `this` context for the callback.
   */
  showContainer(onComplete, context) {
    // If a show tween is already running and not finished, skip.
    if (this.showingTween && this.showingTween.progress < 1) {
      return;
    }

    // Stop any ongoing hide tween
    if (this.hidingTween) {
      this.hidingTween.stop();
      this.hidingTween = null;
    }

    // Set initial state (visible, faded out, scaled down)
    this.setAlpha(0);
    this.setScale(0.5 * this.baseScale);
    this.setVisible(true);

    // Create the show tween
    this.showingTween = this.scene.add.tween({
      targets: this,
      alpha: 1,
      scale: this.baseScale,
      duration: 250,
      ease: "Back.Out",
      onComplete: () => {
        if (onComplete) {
          onComplete.call(context);
        }
      },
    });
  }

  /**
   * Hides the container with a "pop-out" animation (scale to 0.5, alpha 1→0).
   * @param {Function} [onComplete] - Callback when the hide animation finishes.
   * @param {*} [context] - The `this` context for the callback.
   */
  hideContainer(onComplete, context) {
    // If a hide tween is already running and not finished, skip.
    if (this.hidingTween && this.hidingTween.progress < 1) {
      return;
    }

    // Stop any ongoing show tween
    if (this.showingTween) {
      this.showingTween.stop();
      this.showingTween = null;
    }

    // Ensure initial state for hide (visible, fully opaque, at base scale)
    this.setAlpha(1);
    this.setScale(this.baseScale);

    // Create the hide tween
    this.hidingTween = this.scene.add.tween({
      targets: this,
      alpha: 0,
      scale: 0.5 * this.baseScale,
      duration: 250,
      ease: "Back.In",
      onComplete: () => {
        this.setVisible(false);
        if (onComplete) {
          onComplete.call(context);
        }
      },
    });
  }

  /**
   * Sets a new base scale for the container (used as the target scale when shown).
   * @param {number} scale - The new base scale.
   * @returns {this} The container instance for chaining.
   */
  setBaseScale(scale) {
    this.baseScale = scale;
    this.setScale(scale);
    return this;
  }
}

// Registration (assumes `src` is a global registry)
src.register("ui.GameContainer", GameContainer);
src.expose({ GameContainer });

export { GameContainer };
