const DEFAULT_BALL_LIMIT = 5;

class ContainerGame extends Phaser.GameObjects.Container {
  constructor(scene, levelData) {
    super(scene, 0, 0);
    this.scene = scene;
    this.paletteMap = {};
    levelData.entries.forEach((entry) => {
      const hexClean = entry.hex.replace("#", "");
      this.paletteMap[entry.index] = parseInt(hexClean, 16);
    });

    this.scrolledDown = false;
    this.activeBallLimit = DEFAULT_BALL_LIMIT;
    this.activeBalls = [];
    this.spawnColumns = [];
    this.columnQueues = [];
    this.loopDefs = {};
    this.verticalSpacing = 95;
    this.TUTORIAL_STEP = 0;
    this.isPickAnyActive = false;
    this.slotCount = 0;
    this.slots = [];

    const particleManager = this.scene.add
      .particles("spritesheet")
      .setDepth(999);
    this.particleIndex = 0;
    this.starsEmitter = particleManager.createEmitter({
      frame: "star1",
      frequency: -1,
      lifespan: 500,
      gravityY: 100,
      speedX: {
        onEmit: (particle) => {
          const speed = Phaser.Math.Between(100, 160);
          const baseAngle = (this.particleIndex / 12) * Math.PI * 2;
          const angleVariation = Phaser.Math.FloatBetween(-0.26, 0.26);
          const angle = baseAngle + angleVariation;
          particle.customAngle = angle;
          return Math.cos(angle) * speed;
        },
      },
      speedY: {
        onEmit: (particle) => {
          const speed = Phaser.Math.Between(100, 160);
          const angle =
            particle.customAngle ?? (this.particleIndex / 12) * Math.PI * 2;
          this.particleIndex++;
          return Math.sin(angle) * speed;
        },
      },
      scale: {
        onEmit: () => 0.2,
        onUpdate: (particle, progress) =>
          progress < 0.4
            ? Phaser.Math.Linear(0.2, 0.5, progress / 0.4)
            : Phaser.Math.Linear(0.5, 0, (progress - 0.4) / 0.6),
      },
      rotate: { start: 0, end: Phaser.Math.Between(-360, 360) },
    });

    this.bigStarEmitter = particleManager.createEmitter({
      frame: "star2",
      frequency: -1,
      lifespan: 600,
      scale: {
        onEmit: () => 0,
        onUpdate: (particle, progress) =>
          progress < 0.5
            ? Phaser.Math.Linear(0, 1.25, progress / 0.5)
            : Phaser.Math.Linear(1.25, 0, (progress - 0.5) / 0.5),
      },
      rotate: { start: 0, end: Phaser.Math.Between(-30, 30) },
    });

    this.scene.events.on("update", this.update, this);
    scene.add.existing(this);
  }

  // ---------------------------------------------------------------------------
  // DEBUG BUTTONS
  // ---------------------------------------------------------------------------
  addDebugButtons() {
    this.buttonForceWin = new GameButton(
      this.scene,
      240,
      430,
      "green_btn",
      () => this.scene.gameOver(true),
      this,
    ).setBaseScale(0.3);
    this.buttonForceWin.addText("1", 42, "#fdfdfd");
    this.buttonForceWin.texts[0].setText("WIN");

    this.buttonForceLoss = new GameButton(
      this.scene,
      240,
      475,
      "green_btn",
      () => this.scene.gameOver(false),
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
        Coins += 1000;
        GameData.Save();
        this.scene.updateCoins();
      },
      this,
    ).setBaseScale(0.3);
    this.buttonAddCoins.addText("1", 42, "#fdfdfd");
    this.buttonAddCoins.texts[0].setText("ADD COINS");

    this.add([this.buttonForceWin, this.buttonForceLoss, this.buttonAddCoins]);
  }

  // ---------------------------------------------------------------------------
  // POWER-UPS
  // ---------------------------------------------------------------------------
  powerupIncreaseLimit() {
    this.activeBallLimit += 1;
    this.refreshUI();

    if (this.limitTween?.progress < 1) {
      this.containerGrid.conveyorStart.setScale(1);
      this.counterText.setScale(1);
      this.limitTween.stop();
    }

    this.limitTween = HighlightTween(
      this.scene,
      [this.containerGrid.conveyorStart, this.counterText],
      250,
      1.4,
    );
  }

  powerupShuffleQueues() {
    let allBalls = [];
    this.spawnColumns.forEach((column) => allBalls.push(...column));
    Phaser.Utils.Array.Shuffle(allBalls);

    this.spawnColumns.forEach((column, index) => {
      this.spawnColumns[index] = allBalls.splice(0, column.length);
    });

    this.updateColumnVisuals();
  }

  powerupPickAny() {
    if (this.isPickAnyActive) return;
    this.isPickAnyActive = true;
    this.scene.scrollGameToColumns(this.updateColumnVisuals);
  }

  // ---------------------------------------------------------------------------
  // REVIVE GAMEPLAY
  // ---------------------------------------------------------------------------
  reviveGameplay() {
    // Return all balls from slots back to their columns
    this.slots.forEach((ball, index) => {
      if (!ball) return;
      this.slots[index] = null;
      const columnIndex = index % this.spawnColumns.length;
      this.spawnColumns[columnIndex].unshift(ball);
      ball.setInteractiveState(false);
    });

    // Collect active balls and reset them
    const previousActiveBalls = [...this.activeBalls];
    this.activeBalls = [];

    previousActiveBalls.forEach((ball, index) => {
      ball.isMoving = false;
      ball.isFlying = false;
      ball.updateFrame();
      ball.string.setVisible(false);
      ball.lifeText.setVisible(true);
      this.scene.tweens.killTweensOf(ball);

      if (index < this.slotCount) {
        const emptySlotIndex = this.slots.indexOf(null);
        if (emptySlotIndex !== -1) {
          this.slots[emptySlotIndex] = ball;
          this.add(ball);
          ball.setInteractiveState(false);
          this.scene.tweens.add({
            targets: ball,
            x: this.slotPositions[emptySlotIndex].x,
            y: this.slotPositions[emptySlotIndex].y,
            duration: 300,
            ease: "Cubic.easeOut",
            onComplete: () => this.refreshUI(),
          });
        } else {
          // No empty slot, return to column
          const columnIndex = index % this.spawnColumns.length;
          this.spawnColumns[columnIndex].unshift(ball);
        }
      } else {
        const columnIndex = index % this.spawnColumns.length;
        this.spawnColumns[columnIndex].unshift(ball);
      }
    });

    this.refreshUI();
  }

  // ---------------------------------------------------------------------------
  // LEVEL LOADING
  // ---------------------------------------------------------------------------
  loadLevel(levelConfig) {
    this.activeBallLimit = DEFAULT_BALL_LIMIT;
    this.lastClickTime = Date.now();

    // Clear existing objects
    this.activeBalls.forEach((ball) => ball.destroy());
    this.spawnColumns.forEach((column) =>
      column.forEach((ball) => ball.destroy()),
    );
    this.slots.forEach((ball) => ball?.destroy?.());
    this.activeBalls = [];
    this.containerGrid?.destroy();

    // Setup new level data
    this.slotCount = levelConfig.queue.temporary_containers || 5;
    this.slots = Array(this.slotCount).fill(null);

    const gridData = levelConfig.yarn_loops_grid;
    this.columnQueues = gridData.columns
      .slice(0, gridData.active_column_count)
      .map((columnEntries) =>
        columnEntries.map((entry) => {
          const loopId = `loop_${Math.random().toString(36).substr(2, 9)}`;
          this.loopDefs[loopId] = {
            id: loopId,
            tint: this.paletteMap[entry.palette_index],
            life: entry.size,
          };
          return loopId;
        }),
      );

    this.spawnColumns = this.columnQueues.map(() => []);

    this.containerGrid = new ContainerGrid(
      this.scene,
      levelConfig,
      this.paletteMap,
    );
    this.add(this.containerGrid);

    this.setupCoordinates(levelConfig);
    this.drawSlotVisuals();
    this.refillColumns();
  }

  setupCoordinates(levelConfig) {
    const gridHalfWidth = (5 * levelConfig.level_grid_image.width) / 2;

    this.spawnYStart = gridHalfWidth + 350;
    this.slotY = gridHalfWidth + 230;
    this.slotXStart = -(90 * (this.slotCount - 1)) / 2;

    this.slotPositions = Array.from({ length: this.slotCount }, (_, i) => ({
      x: this.slotXStart + 90 * i,
      y: this.slotY,
    }));

    const columnXStart = -(90 * (this.columnQueues.length - 1)) / 2;
    this.columnX = this.columnQueues.map((_, i) => columnXStart + 90 * i);

    const pathWidth = gridHalfWidth + 169;
    const pathHeight = gridHalfWidth + 203;
    this.path = [
      { x: -pathWidth + 90, y: pathHeight - 85 },
      { x: pathWidth, y: pathHeight - 85 },
      { x: pathWidth, y: -pathHeight },
      { x: -pathWidth, y: -pathHeight },
      { x: -pathWidth, y: pathHeight - 125 },
    ];

    this.counterText?.destroy();
    this.counterText = new GameText(
      this.scene,
      -250,
      gridHalfWidth + 125,
      "5/5",
      48,
      26,
      "#fdfdfd",
      false,
    );
    this.add(this.counterText);
  }

  drawSlotVisuals() {
    this.slotImages?.forEach((img) => img.destroy());
    this.slotImages = [];

    this.slotPositions.forEach((pos) => {
      const slotImage = new GameImage(
        this.scene,
        pos.x,
        pos.y + 15,
        "policko",
      ).setScale(0.95);
      this.slotImages.push(slotImage);
    });

    this.add(this.slotImages);
  }

  // ---------------------------------------------------------------------------
  // TUTORIAL
  // ---------------------------------------------------------------------------
  tutorialStep(step) {
    if (step > 0 && !this.tutorialHand) {
      this.tutorialHand = this.scene.add
        .sprite(0, 0, "spritesheet")
        .setScale(0.6)
        .setOrigin(0.1, 0.2);
      this.add(this.tutorialHand);

      if (!this.scene.anims.exists("tutorialHand")) {
        this.scene.anims.create({
          key: "tutorialHand",
          frames: [
            { key: "spritesheet", frame: "hand" },
            { key: "spritesheet", frame: "hand_click" },
          ],
          frameRate: 2,
          repeat: -1,
        });
      }

      this.tutorialHand.play("tutorialHand");
    }

    if (this.tutorialHand) this.bringToTop(this.tutorialHand);

    switch (step) {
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
        this.tutorialHand.setVisible(false);
        break;
      case 4:
        this.tutorialHand.setPosition(
          this.slotPositions[0].x,
          this.slotPositions[0].y,
        );
        this.scene.time.delayedCall(250, () => {
          this.tutorialHand.setVisible(true);
        });
        break;
      default:
        this.tutorialHand?.destroy();
        this.tutorialHand = null;
    }
  }

  // ---------------------------------------------------------------------------
  // COUNTER TEXT
  // ---------------------------------------------------------------------------
  updateCounterText() {
    const remaining = this.activeBallLimit - this.activeBalls.length;
    this.counterText.setNewText(`${remaining}/${this.activeBallLimit}`);
    this.counterText.setColor(remaining <= 0 ? "#ff3333" : "#fdfdfd");
  }

  // ---------------------------------------------------------------------------
  // BALL CLICK HANDLING
  // ---------------------------------------------------------------------------
  onBallClicked(ball) {
    // Remove from slot if present
    const slotIndex = this.slots.indexOf(ball);
    if (slotIndex !== -1) {
      this.slots[slotIndex] = null;
    }

    // Tutorial progression
    if (this.tutorialHand) {
      if (slotIndex !== -1) {
        if (this.TUTORIAL_STEP >= 3) this.tutorialStep(0);
      } else {
        if (this.TUTORIAL_STEP < 3) this.tutorialStep(++this.TUTORIAL_STEP);
      }
    }

    // Remove from any spawn column
    this.spawnColumns.forEach((column, colIndex) => {
      const ballIndex = column.indexOf(ball);
      if (ballIndex !== -1) {
        this.spawnColumns[colIndex].splice(ballIndex, 1);
      }
    });

    ball.setInteractiveState(false);

    if (!this.activeBalls.includes(ball)) {
      this.activeBalls.push(ball);
    }

    this.updateCounterText();
  }

  onBallStarted() {
    this.refreshUI();
    if (this.isEndOfLevel()) {
      this.activeBalls.forEach((ball) => {
        ball.moveSpeed = MOVE_SPEED_END;
      });
    }
  }

  // ---------------------------------------------------------------------------
  // END-OF-LEVEL CHECK
  // ---------------------------------------------------------------------------
  isEndOfLevel() {
    const columnBalls = this.spawnColumns.reduce(
      (sum, col) => sum + col.length,
      0,
    );
    const slottedBalls = this.slots.filter((b) => b !== null).length;
    const totalRemaining = columnBalls + slottedBalls + this.activeBalls.length;
    return totalRemaining <= this.slotCount;
  }

  // ---------------------------------------------------------------------------
  // BALL RETURN LOGIC
  // ---------------------------------------------------------------------------
  handleBallReturn(ball, wasSuccessful) {
    const isEndGame = this.isEndOfLevel();

    ball.resetString?.();

    if (wasSuccessful) {
      this.destroyBallWithEffect(ball);
      this.refreshUI();
      return;
    }

    if (isEndGame) {
      this.sendBallOnFinalPath(ball);
      this.refreshUI();
      return;
    }

    this.placeBallInSlotOrLose(ball);
  }

  destroyBallWithEffect(ball) {
    this.activeBalls = this.activeBalls.filter((b) => b !== ball);
    this.bigStarEmitter.explode(
      1,
      ball.getWorldTransformMatrix().tx,
      ball.getWorldTransformMatrix().ty,
    );
    this.particleIndex = 0;
    this.starsEmitter.explode(
      12,
      ball.getWorldTransformMatrix().tx,
      ball.getWorldTransformMatrix().ty,
    );
    ball.destroyAnimation();
  }

  sendBallOnFinalPath(ball) {
    this.add(ball);
    ball.setInteractiveState(false);
    ball.startPath();
  }

  placeBallInSlotOrLose(ball) {
    const emptySlotIndex = this.slots.indexOf(null);

    if (emptySlotIndex === -1) {
      this.scene.gameOver(false);
      return;
    }

    // Tutorial step if needed
    if (CurrentLevel === 1 && this.TUTORIAL_STEP === 3) {
      this.tutorialStep(++this.TUTORIAL_STEP);
    }

    this.activeBalls = this.activeBalls.filter((b) => b !== ball);
    this.slots[emptySlotIndex] = ball;
    this.add(ball);
    ball.setInteractiveState(false);

    this.scene.tweens.add({
      targets: ball,
      x: this.slotPositions[emptySlotIndex].x,
      y: this.slotPositions[emptySlotIndex].y,
      duration: 300,
      ease: "Cubic.easeOut",
      onComplete: () => this.refreshUI(),
    });
  }

  // ---------------------------------------------------------------------------
  // SLOT & COLUMN VISUALS
  // ---------------------------------------------------------------------------
  updateSlotInteractivity() {
    const canInteract = this.activeBalls.length < this.activeBallLimit;
    this.slots.forEach((ball) => {
      ball?.setInteractiveState(canInteract);
    });
  }

  refillColumns() {
    this.columnQueues.forEach((queue, colIndex) => {
      while (queue.length > 0) {
        const loopId = queue.shift();
        const loopDef = this.loopDefs[loopId];
        const ball = new YarnBall(
          this.scene,
          this.columnX[colIndex],
          this.spawnYStart + 500,
          loopDef,
        );
        ball.activate(this.containerGrid, this.path, (b, success) =>
          this.handleBallReturn(b, success),
        );
        this.add(ball);
        this.spawnColumns[colIndex].push(ball);
      }
    });

    this.scene.time.delayedCall(5, () => this.updateColumnVisuals());
  }

  updateColumnVisuals() {
    const canInteract = this.activeBalls.length < this.activeBallLimit;

    this.spawnColumns.forEach((column, colIndex) => {
      column.forEach((ball, rowIndex) => {
        if (ball.isFlying || ball.isMoving) return;

        this.bringToTop(ball);
        const targetX = this.columnX[colIndex];
        const targetY = this.spawnYStart + rowIndex * this.verticalSpacing;

        if (Math.abs(ball.x - targetX) < 1 && Math.abs(ball.y - targetY) < 1) {
          this.setBallInteractivity(ball, rowIndex, canInteract);
        } else {
          this.scene.tweens.killTweensOf(ball);
          ball.setInteractiveState(false);
          this.scene.tweens.add({
            targets: ball,
            x: targetX,
            y: targetY,
            duration: 400,
            ease: "Cubic.easeOut",
            onComplete: () =>
              this.setBallInteractivity(ball, rowIndex, canInteract),
          });
        }
      });
    });

    if (this.tutorialHand) this.bringToTop(this.tutorialHand);
  }

  setBallInteractivity(ball, rowIndex, canInteract) {
    if (ball.isMoving) return;

    if (this.isPickAnyActive) {
      ball.setInteractiveState(canInteract);
    } else {
      ball.setInteractiveState(rowIndex === 0 && canInteract);
    }
  }

  // ---------------------------------------------------------------------------
  // SOUND CONTROL
  // ---------------------------------------------------------------------------
  pauseYarnSounds() {
    this.activeBalls.forEach((ball) => {
      ball.decountSound?.stop();
      ball.decountSound?.destroy();
      ball.decountSound = null;
    });
  }

  updateYarnVolume() {
    this.activeBalls.forEach((ball) => ball.updateDecountSoundVolume());
  }

  hideYarnStrings() {
    this.activeBalls.forEach((ball) => ball.string.setVisible(false));
  }

  // ---------------------------------------------------------------------------
  // MAIN UPDATE LOOP
  // ---------------------------------------------------------------------------
  update(time, delta) {
    if (this.scene.gamePaused) return;

    for (let i = this.activeBalls.length - 1; i >= 0; i--) {
      const ball = this.activeBalls[i];
      if (ball?.active && ball.isMoving) {
        ball.update(delta);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // UI HELPER
  // ---------------------------------------------------------------------------
  refreshUI() {
    this.updateCounterText();
    this.updateColumnVisuals();
    this.updateSlotInteractivity();
  }
}

src.register("features.gameplay.DEFAULT_BALL_LIMIT", DEFAULT_BALL_LIMIT);
src.register("features.gameplay.ContainerGame", ContainerGame);
src.expose({ DEFAULT_BALL_LIMIT, ContainerGame });

export { DEFAULT_BALL_LIMIT, ContainerGame };
