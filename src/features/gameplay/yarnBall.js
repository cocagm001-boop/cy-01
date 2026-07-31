// --- Constants ---
const MOVE_SPEED_DEFAULT = 0.2;
const MOVE_SPEED_END = 0.45;
const LAUNCH_FLY_MS = 88;

const BACKGROUND_LIGHT = "#fdfdfd";
const PRIMARY_LIGHT = "#d4d8f9";
const TEXT_LIGHT = "#50537f";
const BACKGROUND_DARK = "#0e0f1c";
const PRIMARY_DARK = "#23253f";
const TEXT_DARK = "#bec2f7";
const ARROW_LIGHT = "#0C1D38";
const ARROW_DARK = "#a8b8fd";
const ARROW_RED = "#e85959";
const ARROW_HINT = "#62FA7F";
const TUTORIAL_LEVEL_GAMEPLAY = 1;
const TUTORIAL_BUTTON_PLAY = 2;
const TUTORIAL_LEVEL_ZOOM = 5;
const TUTORIAL_LEVEL_CHALLENGE = 6;
const CHALLENGE_LEVELS_LENGTH = 7;
const LEVELS_PER_FILE = 50;
const LEVELS_PER_FIRST_FILE = 100;

// --- Helper function (assumed existing) ---
// playSound(scene, key) and SoundVolume are expected to be available globally.

class YarnBall extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {object} config - contains { life, tint, ... }
   */
  constructor(scene, x, y, config) {
    super(scene, x, y);
    this.scene = scene;
    this.config = config;
    this.currentLife = this.maxLife = config.life;
    this.isMoving = false;
    this.logicalProgress = 0;
    this.moveSpeed = MOVE_SPEED_DEFAULT;
    this.decountSound = null;
    this.soundStopTimer = null;

    // String sprite
    this.string = scene.add
      .sprite(0, 0, "spritesheet", "string2")
      .setOrigin(0, 0.5)
      .setTint(config.tint)
      .setVisible(false);
    this.string.play("string_anim");

    // Ball sprite – frame name depends on current life loss
    this.ballSprite = scene.add
      .sprite(0, 0, "spritesheet", "stand" + this.getYarnCountStanding())
      .setTint(config.tint);

    // Life counter
    this.lifeText = new GameText(
      this.scene,
      0,
      -27,
      this.currentLife,
      55,
      32,
      "#fdfdfd",
      false,
    )
      .setStroke("#000", 2)
      .setShadow(0, 3, "#000", 0);

    this.add([this.string, this.ballSprite, this.lifeText]);

    // Pointer interaction
    this.ballSprite
      .on("pointerdown", () => {
        if (this.clickable) {
          const now = Date.now();
          if (now > this.parentContainer.lastClickTime + 200) {
            playSound(this.scene, "loop_select");
            this.startPath();
            this.parentContainer.lastClickTime = now;
          }
        } else {
          playSound(this.scene, "cylinder_locked");
        }
      })
      .setInteractive();

    this.setDepth(10);
    this.clickable = true;
    this.lastScannedIndex = -1;
  }

  /**
   * Returns a yarn count string based on total lost life.
   * Used for animation frames (e.g. kotuc_right2).
   */
  getYarnCount() {
    const lost = this.maxLife - this.currentLife;
    if (lost > 90) return "5";
    if (lost > 60) return "4";
    if (lost > 35) return "3";
    if (lost > 15) return "2";
    if (lost > 0) return "1";
    return "";
  }

  /**
   * Returns a simpler standing frame suffix (only "2", "1" or "").
   */
  getYarnCountStanding() {
    const lost = this.maxLife - this.currentLife;
    if (lost > 15) return "2";
    if (lost > 0) return "1";
    return "";
  }

  /**
   * Starts the launch animation towards the first point on the path.
   */
  startPath() {
    const container = this.parentContainer;
    if (
      this.isMoving ||
      this.isFlying ||
      !this.path ||
      container.activeBalls.length >= container.activeBallLimit
    ) {
      return;
    }

    this.setInteractiveState(false);
    this.isFlying = true;

    if (this.scene.containerGame.isEndOfLevel()) {
      this.moveSpeed = MOVE_SPEED_END;
    }

    const firstPoint = this.path[0];
    const midX = (this.x + firstPoint.x) / 2;
    const midY = (this.y + firstPoint.y) / 2;

    this.lifeText.setVisible(false);

    if (container?.onBallClicked) {
      container.onBallClicked(this);
    }
    if (container.isPickAnyActive) {
      this.scene.scrollGameToGrid();
      container.updateColumnVisuals();
    }

    this.scene.tweens.add({
      targets: [this],
      x: midX,
      y: midY,
      duration: LAUNCH_FLY_MS,
      onUpdate: (tween) => {
        const progress = tween.progress;
        this.ballSprite.angle = -45 * progress;
        this.ballSprite.setScale(1 + 0.2 * progress);
      },
      onComplete: () => {
        this.ballSprite.setFrame("kotuc_right" + this.getYarnCount());
        this.ballSprite.angle = 45;

        this.scene.tweens.add({
          targets: [this],
          x: firstPoint.x,
          y: firstPoint.y,
          duration: LAUNCH_FLY_MS,
          onUpdate: (tween) => {
            const invProgress = 1 - tween.progress;
            this.ballSprite.angle = 45 * invProgress;
            this.ballSprite.setScale(1 + 0.2 * invProgress);
          },
          onComplete: () => {
            this.isFlying = false;
            this.isMoving = true;
            this.logicalProgress = 0;
            this.lastScannedIndex = -1;
            this.targetPos = null;
            if (container?.onBallStarted) {
              container.onBallStarted();
            }
          },
        });
      },
    });
  }

  /**
   * Destroys the ball with a spin-shrink animation.
   */
  destroyAnimation() {
    this.stopDecountSound();
    playSound(this.scene, "loop_despawn");
    this.setInteractiveState(false);
    this.string.destroy();
    this.lifeText.setVisible(false);

    this.scene.tweens.add({
      targets: this,
      scale: 0,
      angle: this.angle + 720,
      duration: 250,
      onComplete: () => {
        this.destroy();
      },
    });
  }

  /**
   * Called every frame. Advances along the path and scans edge tiles.
   * @param {number} delta - time delta in ms
   */
  update(delta) {
    if (!this.isMoving || this.isFlying || !this.path) {
      this.stopDecountSound();
      return;
    }

    const prevProgress = this.logicalProgress;
    this.logicalProgress += (this.moveSpeed * delta) / 1000;
    if (this.logicalProgress >= 1) {
      this.logicalProgress = 1;
      this.isMoving = false;
    }

    const pointData = this.getPointOnPath(this.logicalProgress);
    this.setPosition(pointData.x, pointData.y);
    this.currentPathIndex = pointData.segmentIndex;

    // Scan along the perimeter of the grid based on progress
    this.scanEdgeProgress(prevProgress);

    // If out of life, respawn immediately (the scan may have reduced it)
    if (this.currentLife <= 0 && this.onRespawn) {
      this.onRespawn(this, true);
      // Further scanning is meaningless after respawn, break out
      this.stopDecountSound();
      return;
    }

    // If movement finished and still alive, notify completion
    if (!this.isMoving && this.currentLife > 0 && this.logicalProgress >= 1) {
      if (this.onRespawn) this.onRespawn(this, false);
    }

    const isCorner = this.updateFrame();
    this.updateString(isCorner);
  }

  /**
   * Converts logical progress range into a series of edge tile coordinates
   * and calls scanEdgeAt for each.
   */
  scanEdgeProgress(prevProgress) {
    const gridSize = this.grid.gridSize;
    const totalSteps = 4 * gridSize;
    const startStep = Math.floor(prevProgress * totalSteps);
    const endStep = Math.floor(this.logicalProgress * totalSteps);

    for (let step = startStep; step <= endStep; step++) {
      const stepOnPerimeter = step % totalSteps;
      const side = Math.floor(stepOnPerimeter / gridSize);
      const positionOnEdge = stepOnPerimeter % gridSize;

      let row = -1;
      let col = -1;

      switch (side) {
        case 0: // bottom edge
          col = positionOnEdge;
          row = this.grid.edgeCache.bottom[col];
          break;
        case 1: // right edge
          row = gridSize - 1 - positionOnEdge;
          col = this.grid.edgeCache.right[row];
          break;
        case 2: // top edge
          col = gridSize - 1 - positionOnEdge;
          row = this.grid.edgeCache.top[col];
          break;
        case 3: // left edge
          row = positionOnEdge;
          col = this.grid.edgeCache.left[row];
          break;
      }

      this.scanEdgeAt(row, col, side, positionOnEdge);

      if (this.currentLife <= 0) break;
    }
  }

  /**
   * Checks the tile at (row, col) on the grid and removes it if it matches.
   * @param {number} row - grid row (or -1 if outside)
   * @param {number} col - grid column (or -1 if outside)
   * @param {number} side - which edge we are scanning (0-3)
   * @param {number} pos - position along that edge
   */
  scanEdgeAt(row, col, side, pos) {
    const scanKey = `${side}_${pos}`;
    if (this.lastScannedIndex === scanKey) return;
    this.lastScannedIndex = scanKey;

    if (row === -1 || col === -1) return;

    if (this.grid.dataGrid[row][col] === this.config.tint) {
      // Found a matching stitch – remove it
      this.targetPos = {
        x:
          col * this.grid.tileSizeX -
          this.grid.offset +
          this.grid.tileSizeX / 2,
        y:
          row * this.grid.tileSizeY -
          this.grid.offset +
          this.grid.tileSizeY / 2,
      };
      this.grid.removeStitch(col, row); // note: removeStitch(col, row) as original
      this.currentLife--;
      this.lifeText.setNewText(this.currentLife);
    } else {
      this.targetPos = null;
    }
  }

  /**
   * Returns interpolated point along the path.
   * @param {number} t - progress from 0 to 1
   * @returns {{x: number, y: number, segmentIndex: number}}
   */
  getPointOnPath(t) {
    const maxIndex = this.path.length - 1;
    let floatIndex = t * maxIndex;
    const segIndex = Phaser.Math.Clamp(Math.floor(floatIndex), 0, maxIndex - 1);
    const segmentT = floatIndex - segIndex;
    const startPoint = this.path[segIndex];
    const endPoint = this.path[segIndex + 1];

    return {
      x: startPoint.x + (endPoint.x - startPoint.x) * segmentT,
      y: startPoint.y + (endPoint.y - startPoint.y) * segmentT,
      segmentIndex: segIndex,
    };
  }

  /**
   * Updates the string graphic to point towards the current target.
   */
  updateString(isCorner) {
    if (!this.string) return;

    if (this.targetPos) {
      const dx = this.targetPos.x - this.x;
      const dy = this.targetPos.y - this.y;
      this.string
        .setVisible(true)
        .setRotation(Math.atan2(dy, dx))
        .setCrop(0, 0, Math.sqrt(dx * dx + dy * dy), this.string.height);
      this.playDecountSound();
    } else {
      this.string.setVisible(false);
      this.stopDecountSound();
    }
  }

  playDecountSound() {
    if (this.soundStopTimer) {
      this.soundStopTimer.remove();
      this.soundStopTimer = null;
    }
    if (!this.decountSound) {
      this.decountSound = this.scene.sound.add("loop_decount", {
        loop: true,
        volume: SoundVolume,
      });
      this.decountSound.play();
    }
  }

  updateDecountSoundVolume() {
    if (this.decountSound) {
      this.decountSound.setVolume(SoundVolume);
    }
  }

  stopDecountSound() {
    if (!this.decountSound || this.soundStopTimer) return;
    this.soundStopTimer = this.scene.time.delayedCall(200, () => {
      if (this.decountSound) {
        this.decountSound.stop();
        this.decountSound.destroy();
        this.decountSound = null;
      }
      this.soundStopTimer = null;
    });
  }

  /**
   * Updates the ball sprite frame and rotation based on current segment and proximity to corners.
   * @returns {boolean} whether a corner tilt was applied
   */
  updateFrame() {
    if (!this.isMoving || !this.path) {
      this.ballSprite
        .setFrame("stand" + this.getYarnCountStanding())
        .setAngle(0);
      this.lifeText.y = -27;
      return false;
    }

    // Show life text closer to the ball while moving
    if (this.lifeText.y === -27) {
      this.lifeText.setVisible(true);
      this.lifeText.y = -2;
    }

    const nextPoint = this.path[this.currentPathIndex + 1];
    const prevPoint = this.path[this.currentPathIndex];
    if (!nextPoint) {
      this.setStraightFrame();
      return false;
    }

    const distToNext = Phaser.Math.Distance.Between(
      this.x,
      this.y,
      nextPoint.x,
      nextPoint.y,
    );
    const distToPrev = Phaser.Math.Distance.Between(
      this.x,
      this.y,
      prevPoint.x,
      prevPoint.y,
    );

    // When entering a corner
    if (distToNext < 30 && this.currentPathIndex < 3) {
      this.applyCornerTilt(this.currentPathIndex, 1 - distToNext / 30, true);
      return true;
    }

    // When leaving a corner
    if (this.currentPathIndex > 0 && distToPrev < 30) {
      this.applyCornerTilt(this.currentPathIndex - 1, distToPrev / 30, false);
      return true;
    }

    this.setStraightFrame();
    return false;
  }

  /**
   * Sets the sprite to a straight directional frame.
   */
  setStraightFrame() {
    let direction;
    switch (this.currentPathIndex) {
      case 0:
        direction = "kotuc_right";
        break;
      case 1:
        direction = "kotuc_down";
        break;
      case 2:
        direction = "kotuc_left";
        break;
      case 3:
        direction = "kotuc_up";
        break;
      default:
        direction = "kotuc_right";
    }
    this.ballSprite.setFrame(direction + this.getYarnCount()).setAngle(0);
  }

  /**
   * Applies a corner rotation frame.
   * @param {number} cornerIndex - which corner (0-2)
   * @param {number} t - interpolation factor (0 to 1)
   * @param {boolean} isEntering - true if entering the corner, false if leaving
   */
  applyCornerTilt(cornerIndex, t, isEntering) {
    this.ballSprite.setFrame("kotuc_down-left" + this.getYarnCount());
    let angle = 0;
    if (cornerIndex === 0 || cornerIndex === 2) {
      angle = isEntering ? 45 * (1 - t) : -45 * t;
    } else if (cornerIndex === 1) {
      angle = isEntering ? -90 + 45 * (1 - t) : -90 - 45 * t;
    }
    this.ballSprite.setAngle(angle);
  }

  /**
   * Prepares the ball for a new path.
   * @param {object} grid - the grid reference
   * @param {Array} path - array of {x, y} points
   * @param {Function} onRespawn - callback when ball finishes or dies
   */
  activate(grid, path, onRespawn) {
    this.grid = grid;
    this.path = path;
    this.onRespawn = onRespawn;
    this.isFlying = false;
    this.isMoving = false;
  }

  /**
   * Enables or disables click interaction.
   */
  setInteractiveState(active) {
    if (active) {
      this.clickable = true;
      this.setAlpha(1);
    } else {
      this.clickable = false;
      // Note: No alpha change for disabled state – preserved from original.
    }
  }

  /**
   * Clean up before destruction.
   */
  destroy(fromScene) {
    if (this.soundStopTimer) this.soundStopTimer.remove();
    if (this.decountSound) {
      this.decountSound.stop();
      this.decountSound.destroy();
    }
    super.destroy(fromScene);
  }
}

// --- Registration and exports (preserved from original) ---
src.register("features.gameplay.yarnBallSettings", {
  MOVE_SPEED_DEFAULT,
  MOVE_SPEED_END,
  LAUNCH_FLY_MS,
});
src.register("features.gameplay.YarnBall", YarnBall);
src.expose({
  MOVE_SPEED_DEFAULT,
  MOVE_SPEED_END,
  LAUNCH_FLY_MS,
  YarnBall,
  BACKGROUND_LIGHT,
  PRIMARY_LIGHT,
  TEXT_LIGHT,
  BACKGROUND_DARK,
  PRIMARY_DARK,
  TEXT_DARK,
  ARROW_LIGHT,
  ARROW_DARK,
  ARROW_RED,
  ARROW_HINT,
  TUTORIAL_LEVEL_GAMEPLAY,
  TUTORIAL_BUTTON_PLAY,
  TUTORIAL_LEVEL_ZOOM,
  TUTORIAL_LEVEL_CHALLENGE,
  CHALLENGE_LEVELS_LENGTH,
  LEVELS_PER_FILE,
  LEVELS_PER_FIRST_FILE,
});

export {
  MOVE_SPEED_DEFAULT,
  MOVE_SPEED_END,
  LAUNCH_FLY_MS,
  YarnBall,
  BACKGROUND_LIGHT,
  PRIMARY_LIGHT,
  TEXT_LIGHT,
  BACKGROUND_DARK,
  PRIMARY_DARK,
  TEXT_DARK,
  ARROW_LIGHT,
  ARROW_DARK,
  ARROW_RED,
  ARROW_HINT,
  TUTORIAL_LEVEL_GAMEPLAY,
  TUTORIAL_BUTTON_PLAY,
  TUTORIAL_LEVEL_ZOOM,
  TUTORIAL_LEVEL_CHALLENGE,
  CHALLENGE_LEVELS_LENGTH,
  LEVELS_PER_FILE,
  LEVELS_PER_FIRST_FILE,
};
