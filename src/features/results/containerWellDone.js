import RexNinePatch from "phaser3-rex-plugins/plugins/ninepatch.js";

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

/**
 * Keep the same final dimensions as the old sprites.
 *
 * loader1: 328px wide
 * loader2: 296px wide
 */
const BAR_SIZE = {
  WIDTH: 328,
  HEIGHT: 74,
};

/**
 * Texture and frame configuration.
 *
 * This currently reflects the texture usage from the original code:
 * - loader1 comes from game-hud-sprite
 * - loader2 comes from game-hud-sprite
 *
 * Change FG.key to "game-hud-sprite" if loader2 was also moved there.
 */
const BAR_ASSETS = {
  BG: {
    key: "game-hud-sprite",
    frame: "loader1",
  },
  FG: {
    key: "game-hud-sprite",
    frame: "loader2",
  },
  ICON_TEXTURE: "game-hud-sprite",
  ICON_BASE: "booster_",
};

/**
 * Nine-patch fixed-border sizes.
 *
 * Adjust these values to match the exact non-stretchable edges
 * of the new loader1 and loader2 sprites.
 */
const BAR_PATCH = {
  BG: {
    left: 20,
    right: 20,
    top: 20,
    bottom: 20,
  },
  FG: {
    left: 20,
    right: 20,
    top: 20,
    bottom: 20,
  },
};

class ContainerWellDone extends GameContainer {
  constructor(scene, x = 0, y = 0) {
    super(scene, x, y);

    scene.add.existing(this);

    this.scene = scene;

    this.currentReward = 0;
    this.currentBarWidth = 0;
    this.nextBarWidth = 0;

    this.barBgHeight = 0;
    this.barFgHeight = 0;
    this.barTween = null;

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
      this.barIconContainer,
      this.barIcon,
      this.counterText,
    ]);
  }

  // ---------------------------------------------------------------------------
  // Creation helpers
  // ---------------------------------------------------------------------------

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
    this.barBg = new RexNinePatch(this.scene, {
      x: 0,
      y: POSITIONS.BAR_Y,
      width: BAR_SIZE.WIDTH,
      height: BAR_SIZE.HEIGHT,

      key: BAR_ASSETS.BG.key,
      baseFrame: BAR_ASSETS.BG.frame,

      columns: [BAR_PATCH.BG.left, undefined, BAR_PATCH.BG.right],

      rows: [BAR_PATCH.BG.top, undefined, BAR_PATCH.BG.bottom],

      preserveRatio: false,
      stretchMode: "scale",
    });

    this.scene.add.existing(this.barBg);
  }

  createBarForeground() {
    this.barFgHeight = BAR_SIZE.HEIGHT;

    this.barFg = new RexNinePatch(this.scene, {
      x: -BAR_SIZE.WIDTH / 2,
      y: POSITIONS.BAR_Y,
      width: BAR_SIZE.WIDTH,
      height: BAR_SIZE.HEIGHT,

      key: BAR_ASSETS.FG.key,
      baseFrame: BAR_ASSETS.FG.frame,

      columns: [BAR_PATCH.FG.left, undefined, BAR_PATCH.FG.right],

      rows: [BAR_PATCH.FG.top, undefined, BAR_PATCH.FG.bottom],

      preserveRatio: false,
      stretchMode: "scale",
    });

    this.barFg.setOrigin(0, 0.5);

    this.scene.add.existing(this.barFg);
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
    // const iconX = BAR_SIZE.WIDTH / 2;

    this.barIconContainer = new GameImage(
      this.scene,
      0,
      POSITIONS.BAR_Y + 100,
      "blue-card-gold-border",
      0.8,
      "game-hud-sprite",
    );

    this.barIcon = new GameImage(
      this.scene,
      0,
      POSITIONS.BAR_Y + 100,
      `${BAR_ASSETS.ICON_BASE}1`,
      1,
      "game-hud-sprite",
    );
  }

  /**
   * Get and validate a texture frame.
   *
   * @param {{key: string, frame: string}} asset
   * @returns {Phaser.Textures.Frame}
   */
  getTextureFrame(asset) {
    const frame = this.scene.textures.getFrame(asset.key, asset.frame);

    if (!frame) {
      throw new Error(
        `Texture frame "${asset.frame}" was not found in "${asset.key}".`,
      );
    }

    return frame;
  }

  // ---------------------------------------------------------------------------
  // Bar resizing
  // ---------------------------------------------------------------------------

  /**
   * Resize the foreground nine-patch without scaling its borders.
   *
   * @param {number} width
   */
  setBarForegroundWidth(width) {
    const clampedWidth = Phaser.Math.Clamp(width, 0, BAR_SIZE.WIDTH);

    // RexNinePatch should not be resized to exactly zero.
    if (clampedWidth <= 0.5) {
      this.barFg.setVisible(false);
      return;
    }

    this.barFg.setVisible(true);

    this.barFg.resize(Math.max(1, clampedWidth), this.barFgHeight);
  }

  // ---------------------------------------------------------------------------
  // Update methods
  // ---------------------------------------------------------------------------

  updateBar() {
    const displayLevel = Math.max(CurrentLevel, 2);

    // Calculate current reward index: 0, 1 or 2.
    const levelOffset = displayLevel - 2;

    this.currentReward = (Math.floor(levelOffset / REWARD_LEVELS) + 1) % 3;

    // Update icon texture: booster_1, booster_2 or booster_3.
    const iconIndex = this.currentReward + 1;

    this.barIcon.setTexture(
      BAR_ASSETS.ICON_TEXTURE,
      `${BAR_ASSETS.ICON_BASE}${iconIndex}`,
    );

    // Calculate current and next progress percentages.
    const progress = levelOffset % REWARD_LEVELS;

    this.currentBarWidth = progress / REWARD_LEVELS;

    this.nextBarWidth = ((displayLevel - 1) % REWARD_LEVELS) / REWARD_LEVELS;

    if (this.nextBarWidth === 0) {
      this.nextBarWidth = 1;
    }

    // Update counter text, for example: 3/5.
    const currentSteps = Math.round(this.currentBarWidth * REWARD_LEVELS);

    this.counterText.setNewText(`${currentSteps}/${REWARD_LEVELS}`);

    // Apply initial foreground size.
    this.setBarForegroundWidth(this.currentBarWidth * BAR_SIZE.WIDTH);
  }

  /**
   * Animate the bar to the next level.
   *
   * @param {Function} callback Function called after the animation.
   * @param {*} context Context used when calling the callback.
   */
  barAnimation(callback, context) {
    const initialWidth = this.currentBarWidth * BAR_SIZE.WIDTH;

    const targetWidth = this.nextBarWidth * BAR_SIZE.WIDTH;

    // Stop a previous animation before starting another one.
    if (this.barTween) {
      this.barTween.stop();
      this.barTween = null;
    }

    const tweenState = {
      width: initialWidth,
    };

    // Update the counter shortly after the bar starts moving.
    this.scene.time.delayedCall(250, () => {
      const nextSteps = Math.round(this.nextBarWidth * REWARD_LEVELS);

      this.counterText.setNewText(`${nextSteps}/${REWARD_LEVELS}`);
    });

    this.barTween = this.scene.tweens.add({
      targets: tweenState,
      width: targetWidth,
      duration: 500,
      ease: "Power2",

      onStart: () => {
        // Necessary when the current foreground width is zero.
        if (targetWidth > 0) {
          this.barFg.setVisible(true);
        }
      },

      onUpdate: () => {
        this.setBarForegroundWidth(tweenState.width);
      },

      onComplete: () => {
        this.barTween = null;
        this.currentBarWidth = this.nextBarWidth;

        // Ensure the exact final width is applied.
        this.setBarForegroundWidth(targetWidth);

        if (this.nextBarWidth === 1) {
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

          return;
        }

        this.scene.time.delayedCall(500, () => {
          callback.call(context);
        });
      },
    });
  }
}

// Registration and export
src.register("features.results.REWARD_LEVELS", REWARD_LEVELS);

src.register("features.results.ContainerWellDone", ContainerWellDone);

src.expose({
  REWARD_LEVELS,
  ContainerWellDone,
});

export { REWARD_LEVELS, ContainerWellDone };
