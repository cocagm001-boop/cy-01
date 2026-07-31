const MOVE_SPEED_DEFAULT = 0.2,
  MOVE_SPEED_END = 0.45,
  LAUNCH_FLY_MS = 88;
class YarnBall extends Phaser.GameObjects.Container {
  constructor(a, b, e, f) {
    super(a, b, e);
    this.scene = a;
    this.config = f;
    this.currentLife = this.maxLife = f.life;
    this.isMoving = !1;
    this.logicalProgress = 0;
    this.moveSpeed = MOVE_SPEED_DEFAULT;
    this.soundStopTimer = this.decountSound = null;
    this.string = a.add
      .sprite(0, 0, "spritesheet", "string2")
      .setOrigin(0, 0.5)
      .setTint(f.tint)
      .setVisible(!1);
    this.string.play("string_anim");
    this.ballSprite = a.add
      .sprite(0, 0, "spritesheet", "stand" + this.getYarnCountStanding())
      .setTint(f.tint);
    this.lifeText = new GameText(
      this.scene,
      0,
      -27,
      this.currentLife,
      55,
      32,
      "#fdfdfd",
      !1,
    )
      .setStroke("#000", 2)
      .setShadow(0, 3, "#000", 0);
    this.add([this.string, this.ballSprite, this.lifeText]);
    this.ballSprite
      .on("pointerdown", () => {
        if (this.clickable) {
          const h = Date.now();
          h > this.parentContainer.lastClickTime + 200 &&
            (playSound(this.scene, "loop_select"),
            this.startPath(),
            (this.parentContainer.lastClickTime = h));
        } else playSound(this.scene, "cylinder_locked");
      })
      .setInteractive();
    this.setDepth(10);
    this.clickable = !0;
    this.lastScannedIndex = -1;
  }
  getYarnCount() {
    const a = this.maxLife - this.currentLife;
    return 90 < a
      ? "5"
      : 60 < a
        ? "4"
        : 35 < a
          ? "3"
          : 15 < a
            ? "2"
            : 0 < a
              ? "1"
              : "";
  }
  getYarnCountStanding() {
    const a = this.maxLife - this.currentLife;
    return 15 < a ? "2" : 0 < a ? "1" : "";
  }
  startPath() {
    if (
      !(
        this.isMoving ||
        this.isFlying ||
        !this.path ||
        this.parentContainer.activeBalls.length >=
          this.parentContainer.activeBallLimit
      )
    ) {
      this.setInteractiveState(!1);
      this.isFlying = !0;
      this.scene.containerGame.isEndOfLevel() &&
        (this.moveSpeed = MOVE_SPEED_END);
      const a = this.path[0],
        b = (this.x + a.x) / 2,
        e = (this.y + a.y) / 2;
      this.lifeText.setVisible(!1);
      if (this.parentContainer?.onBallClicked)
        this.parentContainer.onBallClicked(this);
      this.parentContainer.isPickAnyActive &&
        (this.scene.scrollGameToGrid(),
        this.parentContainer.updateColumnVisuals());
      this.scene.tweens.add({
        targets: [this],
        x: b,
        y: e,
        duration: LAUNCH_FLY_MS,
        onUpdate: (f) => {
          this.ballSprite.angle = -45 * f.progress;
          this.ballSprite.setScale(1 + 0.2 * f.progress);
        },
        onComplete: () => {
          this.ballSprite.setFrame("kotuc_right" + this.getYarnCount()).angle =
            45;
          this.scene.tweens.add({
            targets: [this],
            x: a.x,
            y: a.y,
            duration: LAUNCH_FLY_MS,
            onUpdate: (f) => {
              this.ballSprite.angle = 45 * (1 - f.progress);
              this.ballSprite.setScale(1 + 0.2 * (1 - f.progress));
            },
            onComplete: () => {
              this.isFlying = !1;
              this.isMoving = !0;
              this.logicalProgress = 0;
              this.lastScannedIndex = -1;
              this.targetPos = null;
              if (this.parentContainer?.onBallStarted)
                this.parentContainer.onBallStarted();
            },
          });
        },
      });
    }
  }
  destroyAnimation() {
    this.stopDecountSound();
    playSound(this.scene, "loop_despawn");
    this.setInteractiveState(!1);
    this.string.destroy();
    this.lifeText.setVisible(!1);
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
  update(a) {
    if (this.isMoving && !this.isFlying && this.path) {
      let b = this.logicalProgress;
      this.logicalProgress += (this.moveSpeed * a) / 1e3;
      1 <= this.logicalProgress &&
        ((this.logicalProgress = 1), (this.isMoving = !1));
      a = this.getPointOnPath(this.logicalProgress);
      this.setPosition(a.x, a.y);
      this.currentPathIndex = a.segmentIndex;
      a = this.grid.gridSize;
      const e = 4 * a;
      let f = Math.floor(b * e);
      for (b = Math.floor(this.logicalProgress * e); f <= b; f++) {
        let h = f % e;
        const n = Math.floor(h / a);
        h %= a;
        let r = -1,
          t = -1;
        switch (n) {
          case 0:
            r = h;
            t = this.grid.edgeCache.bottom[r];
            break;
          case 1:
            t = a - 1 - h;
            r = this.grid.edgeCache.right[t];
            break;
          case 2:
            r = a - 1 - h;
            t = this.grid.edgeCache.top[r];
            break;
          case 3:
            ((t = h), (r = this.grid.edgeCache.left[t]));
        }
        this.scanEdgeAt(r, t, n, h);
        if (0 >= this.currentLife) {
          if (this.onRespawn) this.onRespawn(this, !0);
          break;
        }
      }
      if (
        !this.isMoving &&
        0 < this.currentLife &&
        1 <= this.logicalProgress &&
        this.onRespawn
      )
        this.onRespawn(this, !1);
      a = this.updateFrame();
      this.updateString(a);
    } else this.stopDecountSound();
  }
  scanEdgeAt(a, b, e, f) {
    e = `${e}_${f}`;
    this.lastScannedIndex !== e &&
      ((this.lastScannedIndex = e),
      -1 !== a && -1 !== b && this.grid.dataGrid[b][a] === this.config.tint
        ? ((this.targetPos = {
            x:
              a * this.grid.tileSizeX -
              this.grid.offset +
              this.grid.tileSizeX / 2,
            y:
              b * this.grid.tileSizeY -
              this.grid.offset +
              this.grid.tileSizeY / 2,
          }),
          this.grid.removeStitch(a, b),
          this.currentLife--,
          this.lifeText.setNewText(this.currentLife))
        : (this.targetPos = null));
  }
  getPointOnPath(a) {
    let b = this.path.length - 1;
    a *= b;
    b = Phaser.Math.Clamp(Math.floor(a), 0, b - 1);
    a -= b;
    const e = this.path[b],
      f = this.path[b + 1];
    return {
      x: e.x + (f.x - e.x) * a,
      y: e.y + (f.y - e.y) * a,
      segmentIndex: b,
    };
  }
  updateString(a) {
    if (this.string)
      if (this.targetPos) {
        a = this.targetPos.x - this.x;
        const b = this.targetPos.y - this.y;
        this.string
          .setVisible(!0)
          .setRotation(Math.atan2(b, a))
          .setCrop(0, 0, Math.sqrt(a * a + b * b), this.string.height);
        this.playDecountSound();
      } else (this.string.setVisible(!1), this.stopDecountSound());
  }
  playDecountSound() {
    this.soundStopTimer &&
      (this.soundStopTimer.remove(), (this.soundStopTimer = null));
    this.decountSound ||
      ((this.decountSound = this.scene.sound.add("loop_decount", {
        loop: !0,
        volume: SoundVolume,
      })),
      this.decountSound.play());
  }
  updateDecountSoundVolume() {
    this.decountSound && this.decountSound.setVolume(SoundVolume);
  }
  stopDecountSound() {
    this.decountSound &&
      !this.soundStopTimer &&
      (this.soundStopTimer = this.scene.time.delayedCall(200, () => {
        this.decountSound &&
          (this.decountSound.stop(),
          this.decountSound.destroy(),
          (this.decountSound = null));
        this.soundStopTimer = null;
      }));
  }
  updateFrame() {
    if (!this.isMoving || !this.path)
      return (
        this.ballSprite
          .setFrame("stand" + this.getYarnCountStanding())
          .setAngle(0),
        (this.lifeText.y = -27),
        !1
      );
    -27 === this.lifeText.y &&
      (this.lifeText.setVisible(!0), (this.lifeText.y = -2));
    let a = this.path[this.currentPathIndex + 1],
      b = this.path[this.currentPathIndex];
    if (!a) return (this.setStraightFrame(), !1);
    a = Phaser.Math.Distance.Between(this.x, this.y, a.x, a.y);
    b = Phaser.Math.Distance.Between(this.x, this.y, b.x, b.y);
    let e = !1;
    30 > a &&
      3 > this.currentPathIndex &&
      (this.applyCornerTilt(this.currentPathIndex, 1 - a / 30, !0), (e = !0));
    !e &&
      0 < this.currentPathIndex &&
      30 > b &&
      (this.applyCornerTilt(this.currentPathIndex - 1, b / 30, !1), (e = !0));
    e || this.setStraightFrame();
    return e;
  }
  setStraightFrame() {
    let a;
    0 === this.currentPathIndex
      ? (a = "kotuc_right")
      : 1 === this.currentPathIndex
        ? (a = "kotuc_down")
        : 2 === this.currentPathIndex
          ? (a = "kotuc_left")
          : 3 === this.currentPathIndex && (a = "kotuc_up");
    this.ballSprite.setFrame(a + this.getYarnCount()).setAngle(0);
  }
  applyCornerTilt(a, b, e) {
    this.ballSprite.setFrame("kotuc_down-left" + this.getYarnCount());
    let f = 0;
    0 === a || 2 === a
      ? (f = e ? 45 * (1 - b) : -45 * b)
      : 1 === a && (f = e ? -90 + 45 * (1 - b) : -90 - 45 * b);
    this.ballSprite.setAngle(f);
  }
  activate(a, b, e) {
    this.grid = a;
    this.path = b;
    this.onRespawn = e;
    this.isFlying = this.isMoving = !1;
  }
  setInteractiveState(a) {
    a ? ((this.clickable = !0), this.setAlpha(1)) : (this.clickable = !1);
  }
  destroy(a) {
    this.soundStopTimer && this.soundStopTimer.remove();
    this.decountSound &&
      (this.decountSound.stop(), this.decountSound.destroy());
    super.destroy(a);
  }
}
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
