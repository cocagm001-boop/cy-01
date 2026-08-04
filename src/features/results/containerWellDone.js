// Constants
const REWARD_LEVELS = 5;

const POSITIONS = {
  TITLE_Y: -150,
  BAR_Y: -20,
  COUNTER_Y: -22,
};

const COLORS = {
  WELL_DONE: {
    strokeUp: "#ffd44d",
    strokeDown: "#d35f00",
    strokeBg: "#ffa300",
    strokeText: "#a05700",
    text: "#fdfdfd",
  },
};

const BAR_KEYS = {
  BG: "loader1",
  FG: "loader2",
  ICON_BASE: "booster_", // booster_1, booster_2, booster_3
};

class ContainerWellDone extends GameContainer {
  constructor(scene, x = 0, y = 0) {
    super(scene, x, y);
    scene.add.existing(this);
    this.scene = scene;
    this.currentReward = 0;
    this.currentBarWidth = 0;
    this.nextBarWidth = 0;
    this.initContainer();
  }

  initContainer() {
    this.createTitle();
    this.createBarBackground();
    this.createBarForeground();
    this.createCounterText();
    this.createBarIcon();
    this.add([
      this.textWellDone,
      this.barBg,
      this.barFg,
      this.barIcon,
      this.counterText,
    ]);
  }

  // ---- Creation helpers ----

  createTitle() {
    this.textWellDone = new DecoratedGameText(
      this.scene,
      0,
      POSITIONS.TITLE_Y,
      "WELL_DONE",
      COLORS.WELL_DONE,
    );
  }

  createBarBackground() {
    this.barBg = new GameImage(
      this.scene,
      0,
      POSITIONS.BAR_Y,
      BAR_KEYS.BG,
      "game-hud-sprite",
    );
  }

  createBarForeground() {
    this.barFg = new GameImage(
      this.scene,
      0,
      POSITIONS.BAR_Y,
      BAR_KEYS.FG,
    ).setOrigin(0, 0.5);
    this.barFg.x = -this.barFg.width / 2;
  }

  createCounterText() {
    this.counterText = new GameText(
      this.scene,
      0,
      POSITIONS.COUNTER_Y,
      "",
      200,
      40,
      "#fdfdfd",
      false,
    ).setShadow(0, 3, "#0033a7", 2);
  }

  createBarIcon() {
    const iconX = this.barFg.width / 2;
    this.barIcon = new GameImage(
      this.scene,
      iconX,
      POSITIONS.BAR_Y,
      BAR_KEYS.ICON_BASE + "1",
      1,
      "game-hud-sprite",
    );
  }

  // ---- Update methods ----

  updateBar() {
    // Calculate current reward index (0,1,2) based on level
    const levelOffset = CurrentLevel - 2;
    this.currentReward = (Math.floor(levelOffset / REWARD_LEVELS) + 1) % 3;

    // Update icon texture (booster_1,2,3)
    const iconIndex = this.currentReward + 1;
    this.barIcon.setTexture("spritesheet", `booster_${iconIndex}`);

    // Calculate fill percentages
    const progress = levelOffset % REWARD_LEVELS;
    this.currentBarWidth = progress / REWARD_LEVELS;
    this.nextBarWidth = ((CurrentLevel - 1) % REWARD_LEVELS) / REWARD_LEVELS;
    if (this.nextBarWidth === 0) this.nextBarWidth = 1;

    // Update counter text: e.g., "3/5"
    const currentSteps = Math.round(this.currentBarWidth * REWARD_LEVELS);
    this.counterText.setNewText(`${currentSteps}/${REWARD_LEVELS}`);

    // Set initial bar width
    this.barFg.displayWidth = this.currentBarWidth * this.barFg.width;
  }

  /**
   * Animate the bar to the next level and trigger callback when complete.
   * @param {Function} callback - Function to call after animation.
   * @param {*} context - 'this' context for the callback.
   */
  barAnimation(callback, context) {
    const targetWidth = this.nextBarWidth * this.barFg.width;

    // Update counter text after a short delay
    this.scene.time.delayedCall(250, () => {
      const nextSteps = Math.round(this.nextBarWidth * REWARD_LEVELS);
      this.counterText.setNewText(`${nextSteps}/${REWARD_LEVELS}`);
    });

    // Tween the bar foreground width
    this.scene.tweens.add({
      targets: this.barFg,
      displayWidth: targetWidth,
      duration: 500,
      ease: "Power2",
      onComplete: () => {
        if (this.nextBarWidth === 1) {
          // Level-up reward reached – animate icon bounce
          this.scene.rewardPowerUp = this.currentReward;
          this.scene.tweens.add({
            targets: this.barIcon,
            scale: 1.5,
            duration: 200,
            ease: "Power2",
            yoyo: true,
            onComplete: () => {
              this.scene.time.delayedCall(500, () => {
                callback.call(context);
              });
            },
          });
        } else {
          // Normal progress – just call callback after delay
          this.scene.time.delayedCall(500, () => {
            callback.call(context);
          });
        }
      },
    });
  }
}

// Registration and export (unchanged)
src.register("features.results.REWARD_LEVELS", REWARD_LEVELS);
src.register("features.results.ContainerWellDone", ContainerWellDone);
src.expose({ REWARD_LEVELS, ContainerWellDone });

export { REWARD_LEVELS, ContainerWellDone };
