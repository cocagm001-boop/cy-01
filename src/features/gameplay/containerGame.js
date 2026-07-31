const DEFAULT_BALL_LIMIT = 5;
class ContainerGame extends Phaser.GameObjects.Container {
  constructor(a, b) {
    super(a, 0, 0);
    this.scene = a;
    this.paletteMap = {};
    b.entries.forEach((e) => {
      const f = e.hex.replace("#", "");
      this.paletteMap[e.index] = parseInt(f, 16);
    });
    this.scrolledDown = !1;
    this.activeBallLimit = DEFAULT_BALL_LIMIT;
    this.activeBalls = [];
    this.spawnColumns = [];
    this.columnQueues = [];
    this.loopDefs = {};
    this.verticalSpacing = 95;
    this.TUTORIAL_STEP = 0;
    this.isPickAnyActive = !1;
    this.slotCount = 0;
    this.slots = [];
    b = this.scene.add.particles("spritesheet").setDepth(999);
    this.particleIndex = 0;
    this.starsEmitter = b.createEmitter({
      frame: "star1",
      frequency: -1,
      lifespan: 500,
      gravityY: 100,
      speedX: {
        onEmit: (e, f, h) => {
          f = Phaser.Math.Between(100, 160);
          h = (this.particleIndex / 12) * Math.PI * 2;
          const n = Phaser.Math.FloatBetween(-0.26, 0.26);
          h += n;
          e.customAngle = h;
          return Math.cos(h) * f;
        },
      },
      speedY: {
        onEmit: (e, f, h) => {
          f = Phaser.Math.Between(100, 160);
          e =
            void 0 !== e.customAngle
              ? e.customAngle
              : (this.particleIndex / 12) * Math.PI * 2;
          this.particleIndex++;
          return Math.sin(e) * f;
        },
      },
      scale: {
        onEmit: (e, f, h) => 0.2,
        onUpdate: (e, f, h, n) =>
          0.4 > h
            ? Phaser.Math.Linear(0.2, 0.5, h / 0.4)
            : Phaser.Math.Linear(0.5, 0, (h - 0.4) / 0.6),
      },
      rotate: { start: 0, end: Phaser.Math.Between(-360, 360) },
    });
    this.bigStarEmitter = b.createEmitter({
      frame: "star2",
      frequency: -1,
      lifespan: 600,
      scale: {
        onEmit: (e, f, h) => 0,
        onUpdate: (e, f, h, n) =>
          0.5 > h
            ? Phaser.Math.Linear(0, 1.25, h / 0.5)
            : Phaser.Math.Linear(1.25, 0, (h - 0.5) / 0.5),
      },
      rotate: { start: 0, end: Phaser.Math.Between(-30, 30) },
    });
    this.scene.events.on("update", this.update, this);
    a.add.existing(this);
  }
  addDebugButtons() {
    this.buttonForceWin = new GameButton(
      this.scene,
      240,
      430,
      "green_btn",
      () => {
        this.scene.gameOver(!0);
      },
      this,
    ).setBaseScale(0.3);
    this.buttonForceWin.addText("1", 42, "#fdfdfd");
    this.buttonForceWin.texts[0].setText("WIN");
    this.buttonForceLoss = new GameButton(
      this.scene,
      240,
      475,
      "green_btn",
      () => {
        this.scene.gameOver(!1);
      },
      this,
    ).setBaseScale(0.3);
    this.buttonForceLoss.addText("1", 42, "#fdfdfd");
    this.buttonForceLoss.texts[0].setText("LOSE");
    this.buttonAddCoins = new GameButton(
      this.scene,
      240,
      520,
      "green_btn",
      () => {
        Coins += 1e3;
        GameData.Save();
        this.scene.updateCoins();
      },
      this,
    ).setBaseScale(0.3);
    this.buttonAddCoins.addText("1", 42, "#fdfdfd");
    this.buttonAddCoins.texts[0].setText("ADD COINS");
    this.add([this.buttonForceWin, this.buttonForceLoss, this.buttonAddCoins]);
  }
  powerupIncreaseLimit() {
    this.activeBallLimit += 1;
    this.updateCounterText();
    this.updateColumnVisuals();
    this.updateSlotInteractivity();
    1 > this.limitTween?.progress &&
      (this.containerGrid.conveyorStart.setScale(1),
      this.counterText.setScale(1),
      this.limitTween.stop());
    this.limitTween = HighlightTween(
      this.scene,
      [this.containerGrid.conveyorStart, this.counterText],
      250,
      1.4,
    );
  }
  powerupShuffleQueues() {
    let a = [];
    this.spawnColumns.forEach((b) => {
      a.push(...b);
    });
    Phaser.Utils.Array.Shuffle(a);
    this.spawnColumns.forEach((b, e) => {
      this.spawnColumns[e] = a.splice(0, b.length);
    });
    this.updateColumnVisuals();
  }
  powerupPickAny() {
    this.isPickAnyActive ||
      ((this.isPickAnyActive = !0),
      this.scene.scrollGameToColumns(this.updateColumnVisuals));
  }
  reviveGameplay() {
    let a;
    let b;
    for (a = 0; a < this.slots.length; a++) {
      b = this.slots[a];
      b &&
        ((this.slots[a] = null),
        this.spawnColumns[a % this.spawnColumns.length].unshift(b),
        b.setInteractiveState(!1));
    }
    a = [...this.activeBalls];
    this.activeBalls = [];
    for (b = 0; b < a.length; b++) {
      const e = a[b];
      e.isMoving = !1;
      e.isFlying = !1;
      e.updateFrame();
      e.string.setVisible(!1);
      e.lifeText.setVisible(!0);
      this.scene.tweens.killTweensOf(e);
      if (b < this.slotCount) {
        const f = this.slots.indexOf(null);
        -1 !== f
          ? ((this.slots[f] = e),
            this.add(e),
            e.setInteractiveState(!1),
            this.scene.tweens.add({
              targets: e,
              x: this.slotPositions[f].x,
              y: this.slotPositions[f].y,
              duration: 300,
              ease: "Cubic.easeOut",
              onComplete: () => {
                this.updateColumnVisuals();
                this.updateSlotInteractivity();
              },
            }))
          : this.spawnColumns[b % this.spawnColumns.length].unshift(e);
      } else this.spawnColumns[b % this.spawnColumns.length].unshift(e);
    }
    this.updateCounterText();
    this.updateColumnVisuals();
    this.updateSlotInteractivity();
  }
  loadLevel(a) {
    this.activeBallLimit = DEFAULT_BALL_LIMIT;
    this.lastClickTime = Date.now();
    this.activeBalls.forEach((e) => e.destroy());
    this.spawnColumns.forEach((e) => e.forEach((f) => f.destroy()));
    this.slots.forEach((e) => e?.destroy?.());
    this.activeBalls = [];
    this.containerGrid && this.containerGrid.destroy();
    this.slotCount = a.queue.temporary_containers || 5;
    this.slots = Array(this.slotCount).fill(null);
    const b = a.yarn_loops_grid;
    this.columnQueues = b.columns.slice(0, b.active_column_count).map((e) =>
      e.map((f) => {
        const h = `loop_${Math.random().toString(36).substr(2, 9)}`;
        this.loopDefs[h] = {
          id: h,
          tint: this.paletteMap[f.palette_index],
          life: f.size,
        };
        return h;
      }),
    );
    this.spawnColumns = this.columnQueues.map(() => []);
    this.containerGrid = new ContainerGrid(this.scene, a, this.paletteMap);
    this.add(this.containerGrid);
    this.setupCoordinates(a);
    this.drawSlotVisuals();
    this.updateCounterText();
    this.refillColumns();
  }
  setupCoordinates(a) {
    a = (5 * a.level_grid_image.width) / 2;
    this.spawnYStart = a + 350;
    this.slotY = a + 230;
    this.slotXStart = -(90 * (this.slotCount - 1)) / 2;
    this.slotPositions = Array.from({ length: this.slotCount }, (h, n) => ({
      x: this.slotXStart + 90 * n,
      y: this.slotY,
    }));
    const b = -(90 * (this.columnQueues.length - 1)) / 2;
    this.columnX = this.columnQueues.map((h, n) => b + 90 * n);
    const e = a + 169,
      f = a + 203;
    this.path = [
      { x: -e + 90, y: f - 85 },
      { x: e, y: f - 85 },
      { x: e, y: -f },
      { x: -e, y: -f },
      { x: -e, y: f - 125 },
    ];
    this.counterText?.destroy();
    this.counterText = new GameText(
      this.scene,
      -250,
      a + 125,
      "5/5",
      48,
      26,
      "#fdfdfd",
      !1,
    );
    this.add(this.counterText);
  }
  drawSlotVisuals() {
    0 < this.slotImages?.length &&
      this.slotImages.forEach((a) => {
        a.destroy();
      });
    this.slotImages = [];
    this.slotPositions.forEach((a) => {
      this.slotImages.push(
        new GameImage(this.scene, a.x, a.y + 15, "policko").setScale(0.95),
      );
    });
    this.add(this.slotImages);
  }
  tutorialStep(a) {
    0 < a &&
      !this.tutorialHand &&
      ((this.tutorialHand = this.scene.add
        .sprite(0, 0, "spritesheet")
        .setScale(0.6)
        .setOrigin(0.1, 0.2)),
      this.add(this.tutorialHand),
      this.scene.anims.exists("tutorialHand") ||
        this.scene.anims.create({
          key: "tutorialHand",
          frames: [
            { key: "spritesheet", frame: "hand" },
            { key: "spritesheet", frame: "hand_click" },
          ],
          frameRate: 2,
          repeat: -1,
        }),
      this.tutorialHand.play("tutorialHand"));
    this.bringToTop(this.tutorialHand);
    switch (a) {
      case 1:
        this.tutorialHand.setPosition(
          this.spawnColumns[0][0].x,
          this.spawnColumns[0][0].y,
        );
        break;
      case 2:
        this.tutorialHand.setPosition(
          this.spawnColumns[2][0].x,
          this.spawnColumns[2][0].y,
        );
        break;
      case 3:
        this.tutorialHand.setVisible(!1);
        break;
      case 4:
        this.tutorialHand.setPosition(
          this.slotPositions[0].x,
          this.slotPositions[0].y,
        );
        this.scene.time.delayedCall(250, () => {
          this.tutorialHand.setVisible(!0);
        });
        break;
      default:
        (this.tutorialHand?.destroy(), (this.tutorialHand = null));
    }
  }
  updateCounterText() {
    const a = this.activeBallLimit - this.activeBalls.length;
    this.counterText.setNewText(`${a}/${this.activeBallLimit}`);
    0 >= a
      ? this.counterText.setColor("#ff3333")
      : this.counterText.setColor("#fdfdfd");
  }
  onBallClicked(a) {
    const b = this.slots.indexOf(a);
    -1 !== b && (this.slots[b] = null);
    this.tutorialHand &&
      (-1 !== b
        ? 3 <= this.TUTORIAL_STEP && this.tutorialStep(0)
        : 3 > this.TUTORIAL_STEP && this.tutorialStep(++this.TUTORIAL_STEP));
    this.spawnColumns.forEach((e, f) => {
      e = e.indexOf(a);
      -1 !== e && this.spawnColumns[f].splice(e, 1);
    });
    a.setInteractiveState(!1);
    this.activeBalls.includes(a) || this.activeBalls.push(a);
    this.updateCounterText();
  }
  onBallStarted() {
    this.updateColumnVisuals();
    this.updateSlotInteractivity();
    this.isEndOfLevel() &&
      this.activeBalls.forEach((a) => {
        a.moveSpeed = MOVE_SPEED_END;
      });
  }
  isEndOfLevel() {
    let a = 0;
    this.spawnColumns.forEach((b) => {
      a += b.length;
    });
    a += this.slots.filter((b) => null !== b).length;
    a += this.activeBalls.length;
    return a <= this.slotCount;
  }
  handleBallReturn(a, b) {
    const e = this.isEndOfLevel();
    a.resetString && a.resetString();
    b
      ? ((this.activeBalls = this.activeBalls.filter((f) => f !== a)),
        this.bigStarEmitter.explode(
          1,
          a.getWorldTransformMatrix().tx,
          a.getWorldTransformMatrix().ty,
        ),
        (this.particleIndex = 0),
        this.starsEmitter.explode(
          12,
          a.getWorldTransformMatrix().tx,
          a.getWorldTransformMatrix().ty,
        ),
        a.destroyAnimation(),
        this.updateCounterText(),
        this.updateColumnVisuals(),
        this.updateSlotInteractivity())
      : e
        ? (this.add(a),
          a.setInteractiveState(!1),
          a.startPath(),
          this.updateColumnVisuals(),
          this.updateSlotInteractivity())
        : ((b = this.slots.indexOf(null)),
          -1 === b
            ? this.scene.gameOver(!1)
            : (1 === CurrentLevel &&
                3 === this.TUTORIAL_STEP &&
                this.tutorialStep(++this.TUTORIAL_STEP),
              (this.activeBalls = this.activeBalls.filter((f) => f !== a)),
              (this.slots[b] = a),
              this.add(a),
              a.setInteractiveState(!1),
              this.scene.tweens.add({
                targets: a,
                x: this.slotPositions[b].x,
                y: this.slotPositions[b].y,
                duration: 300,
                ease: "Cubic.easeOut",
                onComplete: () => {
                  this.updateCounterText();
                  this.updateColumnVisuals();
                  this.updateSlotInteractivity();
                },
              })));
  }
  updateSlotInteractivity() {
    const a = this.activeBalls.length < this.activeBallLimit;
    this.slots.forEach((b) => {
      b && b.setInteractiveState(a);
    });
  }
  refillColumns() {
    this.columnQueues.forEach((a, b) => {
      for (; 0 < a.length; ) {
        let e = this.loopDefs[a.shift()];
        e = new YarnBall(
          this.scene,
          this.columnX[b],
          this.spawnYStart + 500,
          e,
        );
        e.activate(this.containerGrid, this.path, (f, h) =>
          this.handleBallReturn(f, h),
        );
        this.add(e);
        this.spawnColumns[b].push(e);
      }
    });
    this.scene.time.delayedCall(5, () => {
      this.updateColumnVisuals();
    });
  }
  updateColumnVisuals() {
    const a = this.activeBalls.length < this.activeBallLimit;
    this.spawnColumns.forEach((b, e) => {
      b.forEach((f, h) => {
        if (!f.isFlying && !f.isMoving) {
          this.bringToTop(f);
          const n = this.spawnYStart + h * this.verticalSpacing,
            r = this.columnX[e];
          1 > Math.abs(f.x - r) && 1 > Math.abs(f.y - n)
            ? this.setBallInteractivity(f, h, a)
            : (this.scene.tweens.killTweensOf(f),
              f.setInteractiveState(!1),
              this.scene.tweens.add({
                targets: f,
                x: r,
                y: n,
                duration: 400,
                ease: "Cubic.easeOut",
                onComplete: () => {
                  this.setBallInteractivity(f, h, a);
                },
              }));
        }
      });
    });
    this.tutorialHand && this.bringToTop(this.tutorialHand);
  }
  setBallInteractivity(a, b, e) {
    a.isMoving ||
      (this.isPickAnyActive
        ? a.setInteractiveState(e)
        : a.setInteractiveState(0 === b && e));
  }
  pauseYarnSounds() {
    this.activeBalls.forEach((a) => {
      a.decountSound?.stop();
      a.decountSound?.destroy();
      a.decountSound = null;
    });
  }
  updateYarnVolume() {
    this.activeBalls.forEach((a) => {
      a.updateDecountSoundVolume();
    });
  }
  hideYarnStrings() {
    this.activeBalls.forEach((a) => {
      a.string.setVisible(!1);
    });
  }
  update(a, b) {
    if (!this.scene.gamePaused)
      for (a = this.activeBalls.length - 1; 0 <= a; a--) {
        const e = this.activeBalls[a];
        e?.active && e.isMoving && e.update(b);
      }
  }
}

src.register("features.gameplay.DEFAULT_BALL_LIMIT", DEFAULT_BALL_LIMIT);
src.register("features.gameplay.ContainerGame", ContainerGame);
src.expose({ DEFAULT_BALL_LIMIT, ContainerGame });

export { DEFAULT_BALL_LIMIT, ContainerGame };
