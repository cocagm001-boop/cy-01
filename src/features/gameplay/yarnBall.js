const MOVE_SPEED_DEFAULT = 0.2;
const MOVE_SPEED_END = 0.45;
const LAUNCH_FLY_MS = 88;

class YarnBall extends Phaser.GameObjects.Container {
  constructor(scene, x, y, config) {
    super(scene, x, y);
    this.scene = scene;
    this.config = config;
    this.currentLife = config.life;
    this.maxLife = config.life;
    this.isMoving = false;
    this.logicalProgress = 0;
    this.moveSpeed = MOVE_SPEED_DEFAULT;
    this.soundStopTimer = null;
    this.decountSound = null;

    this.string = scene.add
      .sprite(0, 0, "spritesheet", "string2")
      .setOrigin(0, 0.5)
      .setTint(config.tint)
      .setVisible(false);
    this.string.play("string_anim");

    this.ballSprite = scene.add
      .sprite(0, 0, "spritesheet", "stand" + this.getYarnCountStanding())
      .setTint(config.tint);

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

  getYarnCount() {
    const diff = this.maxLife - this.currentLife;
    if (diff > 90) return "5";
    if (diff > 60) return "4";
    if (diff > 35) return "3";
    if (diff > 15) return "2";
    if (diff > 0) return "1";
    return "";
  }

  getYarnCountStanding() {
    const diff = this.maxLife - this.currentLife;
    if (diff > 15) return "2";
    if (diff > 0) return "1";
    return "";
  }

  startPath() {
    if (
      this.isMoving ||
      this.isFlying ||
      !this.path ||
      this.parentContainer.activeBalls.length >=
        this.parentContainer.activeBallLimit
    ) {
      return;
    }

    this.setInteractiveState(false);
    this.isFlying = true;

    if (this.scene.containerGame.isEndOfLevel()) {
      this.moveSpeed = MOVE_SPEED_END;
    }

    const startPoint = this.path[0];
    const midX = (this.x + startPoint.x) / 2;
    const midY = (this.y + startPoint.y) / 2;
    this.lifeText.setVisible(false);

    if (this.parentContainer?.onBallClicked) {
      this.parentContainer.onBallClicked(this);
    }

    if (this.parentContainer.isPickAnyActive) {
      this.scene.scrollGameToGrid();
      this.parentContainer.updateColumnVisuals();
    }

    this.scene.tweens.add({
      targets: [this],
      x: midX,
      y: midY,
      duration: LAUNCH_FLY_MS,
      onUpdate: (tween) => {
        this.ballSprite.angle = -45 * tween.progress;
        this.ballSprite.setScale(1 + 0.2 * tween.progress);
      },
      onComplete: () => {
        this.ballSprite.setFrame("kotuc_right" + this.getYarnCount()).angle =
          45;

        this.scene.tweens.add({
          targets: [this],
          x: startPoint.x,
          y: startPoint.y,
          duration: LAUNCH_FLY_MS,
          onUpdate: (tween) => {
            this.ballSprite.angle = 45 * (1 - tween.progress);
            this.ballSprite.setScale(1 + 0.2 * (1 - tween.progress));
          },
          onComplete: () => {
            this.isFlying = false;
            this.isMoving = true;
            this.logicalProgress = 0;
            this.lastScannedIndex = -1;
            this.targetPos = null;

            if (this.parentContainer?.onBallStarted) {
              this.parentContainer.onBallStarted();
            }
          },
        });
      },
    });
  }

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

  update(delta) {
    if (!this.isMoving || this.isFlying || !this.path) {
      this.stopDecountSound();
      return;
    }

    let previousProgress = this.logicalProgress;
    this.logicalProgress += (this.moveSpeed * delta) / 1000;

    if (this.logicalProgress >= 1) {
      this.logicalProgress = 1;
      this.isMoving = false;
    }

    const pathData = this.getPointOnPath(this.logicalProgress);
    this.setPosition(pathData.x, pathData.y);
    this.currentPathIndex = pathData.segmentIndex;

    const gridSize = this.grid.gridSize;
    const perimeter = 4 * gridSize;

    let startStep = Math.floor(previousProgress * perimeter);
    const endStep = Math.floor(this.logicalProgress * perimeter);

    for (; startStep <= endStep; startStep++) {
      let remainder = startStep % perimeter;
      const edgeIndex = Math.floor(remainder / gridSize);
      remainder %= gridSize;

      let gridX = -1;
      let gridY = -1;

      switch (edgeIndex) {
        case 0:
          gridX = remainder;
          gridY = this.grid.edgeCache.bottom[gridX];
          break;
        case 1:
          gridY = gridSize - 1 - remainder;
          gridX = this.grid.edgeCache.right[gridY];
          break;
        case 2:
          gridX = gridSize - 1 - remainder;
          gridY = this.grid.edgeCache.top[gridX];
          break;
        case 3:
          gridY = remainder;
          gridX = this.grid.edgeCache.left[gridY];
          break;
      }

      this.scanEdgeAt(gridX, gridY, edgeIndex, remainder);

      if (this.currentLife <= 0) {
        if (this.onRespawn) this.onRespawn(this, true);
        break;
      }
    }

    if (
      !this.isMoving &&
      this.currentLife > 0 &&
      this.logicalProgress >= 1 &&
      this.onRespawn
    ) {
      this.onRespawn(this, false);
    }

    this.updateFrame();
    this.updateString();
  }

  scanEdgeAt(gridX, gridY, edgeIndex, remainder) {
    const scanKey = `${edgeIndex}_${remainder}`;

    if (this.lastScannedIndex === scanKey) return;
    this.lastScannedIndex = scanKey;

    if (
      gridX !== -1 &&
      gridY !== -1 &&
      this.grid.dataGrid[gridY][gridX] === this.config.tint
    ) {
      this.targetPos = {
        x:
          gridX * this.grid.tileSizeX -
          this.grid.offset +
          this.grid.tileSizeX / 2,
        y:
          gridY * this.grid.tileSizeY -
          this.grid.offset +
          this.grid.tileSizeY / 2,
      };

      this.grid.removeStitch(gridX, gridY);
      this.currentLife--;
      this.lifeText.setNewText(this.currentLife);
    } else {
      this.targetPos = null;
    }
  }

  getPointOnPath(progress) {
    const maxIndex = this.path.length - 1;
    const scaledProgress = progress * maxIndex;
    const segmentIndex = Phaser.Math.Clamp(
      Math.floor(scaledProgress),
      0,
      maxIndex - 1,
    );
    const fraction = scaledProgress - segmentIndex;

    const p1 = this.path[segmentIndex];
    const p2 = this.path[segmentIndex + 1];

    return {
      x: p1.x + (p2.x - p1.x) * fraction,
      y: p1.y + (p2.y - p1.y) * fraction,
      segmentIndex: segmentIndex,
    };
  }

  updateString() {
    if (!this.string) return;

    if (this.targetPos) {
      const dx = this.targetPos.x - this.x;
      const dy = this.targetPos.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      this.string
        .setVisible(true)
        .setRotation(Math.atan2(dy, dx))
        .setCrop(0, 0, distance, this.string.height);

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
    if (this.decountSound && !this.soundStopTimer) {
      this.soundStopTimer = this.scene.time.delayedCall(200, () => {
        if (this.decountSound) {
          this.decountSound.stop();
          this.decountSound.destroy();
          this.decountSound = null;
        }
        this.soundStopTimer = null;
      });
    }
  }

  updateFrame() {
    if (!this.isMoving || !this.path) {
      this.ballSprite
        .setFrame("stand" + this.getYarnCountStanding())
        .setAngle(0);
      this.lifeText.y = -27;
      return false;
    }

    if (this.lifeText.y === -27) {
      this.lifeText.setVisible(true);
      this.lifeText.y = -2;
    }

    const currentPoint = this.path[this.currentPathIndex];
    const nextPoint = this.path[this.currentPathIndex + 1];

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
    const distToCurrent = Phaser.Math.Distance.Between(
      this.x,
      this.y,
      currentPoint.x,
      currentPoint.y,
    );
    let isCorner = false;

    if (distToNext < 30 && this.currentPathIndex < 3) {
      this.applyCornerTilt(this.currentPathIndex, 1 - distToNext / 30, true);
      isCorner = true;
    } else if (!isCorner && this.currentPathIndex > 0 && distToCurrent < 30) {
      this.applyCornerTilt(
        this.currentPathIndex - 1,
        distToCurrent / 30,
        false,
      );
      isCorner = true;
    }

    if (!isCorner) {
      this.setStraightFrame();
    }
    return isCorner;
  }

  setStraightFrame() {
    let directionPrefix = "kotuc_right";

    switch (this.currentPathIndex) {
      case 0:
        directionPrefix = "kotuc_right";
        break;
      case 1:
        directionPrefix = "kotuc_down";
        break;
      case 2:
        directionPrefix = "kotuc_left";
        break;
      case 3:
        directionPrefix = "kotuc_up";
        break;
    }

    this.ballSprite.setFrame(directionPrefix + this.getYarnCount()).setAngle(0);
  }

  applyCornerTilt(pathIndex, progress, isApproaching) {
    this.ballSprite.setFrame("kotuc_down-left" + this.getYarnCount());
    let angle = 0;

    if (pathIndex === 0 || pathIndex === 2) {
      angle = isApproaching ? 45 * (1 - progress) : -45 * progress;
    } else if (pathIndex === 1) {
      angle = isApproaching ? -90 + 45 * (1 - progress) : -90 - 45 * progress;
    }

    this.ballSprite.setAngle(angle);
  }

  activate(grid, path, onRespawn) {
    this.grid = grid;
    this.path = path;
    this.onRespawn = onRespawn;
    this.isFlying = false;
    this.isMoving = false;
  }

  setInteractiveState(isInteractive) {
    if (isInteractive) {
      this.clickable = true;
      this.setAlpha(1);
    } else {
      this.clickable = false;
    }
  }

  destroy(fromScene) {
    if (this.soundStopTimer) this.soundStopTimer.remove();
    if (this.decountSound) {
      this.decountSound.stop();
      this.decountSound.destroy();
    }
    super.destroy(fromScene);
  }
}

// --- Exports & Constants ---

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
