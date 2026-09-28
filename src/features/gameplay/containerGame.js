// Constants extracted for readability and maintainability
const DEFAULT_BALL_LIMIT = 5;
const VERTICAL_SPACING = 95;
const SLOT_HORIZONTAL_GAP = 90;
const SPAWN_COLUMN_Y = 430;
const SLOT_Y = 310;
const PATH_EDGE_X = 249;
const PATH_EDGE_Y = 283;
const COUNTER_TEXT_Y = 199;
const TWEEN_DURATION = 300;
const COLUMN_ANIM_DURATION = 400;
const STARS_EXPLODE_COUNT = 12;
const BIG_STAR_EXPLODE_COUNT = 1;
const TUTORIAL_HAND_SCALE = 0.6;
const TUTORIAL_FRAME_RATE = 2;
const COUNTER_TEXT_X = -250;
const CONVEYOR_ARROW_ATLAS = "popup-sprite";
const CONVEYOR_ARROW_FRAME = "path_arrow";
const CONVEYOR_ARROW_SPACING = 150;
const CONVEYOR_ARROW_SPEED = 95;
const CONVEYOR_ARROW_FADE_DISTANCE = 48;
const CONVEYOR_ARROW_FADE_OUT_END_OFFSET = CONVEYOR_ARROW_FADE_DISTANCE / 2;
const CONVEYOR_ARROW_MAX_ALPHA = 0.2;
const CONVEYOR_ARROW_SCALE = 0.72;
const CONVEYOR_ARROW_ROTATION_OFFSET = Math.PI / 2;
const CONVEYOR_CORNER_RADIUS = 75;
const CONVEYOR_CORNER_STEPS = 15;

class ContainerGame extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene
   * @param {Object} paletteConfig - External yarn palette configuration
   */
  constructor(scene, paletteConfig) {
    super(scene, 0, 0);
    this.scene = scene;
    this.paletteMap = this.parsePaletteConfig(paletteConfig);

    // Game state
    this.scrolledDown = false;
    this.activeBallLimit = DEFAULT_BALL_LIMIT;
    this.activeBalls = [];
    this.spawnColumns = [];
    this.columnQueues = [];
    this.loopDefs = {};
    this.verticalSpacing = VERTICAL_SPACING;
    this.TUTORIAL_STEP = 0;
    this.isPickAnyActive = false;
    this.slotCount = 0;
    this.slots = [];
    this.conveyorArrows = [];
    this.conveyorArrowSegments = [];
    this.conveyorArrowDistance = 0;
    this.conveyorArrowPathLength = 0;
    this.conveyorArrowSpacing = CONVEYOR_ARROW_SPACING;

    // Particle effects
    this._setupParticles(scene);

    // Register update loop
    this.scene.events.on("update", this.update, this);
    scene.add.existing(this);
  }

  // ------------------------------------------------------------
  // Particle emitters setup
  // ------------------------------------------------------------
  _setupParticles(scene) {
    const particles = scene.add.particles("spritesheet").setDepth(999);
    this.particleIndex = 0;

    this.starsEmitter = particles.createEmitter({
      frame: "star1",
      frequency: -1,
      lifespan: 500,
      gravityY: 100,
      speedX: {
        onEmit: (particle) => {
          const speed = Phaser.Math.Between(100, 160);
          const baseAngle =
            (this.particleIndex / STARS_EXPLODE_COUNT) * Math.PI * 2;
          const angleJitter = Phaser.Math.FloatBetween(-0.26, 0.26);
          const angle = baseAngle + angleJitter;
          particle.customAngle = angle;
          return Math.cos(angle) * speed;
        },
      },
      speedY: {
        onEmit: (particle) => {
          const speed = Phaser.Math.Between(100, 160);
          const angle =
            particle.customAngle !== undefined
              ? particle.customAngle
              : (this.particleIndex / STARS_EXPLODE_COUNT) * Math.PI * 2;
          this.particleIndex++;
          return Math.sin(angle) * speed;
        },
      },
      scale: {
        onEmit: () => 0.2,
        onUpdate: (particle, key, t, lifeProgress) => {
          if (lifeProgress < 0.4) {
            return Phaser.Math.Linear(0.2, 0.5, lifeProgress / 0.4);
          } else {
            return Phaser.Math.Linear(0.5, 0, (lifeProgress - 0.4) / 0.6);
          }
        },
      },
      rotate: { start: 0, end: Phaser.Math.Between(-360, 360) },
    });

    this.bigStarEmitter = particles.createEmitter({
      frame: "star2",
      frequency: -1,
      lifespan: 600,
      scale: {
        onEmit: () => 0,
        onUpdate: (particle, key, t, lifeProgress) => {
          if (lifeProgress < 0.5) {
            return Phaser.Math.Linear(0, 1.25, lifeProgress / 0.5);
          } else {
            return Phaser.Math.Linear(1.25, 0, (lifeProgress - 0.5) / 0.5);
          }
        },
      },
      rotate: { start: 0, end: Phaser.Math.Between(-30, 30) },
    });
  }

  // ------------------------------------------------------------
  // Power‑ups
  // ------------------------------------------------------------
  powerupIncreaseLimit() {
    this.activeBallLimit += 1;
    this.updateCounterText();
    this.updateColumnVisuals();
    this.updateSlotInteractivity();

    const isTweenPlaying = this.limitTween?.progress < 1;
    if (isTweenPlaying) {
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
    // Flatten all pending balls
    let allPending = [];
    this.spawnColumns.forEach((column) => allPending.push(...column));
    Phaser.Utils.Array.Shuffle(allPending);

    // Redistribute among columns preserving column lengths
    this.spawnColumns.forEach((column, idx) => {
      this.spawnColumns[idx] = allPending.splice(0, column.length);
    });
    this.updateColumnVisuals();
  }

  powerupPickAny() {
    if (this.isPickAnyActive) return;
    this.isPickAnyActive = true;
    this.scene.scrollGameToColumns(() => this.updateColumnVisuals());
  }

  // ------------------------------------------------------------
  // Revive mechanic
  // ------------------------------------------------------------
  reviveGameplay() {
    // Return balls from slots back to columns
    for (let i = 0; i < this.slots.length; i++) {
      const ball = this.slots[i];
      if (ball) {
        this.slots[i] = null;
        this.spawnColumns[i % this.spawnColumns.length].unshift(ball);
        ball.setInteractiveState(false);
      }
    }

    // Move active balls back to columns or slots
    const ballsToReposition = [...this.activeBalls];
    this.activeBalls = [];

    ballsToReposition.forEach((ball, index) => {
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
            duration: TWEEN_DURATION,
            ease: "Cubic.easeOut",
            onComplete: () => {
              this.updateColumnVisuals();
              this.updateSlotInteractivity();
            },
          });
        } else {
          this.spawnColumns[index % this.spawnColumns.length].unshift(ball);
        }
      } else {
        this.spawnColumns[index % this.spawnColumns.length].unshift(ball);
      }
    });

    this.updateCounterText();
    this.updateColumnVisuals();
    this.updateSlotInteractivity();
  }

  // ------------------------------------------------------------
  // Level loading
  // ------------------------------------------------------------
  loadLevel(levelData, levelIndex) {
    this.activeBallLimit = DEFAULT_BALL_LIMIT;
    this.lastClickTime = Date.now();

    // Destroy existing objects
    this.activeBalls.forEach((ball) => ball.destroy());
    this.spawnColumns.forEach((column) =>
      column.forEach((ball) => ball.destroy()),
    );
    this.slots.forEach((slot) => slot?.destroy?.());

    this.activeBalls = [];
    this.loopDefs = {};
    if (this.containerGrid) this.containerGrid.destroy();
    this.destroyConveyorArrows();

    // Setup new level
    this.slotCount = levelData.queue.temporary_containers ?? 5;
    this.slots = Array(this.slotCount).fill(null);

    const gridData = levelData.yarn_loops_grid;
    this.columnQueues = gridData.columns
      .slice(0, gridData.active_column_count)
      .map((column) =>
        column.map((cell) => {
          const paletteIndex = cell.palette_index;
          const tint = this.paletteMap[paletteIndex];
          if (tint === undefined) {
            const message =
              `Yarn loop in level index ${levelIndex ?? "unknown"} ` +
              `references missing palette index ${paletteIndex}.`;
            console.error(message);
            throw new Error(message);
          }
          const loopId = `loop_${Math.random().toString(36).substr(2, 9)}`;
          this.loopDefs[loopId] = {
            id: loopId,
            tint,
            life: cell.size,
          };
          return loopId;
        }),
      );

    this.spawnColumns = this.columnQueues.map(() => []);

    this.containerGrid = new ContainerGrid(
      this.scene,
      levelData,
      this.paletteMap,
      levelIndex,
    );
    this.add(this.containerGrid);

    this.setupCoordinates();
    this.createConveyorArrows();
    this.drawSlotVisuals();
    this.updateCounterText();
    this.refillColumns();
  }

  parsePaletteConfig(paletteConfig) {
    if (!Array.isArray(paletteConfig?.entries)) {
      throw new Error("External yarn palette must contain an entries array.");
    }

    const paletteMap = Object.create(null);

    paletteConfig.entries.forEach((entry, entryIndex) => {
      const index = Number.isInteger(entry.index)
        ? entry.index
        : Number.isInteger(entry.id)
          ? entry.id
          : entryIndex;
      const hexColor = entry.hex;

      if (index < 0 || typeof hexColor !== "string") {
        throw new Error(`Invalid external palette entry at index ${entryIndex}.`);
      }

      let hex = hexColor.trim().replace(/^#/, "");
      if (hex.length === 3 || hex.length === 4) {
        hex = hex
          .slice(0, 3)
          .split("")
          .map((digit) => digit + digit)
          .join("");
      } else if (hex.length === 8) {
        // Palette colors may be RRGGBBAA. Phaser tint values contain RGB only.
        hex = hex.slice(0, 6);
      }

      if (!/^[0-9a-f]{6}$/i.test(hex)) {
        throw new Error(`Invalid palette color at index ${index}: ${hexColor}`);
      }

      paletteMap[index] = Number.parseInt(hex, 16);
    });

    return paletteMap;
  }

  setupCoordinates() {
    this.spawnYStart = SPAWN_COLUMN_Y;
    this.slotY = SLOT_Y;
    this.slotXStart = (-SLOT_HORIZONTAL_GAP * (this.slotCount - 1)) / 2;
    this.slotPositions = Array.from({ length: this.slotCount }, (_, i) => ({
      x: this.slotXStart + SLOT_HORIZONTAL_GAP * i,
      y: this.slotY,
    }));

    const columnXStart =
      (-SLOT_HORIZONTAL_GAP * (this.columnQueues.length - 1)) / 2;
    this.columnX = this.columnQueues.map(
      (_, i) => columnXStart + SLOT_HORIZONTAL_GAP * i,
    );

    this.path = [
      { x: -PATH_EDGE_X + SLOT_HORIZONTAL_GAP, y: PATH_EDGE_Y - 85 },
      { x: PATH_EDGE_X, y: PATH_EDGE_Y - 85 },
      { x: PATH_EDGE_X, y: -PATH_EDGE_Y },
      { x: -PATH_EDGE_X, y: -PATH_EDGE_Y },
      { x: -PATH_EDGE_X, y: PATH_EDGE_Y - 125 },
    ];

    // Counter text
    if (this.counterText) this.counterText.destroy();
    this.counterText = new GameText(
      this.scene,
      COUNTER_TEXT_X + 3,
      COUNTER_TEXT_Y,
      "5/5",
      48,
      26,
      "#fdfdfd",
      false,
    );
    this.counterText.setAngle(-15);
    this.counterText.setStroke("#161212", 4);
    this.add(this.counterText);
  }

  // ------------------------------------------------------------
  // Conveyor path arrows
  // ------------------------------------------------------------
  createConveyorArrows() {
    this.destroyConveyorArrows();

    if (!this.scene || !this.path?.length) return;

    // 1. Generate a smooth path with rounded corners
    const smoothPath = this.getRoundedPath(this.path, CONVEYOR_CORNER_RADIUS);

    // 2. Feed the new smoothed path into the segment builder
    this.conveyorArrowSegments = this.buildConveyorArrowSegments(smoothPath);
    this.conveyorArrowPathLength = this.conveyorArrowSegments.reduce(
      (sum, segment) => sum + segment.length,
      0,
    );

    if (this.conveyorArrowPathLength <= 0) return;

    const arrowCount = Math.max(
      4,
      Math.floor(this.conveyorArrowPathLength / CONVEYOR_ARROW_SPACING),
    );
    this.conveyorArrowSpacing = this.conveyorArrowPathLength / arrowCount;
    this.conveyorArrowDistance = 0;

    this.conveyorArrowContainer = new Phaser.GameObjects.Container(
      this.scene,
      0,
      0,
    );
    this.conveyorArrowContainer.exclusive = false;
    this.add(this.conveyorArrowContainer);

    for (let i = 0; i < arrowCount; i++) {
      const arrow = new Phaser.GameObjects.Image(
        this.scene,
        0,
        0,
        CONVEYOR_ARROW_ATLAS,
        CONVEYOR_ARROW_FRAME,
      )
        .setScale(CONVEYOR_ARROW_SCALE)
        .setAlpha(0)
        .setVisible(false);
      arrow.baseDistance = i * this.conveyorArrowSpacing;
      this.conveyorArrowContainer.add(arrow);
      this.conveyorArrows.push(arrow);
    }

    this.updateConveyorArrows(0);
  }

  // ------------------------------------------------------------
  // Path Smoothing Helper
  // ------------------------------------------------------------
  getRoundedPath(points, radius) {
    if (!points || points.length < 3) return points;

    const result = [];
    result.push(points[0]);

    for (let i = 1; i < points.length - 1; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const next = points[i + 1];

      // Vectors from current point to previous and next points
      const dx1 = prev.x - curr.x;
      const dy1 = prev.y - curr.y;
      const len1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);

      const dx2 = next.x - curr.x;
      const dy2 = next.y - curr.y;
      const len2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

      // Failsafe for overlapping points
      if (len1 === 0 || len2 === 0) {
        result.push(curr);
        continue;
      }

      const nx1 = dx1 / len1;
      const ny1 = dy1 / len1;
      const nx2 = dx2 / len2;
      const ny2 = dy2 / len2;

      // Ensure the radius doesn't exceed half the length of the shortest segment
      const actualRadius = Math.min(radius, len1 / 2, len2 / 2);

      // Calculate control points for the curve
      const startCurve = {
        x: curr.x + nx1 * actualRadius,
        y: curr.y + ny1 * actualRadius,
      };
      const endCurve = {
        x: curr.x + nx2 * actualRadius,
        y: curr.y + ny2 * actualRadius,
      };

      // Quadratic Bezier interpolation for a smooth rounded corner
      for (let j = 0; j <= CONVEYOR_CORNER_STEPS; j++) {
        const t = j / CONVEYOR_CORNER_STEPS;
        const u = 1 - t;

        const x =
          u * u * startCurve.x + 2 * u * t * curr.x + t * t * endCurve.x;
        const y =
          u * u * startCurve.y + 2 * u * t * curr.y + t * t * endCurve.y;

        result.push({ x, y });
      }
    }

    result.push(points[points.length - 1]);
    return result;
  }

  buildConveyorArrowSegments(path) {
    if (!path || path.length < 2) return [];

    const segments = [];
    for (let i = 0; i < path.length - 1; i++) {
      const start = path[i];
      const end = path[i + 1];
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const length = Math.sqrt(dx * dx + dy * dy);

      if (length <= 0) continue;

      segments.push({
        start,
        end,
        length,
        rotation: Math.atan2(dy, dx) + CONVEYOR_ARROW_ROTATION_OFFSET,
      });
    }

    return segments;
  }

  updateConveyorArrows(delta) {
    if (
      !this.conveyorArrowContainer?.scene ||
      !this.conveyorArrows.length ||
      this.conveyorArrowPathLength <= 0
    ) {
      return;
    }

    this.conveyorArrowDistance =
      (this.conveyorArrowDistance + (CONVEYOR_ARROW_SPEED * delta) / 1000) %
      this.conveyorArrowPathLength;

    this.conveyorArrows.forEach((arrow) => {
      if (!arrow?.scene) return;

      const distance =
        (this.conveyorArrowDistance + arrow.baseDistance) %
        this.conveyorArrowPathLength;
      const pathData = this.getConveyorArrowPathPoint(distance);

      if (!pathData) {
        arrow.setVisible(false);
        return;
      }

      const remainingDistance = this.conveyorArrowPathLength - distance;

      const fadeInProgress = Phaser.Math.Clamp(
        distance / CONVEYOR_ARROW_FADE_DISTANCE,
        0,
        1,
      );

      const fadeOutProgress = Phaser.Math.Clamp(
        (remainingDistance - CONVEYOR_ARROW_FADE_OUT_END_OFFSET) /
          (CONVEYOR_ARROW_FADE_DISTANCE - CONVEYOR_ARROW_FADE_OUT_END_OFFSET),
        0,
        1,
      );

      const fadeInAlpha =
        fadeInProgress * fadeInProgress * (3 - 2 * fadeInProgress);

      const fadeOutAlpha =
        fadeOutProgress * fadeOutProgress * (3 - 2 * fadeOutProgress);

      const alpha =
        Math.min(fadeInAlpha, fadeOutAlpha) * CONVEYOR_ARROW_MAX_ALPHA;

      arrow
        .setPosition(pathData.x, pathData.y)
        .setRotation(pathData.rotation)
        .setAlpha(alpha)
        .setVisible(alpha > 0.001);
    });
  }

  getConveyorArrowPathPoint(distance) {
    let remainingDistance = distance;

    for (let i = 0; i < this.conveyorArrowSegments.length; i++) {
      const segment = this.conveyorArrowSegments[i];
      const isLastSegment = i === this.conveyorArrowSegments.length - 1;
      if (remainingDistance <= segment.length || isLastSegment) {
        const progress = Phaser.Math.Clamp(
          remainingDistance / segment.length,
          0,
          1,
        );

        return {
          x: Phaser.Math.Linear(segment.start.x, segment.end.x, progress),
          y: Phaser.Math.Linear(segment.start.y, segment.end.y, progress),
          rotation: segment.rotation,
        };
      }

      remainingDistance -= segment.length;
    }

    return null;
  }

  destroyConveyorArrows() {
    const arrowContainer = this.conveyorArrowContainer;
    const arrows = this.conveyorArrows;

    this.conveyorArrowContainer = null;
    this.conveyorArrows = [];

    arrows.forEach((arrow) => {
      if (!arrow?.scene) return;

      this.scene?.tweens?.killTweensOf(arrow);
      arrow.destroy();
    });

    if (arrowContainer?.scene) {
      if (arrowContainer.parentContainer) {
        arrowContainer.parentContainer.remove(arrowContainer, false);
      }

      arrowContainer.removeAll(false);
      arrowContainer.destroy(false);
    }

    this.conveyorArrowSegments = [];
    this.conveyorArrowDistance = 0;
    this.conveyorArrowPathLength = 0;
    this.conveyorArrowSpacing = CONVEYOR_ARROW_SPACING;
  }

  drawSlotVisuals() {
    if (this.slotImages?.length) {
      this.slotImages.forEach((img) => img.destroy());
    }
    this.slotImages = this.slotPositions.map(
      (pos) =>
        new GameImage(
          this.scene,
          pos.x,
          pos.y + 15,
          "policko",
          0.9,
          "game-hud-sprite",
        ),
    );
    this.add(this.slotImages);
  }

  // ------------------------------------------------------------
  // Tutorial hand
  // ------------------------------------------------------------
  getTutorialBall(preferredColumnIndex) {
    const canTarget = (ball) =>
      ball?.scene && !ball.isFlying && !ball.isMoving;
    const preferredBall = this.spawnColumns[preferredColumnIndex]?.[0];

    if (canTarget(preferredBall)) return preferredBall;

    for (const column of this.spawnColumns) {
      const frontBall = column?.[0];
      if (canTarget(frontBall)) return frontBall;
    }

    // When the clicked ball is still at the front of the only column, target
    // the ball that will become available as soon as it is removed.
    return this.spawnColumns
      .flat()
      .find((ball) => canTarget(ball)) ?? null;
  }

  pointTutorialHandAtBall(preferredColumnIndex) {
    const ball = this.getTutorialBall(preferredColumnIndex);

    if (!ball || !this.tutorialHand) {
      this.tutorialHand?.setVisible(false);
      return;
    }

    this.tutorialHand.setVisible(true);
    this.tutorialHand.setPosition(ball.x, ball.y);
  }

  tutorialStep(step) {
    if (step > 0 && !this.tutorialHand) {
      // The container controls the tutorial hand's target position.
      this.tutorialHand = this.scene.add.container(0, 0);
      this.add(this.tutorialHand);

      // Only one sprite frame is used.
      this.tutorialHandSprite = this.scene.add
        .image(0, 0, "game-hud-sprite", "hand")
        .setScale(TUTORIAL_HAND_SCALE)
        .setOrigin(0.1, 0.2);

      this.tutorialHand.add(this.tutorialHandSprite);

      const normalScale = TUTORIAL_HAND_SCALE;
      const pressedScaleX = normalScale * 0.96;
      const pressedScaleY = normalScale * 0.88;

      // Animate the image locally so the container can still be repositioned.
      this.tutorialHandTween = this.scene.tweens.add({
        targets: this.tutorialHandSprite,

        scaleX: pressedScaleX,
        scaleY: pressedScaleY,
        angle: 2,

        duration: 180,
        ease: "Sine.easeInOut",

        yoyo: true,
        repeat: -1,

        hold: 100,
        repeatDelay: 250,
      });
    }

    if (this.tutorialHand) {
      this.bringToTop(this.tutorialHand);
    }

    switch (step) {
      case 1:
        this.pointTutorialHandAtBall(0);
        break;

      case 2:
        this.pointTutorialHandAtBall(2);
        break;

      case 3:
        this.tutorialHand.setVisible(false);
        break;

      case 4:
        this.tutorialHand.setVisible(false);
        this.tutorialHand.setPosition(
          this.slotPositions[0].x,
          this.slotPositions[0].y,
        );

        if (this.tutorialHandShowTimer) {
          this.tutorialHandShowTimer.remove();
        }

        this.tutorialHandShowTimer = this.scene.time.delayedCall(250, () => {
          if (this.tutorialHand?.active) {
            this.tutorialHand.setVisible(true);
          }

          this.tutorialHandShowTimer = null;
        });
        break;

      default:
        if (this.tutorialHandShowTimer) {
          this.tutorialHandShowTimer.remove();
          this.tutorialHandShowTimer = null;
        }

        if (this.tutorialHandTween) {
          this.tutorialHandTween.stop();
          this.tutorialHandTween = null;
        }

        if (this.tutorialHand) {
          const tutorialHand = this.tutorialHand;

          // Clear references before destruction to prevent repeated cleanup.
          this.tutorialHand = null;
          this.tutorialHandSprite = null;

          if (tutorialHand.parentContainer === this) {
            // Safely remove it from ContainerGame, then destroy it.
            this.remove(tutorialHand, true);
          } else if (tutorialHand.scene) {
            tutorialHand.destroy();
          }
        }

        break;
    }
  }

  // ------------------------------------------------------------
  // UI & state updates
  // ------------------------------------------------------------
  updateCounterText() {
    const remaining = this.activeBallLimit - this.activeBalls.length;
    this.counterText.setNewText(`${remaining}/${this.activeBallLimit}`);
    this.counterText.setColor(remaining <= 0 ? "#ff3333" : "#fdfdfd");
  }

  onBallClicked(ball) {
    // Remove from slot if present
    const slotIndex = this.slots.indexOf(ball);
    if (slotIndex !== -1) this.slots[slotIndex] = null;

    // Tutorial progression
    if (this.tutorialHand) {
      if (slotIndex !== -1) {
        if (this.TUTORIAL_STEP >= 3) this.tutorialStep(0);
      } else {
        if (this.TUTORIAL_STEP < 3) this.tutorialStep(++this.TUTORIAL_STEP);
      }
    }

    // Remove from spawn column
    this.spawnColumns.forEach((column, colIdx) => {
      const index = column.indexOf(ball);
      if (index !== -1) this.spawnColumns[colIdx].splice(index, 1);
    });

    ball.setInteractiveState(false);
    if (!this.activeBalls.includes(ball)) {
      this.activeBalls.push(ball);
    }
    this.updateCounterText();
  }

  onBallStarted() {
    this.updateColumnVisuals();
    this.updateSlotInteractivity();
    if (this.isEndOfLevel()) {
      this.activeBalls.forEach((ball) => {
        ball.moveSpeed = MOVE_SPEED_END; // global constant defined elsewhere
      });
    }
  }

  isEndOfLevel() {
    const ballsInColumns = this.spawnColumns.reduce(
      (sum, col) => sum + col.length,
      0,
    );
    const ballsInSlots = this.slots.filter((slot) => slot !== null).length;
    const totalBalls = ballsInColumns + ballsInSlots + this.activeBalls.length;
    return totalBalls <= this.slotCount;
  }

  handleBallReturn(ball, wasDestroyed) {
    const endOfLevel = this.isEndOfLevel();

    if (ball.resetString) ball.resetString();

    if (wasDestroyed) {
      // Ball destroyed (e.g., matched)
      this.activeBalls = this.activeBalls.filter((b) => b !== ball);
      this.bigStarEmitter.explode(
        BIG_STAR_EXPLODE_COUNT,
        ball.getWorldTransformMatrix().tx,
        ball.getWorldTransformMatrix().ty,
      );
      this.particleIndex = 0;
      this.starsEmitter.explode(
        STARS_EXPLODE_COUNT,
        ball.getWorldTransformMatrix().tx,
        ball.getWorldTransformMatrix().ty,
      );
      ball.destroyAnimation();
    } else if (endOfLevel) {
      // No more moves – send ball on victory path
      this.add(ball);
      ball.setInteractiveState(false);
      ball.startPath();
    } else {
      // Place ball into an empty slot or game over
      const emptySlotIndex = this.slots.indexOf(null);
      if (emptySlotIndex === -1) {
        this.scene.gameOver(false);
        return;
      }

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
        duration: TWEEN_DURATION,
        ease: "Cubic.easeOut",
        onComplete: () => {
          this.updateCounterText();
          this.updateColumnVisuals();
          this.updateSlotInteractivity();
        },
      });
    }

    this.updateCounterText();
    this.updateColumnVisuals();
    this.updateSlotInteractivity();
  }

  updateSlotInteractivity() {
    const canInteract = this.activeBalls.length < this.activeBallLimit;
    this.slots.forEach((slot) => {
      if (slot) slot.setInteractiveState(canInteract);
    });
  }

  // ------------------------------------------------------------
  // Column & ball spawning
  // ------------------------------------------------------------
  refillColumns() {
    this.columnQueues.forEach((queue, colIdx) => {
      while (queue.length > 0) {
        const loopId = queue.shift();
        const loopDef = this.loopDefs[loopId];
        const newBall = new YarnBall(
          this.scene,
          this.columnX[colIdx],
          this.spawnYStart + 500,
          loopDef,
        );
        newBall.activate(this.containerGrid, this.path, (ball, success) =>
          this.handleBallReturn(ball, success),
        );
        this.add(newBall);
        this.spawnColumns[colIdx].push(newBall);
      }
    });

    // Delay to allow Phaser to register objects before visual update
    this.scene.time.delayedCall(5, () => this.updateColumnVisuals());
  }

  updateColumnVisuals() {
    const canSpawnInteract = this.activeBalls.length < this.activeBallLimit;

    this.spawnColumns.forEach((column, colIdx) => {
      column.forEach((ball, posInCol) => {
        if (ball.isFlying || ball.isMoving) return;

        this.bringToTop(ball);
        const targetX = this.columnX[colIdx];
        const targetY = this.spawnYStart + posInCol * this.verticalSpacing;

        const isAtTarget =
          Math.abs(ball.x - targetX) < 1 && Math.abs(ball.y - targetY) < 1;

        if (isAtTarget) {
          this._setBallInteractivity(ball, posInCol, canSpawnInteract);
        } else {
          this.scene.tweens.killTweensOf(ball);
          ball.setInteractiveState(false);
          this.scene.tweens.add({
            targets: ball,
            x: targetX,
            y: targetY,
            duration: COLUMN_ANIM_DURATION,
            ease: "Cubic.easeOut",
            onComplete: () => {
              this._setBallInteractivity(ball, posInCol, canSpawnInteract);
            },
          });
        }
      });
    });

    if (this.tutorialHand) this.bringToTop(this.tutorialHand);
  }

  _setBallInteractivity(ball, positionInColumn, canInteract) {
    if (ball.isMoving) return;
    if (this.isPickAnyActive) {
      ball.setInteractiveState(canInteract);
    } else {
      ball.setInteractiveState(positionInColumn === 0 && canInteract);
    }
  }

  // ------------------------------------------------------------
  // Sound controls
  // ------------------------------------------------------------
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

  // ------------------------------------------------------------
  // Main update loop
  // ------------------------------------------------------------
  update(time, delta) {
    if (this.scene.gamePaused) return;
    this.updateConveyorArrows(delta);

    for (let i = this.activeBalls.length - 1; i >= 0; i--) {
      const ball = this.activeBalls[i];
      if (ball?.active && ball.isMoving) {
        ball.update(delta);
      }
    }
  }

  destroy(fromScene) {
    this.scene?.events?.off("update", this.update, this);
    this.destroyConveyorArrows();
    super.destroy(fromScene);
  }
}

// Register and expose
src.register("features.gameplay.DEFAULT_BALL_LIMIT", DEFAULT_BALL_LIMIT);
src.register("features.gameplay.ContainerGame", ContainerGame);
src.expose({ DEFAULT_BALL_LIMIT, ContainerGame });

export { DEFAULT_BALL_LIMIT, ContainerGame };
