import RexNinePatch from "phaser3-rex-plugins/plugins/ninepatch.js";
// Constants
const GAME_GRID_OFFSET = 120;
const DEFAULT_COLUMN_OFFSET = 120;
const MAX_COINS = 12;
const COIN_ANIM_STEP_DIVISOR = 8; // used in rewardSequence
const COIN_START_SCALE = 0.5;
const POWER_UP_COUNT = 3;
const PICK_ANY_Y_OFFSET = -356; // vertical offset from center
const TAB_Y_OFFSET = -350;
const LEVEL_START_ENTER_DURATION = 450;
const LEVEL_START_HOLD_DURATION = 1000;
const LEVEL_START_EXIT_DURATION = 650;
const LEVEL_START_OFFSCREEN_PADDING = 120;
const DEBUG_CONTAINER_KEYS = [
  "ContainerKeepPlaying",
  "ContainerOutOfSpace",
  "ContainerSettings",
  "ContainerGameOver",
  "ContainerWellDone",
  "ContainerShop",
];
const DEBUG_CONTAINER_PROPERTY_BY_KEY = {
  ContainerKeepPlaying: "containerKeepPlaying",
  ContainerOutOfSpace: "containerOutOfSpace",
  ContainerSettings: "containerSettings",
  ContainerGameOver: "containerGameOver",
  ContainerWellDone: "containerWellDone",
  ContainerShop: "containerShop",
};

// Global mutable variable (exported)
let GAME_COLUMN_OFFSET = DEFAULT_COLUMN_OFFSET;

class SceneGame extends Phaser.Scene {
  constructor() {
    super({ key: "SceneGame" });
    SceneGame.instance = this;
  }

  create() {
    this.PAUSED = false;
    this.IS_AD_VISIBLE = false;
    this._setupExternalCallbacks();
    this._setupFocusHandlers();
    this._setupDebugLevelControls();
    this.ACTIVE_GAME_TEXTS = [];
    this.gamePaused = false;
    this._createAnimations();
    this._initializeUI();
    this._setupDebugContainerConsole();
    this.scale.on("resize", this.resize, this);
    this.events.once("shutdown", this.shutdown, this);
    this.scale.refresh();
    this.levelsData = this.cache.json.get("levels");
    playMusic(this, "music");
    this.loadLevel(true);
  }

  // --------------------------------------------------------------------------
  // External API bridges
  // --------------------------------------------------------------------------
  _setupExternalCallbacks() {
    helper.game.pauseGame = this.onGamePauseAD.bind(this);
    helper.game.resumeGame = this.onGameResumeAD.bind(this);
    helper.game.setInput = (enable) => {
      game.input.enabled = enable;
    };
    helper.game.setMute = (mute) => {
      SceneGame.instance.sound.mute = mute;
      if (PLAYING_MUSIC) PLAYING_MUSIC.setMute(mute);
    };
    helper.game.isTutorialDone = () => {
      return CurrentLevel > TUTORIAL_LEVEL_GAMEPLAY;
    };
  }

  _setupFocusHandlers() {
    const events = this.game.events;
    events.addListener(Phaser.Core.Events.FOCUS, this.onGameResume, this);
    events.addListener(Phaser.Core.Events.VISIBLE, this.onGameResume, this);
    events.addListener(Phaser.Core.Events.HIDDEN, this.onGamePause, this);
    events.addListener(Phaser.Core.Events.BLUR, this.onGamePause, this);
  }

  _setupDebugLevelControls() {
    if (!gameConfig.debugVersion || !this.input?.keyboard) return;

    this.debugLevelKeyHandler = (event) => {
      if (event.repeat) return;

      const key = event.code || event.key;
      if (key === "ArrowLeft" || key === "Left") {
        event.preventDefault();
        this.switchDebugLevel(-1);
      } else if (key === "ArrowRight" || key === "Right") {
        event.preventDefault();
        this.switchDebugLevel(1);
      }
    };

    this.input.keyboard.on("keydown", this.debugLevelKeyHandler, this);
  }

  _setupDebugContainerConsole() {
    if (!gameConfig.debugVersion) return;

    const api = {
      list: () => [...DEBUG_CONTAINER_KEYS],
      open: (name, options = {}) => this.openDebugContainer(name, options),
      close: () => this.closeDebugContainers(),
    };

    this.debugContainerConsoleApi = api;
    globalThis.debugContainers = api;
    globalThis.debugOpenContainer = api.open;

    console.info(
      "[debug] Use debugOpenContainer('ContainerSettings') or debugContainers.open('ContainerShop').",
    );
  }

  // --------------------------------------------------------------------------
  // Initialization helpers
  // --------------------------------------------------------------------------
  _createAnimations() {
    this.anims.create({
      key: "string_anim",
      frames: [
        { key: "spritesheet", frame: "string1" },
        { key: "spritesheet", frame: "string2" },
        { key: "spritesheet", frame: "string3" },
        { key: "spritesheet", frame: "string2" },
      ],
      frameRate: 12,
      repeat: -1,
    });
  }

  _initializeUI() {
    const palette = this.cache.json.get("yarn-palette");

    this.containerGame = new ContainerGame(this, palette);
    this.containerPowerUps = new ContainerPowerUps(this);
    this.containerTopUI = new ContainerTopUI(this);

    this.darkOverlay = this.add
      .rectangle(0, 0, MAX_WIDTH, MAX_HEIGHT, "0x00000C", 0.9)
      .setInteractive()
      .setOrigin(0)
      .setAlpha(0);

    this.containerGameOver = new ContainerGameOver(this).setVisible(false);
    this.containerOutOfSpace = new ContainerOutOfSpace(this).setVisible(false);
    this.containerWellDone = new ContainerWellDone(this).setVisible(false);
    this.containerKeepPlaying = new ContainerKeepPlaying(this).setVisible(
      false,
    );
    this.containerShop = new ContainerShop(this).setVisible(false);

    this.textLevelStart = new DecoratedGameText(
      this,
      0,
      0,
      "LEVEL 1",
      {
        strokeUp: "#5a72ff",
        strokeDown: "#00009b",
        strokeBg: "#2e5bff",
        strokeText: "#0f0c89",
        text: "#fdfdfd",
      },
      false,
    )
      .setAlpha(0)
      .setVisible(false);

    this.rewardNewCoins = -1;
    this.rewardPowerUp = -1;

    this.tabPickAny = new RexNinePatch(this, {
      x: 0,
      y: 0,
      width: 535,
      height: 136,
      key: "game-hud-sprite",
      baseFrame: "blue-card-gold-border",
      columns: [24, undefined, 24],
      rows: [24, undefined, 24],
      preserveRatio: true,
      stretchMode: "scale",
    }).setAlpha(0);

    this.add.existing(this.tabPickAny);

    this.textPickAny = new GameText(this, 0, 0, "PICK_ANY", 375, 32, "#fdfdfd")
      .setStroke("#1551e8", 4)
      .setAlpha(0);

    this.containerSettings = new ContainerSettings(this).setVisible(false);

    this._createCoinIcons();
    this._createPowerUpIcons();
  }

  _createCoinIcons() {
    this.coins = [];
    for (let i = 0; i < MAX_COINS; i++) {
      this.coins.push(
        new GameImage(
          this,
          0,
          0,
          "game-hud-coin-icon",
          1,
          "game-hud-sprite",
        ).setVisible(false),
      );
    }
  }

  _createPowerUpIcons() {
    this.powerUps = [];
    for (let i = 1; i <= POWER_UP_COUNT; i++) {
      this.powerUps.push(
        new GameImage(
          this,
          0,
          0,
          `booster_${i}`,
          1,
          "game-hud-sprite",
        ).setVisible(false),
      );
    }
  }

  // --------------------------------------------------------------------------
  // UI toggle helpers
  // --------------------------------------------------------------------------
  setSettingsVisibility(visible) {
    if (visible) {
      if (this.containerShop.visible) {
        this.containerShop.hideContainer();
      }
      this.tweenDarkOverlay(true);
      this.setGameplayUiPaused(true, "settings");
      this.containerSettings.showContainer();
      this.containerGame.pauseYarnSounds();
    } else {
      this.tweenDarkOverlay(this.containerShop.visible);
      this.containerSettings.hideContainer(
        () => this.setGameplayUiPaused(false, "settings"),
        this,
      );
    }
  }

  setShopVisibility(visible) {
    if (visible) {
      if (this.containerSettings.visible) {
        this.containerSettings.hideContainer();
      }
      this.tweenDarkOverlay(true);
      this.setGameplayUiPaused(true, "shop");
      this.containerShop.showContainer();
      this.containerGame.pauseYarnSounds();
    } else {
      this.tweenDarkOverlay(this.containerSettings.visible);
      this.containerShop.hideContainer(
        () => this.setGameplayUiPaused(false, "shop"),
        this,
      );
    }
  }

  setGameplayUiPaused(paused, source = "game") {
    if (paused) {
      this.gamePaused = true;
      this.containerGame?.pauseYarnSounds();
      PlatformGame.onGameplayPaused(source);
      return;
    }

    if (
      this.hasVisibleGameplayBlocker() ||
      PlatformGame.isFullscreenAdActive()
    ) {
      return;
    }

    this.gamePaused = false;
    PlatformGame.onGameplayResumed(source);
  }

  hasVisibleGameplayBlocker() {
    return [
      this.containerSettings,
      this.containerShop,
      this.containerGameOver,
      this.containerOutOfSpace,
      this.containerWellDone,
      this.containerKeepPlaying,
    ].some((container) => container?.visible);
  }

  restartLevel() {
    this.gamePaused = false;
    this.containerGame.pauseYarnSounds();
    stopMusic();
    this.scene.restart();
  }

  goHome() {
    this.gamePaused = false;
    this.containerGame.pauseYarnSounds();
    stopMusic();
    this.scene.start("SceneMenu");
  }

  setGameOverVisibility(visible) {
    if (visible) {
      this.containerGameOver.showContainer();
    } else {
      this.containerGameOver.hideContainer();
    }
  }

  tweenDarkOverlay(show) {
    if (this.darkOverlayTween) this.darkOverlayTween.stop();
    this.darkOverlayTween = AlphaTween(
      this,
      this.darkOverlay,
      show ? 1 : 0,
      245,
    );
  }

  // --------------------------------------------------------------------------
  // Language & UI update
  // --------------------------------------------------------------------------
  updateLanguage() {
    // Remove destroyed texts from active list and update remaining
    for (let i = this.ACTIVE_GAME_TEXTS.length - 1; i >= 0; i--) {
      const text = this.ACTIVE_GAME_TEXTS[i];
      if (typeof text.scene === "undefined") {
        text.destroy();
        this.ACTIVE_GAME_TEXTS.splice(i, 1);
      } else if (text.translatableText) {
        text.updateLanguage();
      }
    }

    this.containerTopUI.updateLevelNumber();
    this.updatePowerups();

    if (this.containerKeepPlaying.buttonPlayOn) {
      this.containerKeepPlaying.buttonPlayOn.texts[0].setNewText(
        `${STR("PLAY_ON")} ${REVIVE_PRICE}`,
      );
    }
  }

  // --------------------------------------------------------------------------
  // Scroll & position animations
  // --------------------------------------------------------------------------
  scrollGameToGrid() {
    this.containerGame.isPickAnyActive = false;
    const centerY = this.scale.height / 2;
    const targetY = centerY - GAME_GRID_OFFSET;

    this.containerGame.scrolledDown = false;

    this.tweens.add({
      targets: this.containerGame,
      y: targetY,
      duration: 500,
      ease: "Cubic.easeInOut",
    });

    AlphaTween(this, [this.textPickAny, this.tabPickAny], 0, 250);

    this.tweens.add({
      targets: this.containerPowerUps,
      y: MAX_HEIGHT + 15,
      duration: 500,
      ease: "Cubic.easeInOut",
      onComplete: () => {
        this.containerPowerUps.setInteractivity(true);
      },
    });
  }

  scrollGameToColumns(onCompleteCallback) {
    let maxColumns = 0;
    this.containerGame.spawnColumns.forEach((column) => {
      if (column.length > maxColumns) maxColumns = column.length;
    });

    GAME_COLUMN_OFFSET =
      DEFAULT_COLUMN_OFFSET + 85 * Math.max(1, maxColumns - 2);
    const centerY = this.scale.height / 2;
    const targetY = centerY - GAME_COLUMN_OFFSET;

    this.containerGame.scrolledDown = true;

    this.tweens.add({
      targets: this.containerGame,
      y: targetY,
      duration: 500,
      ease: "Cubic.easeInOut",
      onComplete: () => {
        AlphaTween(this, [this.textPickAny, this.tabPickAny], 1, 250);
        onCompleteCallback.call(this.containerGame);
      },
    });

    this.containerPowerUps.setInteractivity(false);
    this.tweens.add({
      targets: this.containerPowerUps,
      y: MAX_HEIGHT + 150,
      duration: 500,
      ease: "Cubic.easeInOut",
    });
  }

  // --------------------------------------------------------------------------
  // Economy & rewards
  // --------------------------------------------------------------------------
  updateCoins() {
    this.containerTopUI.updateCoins();
    this.containerKeepPlaying.updateCoins();
    this.updatePowerups();
    helper.game.setScore(Coins);
  }

  updatePowerups() {
    this.containerPowerUps.updateNumbers();
  }

  rewardSequence(newCoins, powerUpIndex) {
    if (newCoins !== -1) {
      this._animateCoinReward(newCoins);
    }
    if (powerUpIndex !== -1) {
      this._animatePowerUpReward(powerUpIndex);
    }
  }

  rewardCoins(amount, onComplete, view = null, force = false) {
    if (amount < 0 || (amount === 0 && !force)) {
      onComplete?.call(this);
      return;
    }

    this._animateCoinReward(Coins + amount, onComplete, view, force);
  }

  _animateCoinReward(
    targetCoins,
    onComplete = () => this.onGameStart(),
    view = null,
    force = false,
  ) {
    const coinDifference = targetCoins - Coins;

    if (coinDifference < 0 || (coinDifference === 0 && !force)) {
      onComplete?.call(this);
      return;
    }

    const animationDifference =
      coinDifference === 0 && force ? 100 : coinDifference;

    const stepCount = Math.min(
      Math.ceil(animationDifference / COIN_ANIM_STEP_DIVISOR),
      MAX_COINS,
    );

    const coinIncrement =
      coinDifference > 0 ? Math.floor(coinDifference / stepCount) : 0;

    const mainCamera = this.cameras.main;

    const coinDestX =
      this.containerTopUI.iconCoins.getWorldTransformMatrix().tx;
    const coinDestY =
      this.containerTopUI.iconCoins.getWorldTransformMatrix().ty;

    let coinStartX = mainCamera.centerX;
    let coinStartY = mainCamera.centerY;

    if (view) {
      const bounds = view.getBounds();
      coinStartX = bounds.centerX;
      coinStartY = bounds.centerY;
    }

    for (let i = 0; i < stepCount; i++) {
      const coin = this.coins[i];

      coin.setPosition(coinStartX, coinStartY);
      coin.setVisible(true);
      coin.setScale(COIN_START_SCALE);

      this.tweens.add({
        targets: coin,
        x: coinDestX,
        y: coinDestY,
        duration: 400,
        delay: 40 * i,
        ease: "Quad.In",
        onComplete: () => {
          coin.setVisible(false);

          if (i === stepCount - 1) {
            Coins = targetCoins;

            if (coinDifference > 0) {
              GameData.Save();
            }

            onComplete?.call(this);
          } else if (coinDifference > 0) {
            Coins += coinIncrement;
          }

          playSound(this, "currency_count_in");
          this.updateCoins();
        },
      });
    }
  }

  _animatePowerUpReward(powerUpIndex) {
    const powerUp = this.powerUps[powerUpIndex];
    const target = this.containerPowerUps.powerUps[powerUpIndex];
    const destX = target.getWorldTransformMatrix().tx;
    const destY = target.getWorldTransformMatrix().ty;

    powerUp.setPosition(this.cameras.main.centerX, this.cameras.main.centerY);
    powerUp.setVisible(true);
    powerUp.setScale(1);

    this.tweens.add({
      targets: powerUp,
      x: destX,
      y: destY,
      duration: 500,
      delay: 50,
      ease: "Quad.In",
      onComplete: () => {
        powerUp.setVisible(false);
        PowerUps[powerUpIndex]++;
        this.updatePowerups();
        GameData.Save();
      },
    });
  }

  // --------------------------------------------------------------------------
  // Game lifecycle
  // --------------------------------------------------------------------------
  switchDebugLevel(direction) {
    if (!gameConfig.debugVersion) return;

    const nextLevel = Math.max(1, CurrentLevel + direction);
    if (nextLevel === CurrentLevel) return;

    CurrentLevel = nextLevel;
    this.containerGame?.pauseYarnSounds();
    stopMusic();
    this.scene.restart();
  }

  openDebugContainer(name, options = {}) {
    if (!gameConfig.debugVersion) return false;

    const key = this.normalizeDebugContainerName(name);
    const containerProperty = DEBUG_CONTAINER_PROPERTY_BY_KEY[key];
    const container = this[containerProperty];

    if (!container) {
      console.warn(
        `[debug] Unknown container "${name}". Available: ${DEBUG_CONTAINER_KEYS.join(", ")}`,
      );
      return false;
    }

    this.closeDebugContainers(container);
    this.containerGame?.pauseYarnSounds();
    this.gamePaused = true;

    if (key === "ContainerSettings") {
      this.setSettingsVisibility(true);
    } else if (key === "ContainerShop") {
      this.setShopVisibility(true);
    } else {
      this.tweenDarkOverlay(true);
      this.prepareDebugContainer(key, options);
      container.showContainer();
    }

    return container;
  }

  normalizeDebugContainerName(name) {
    const normalizedName = String(name || "")
      .toLowerCase()
      .replace(/\W/g, "");

    return DEBUG_CONTAINER_KEYS.find((key) => {
      const normalizedKey = key.toLowerCase();
      return (
        normalizedName === normalizedKey ||
        normalizedName === normalizedKey.replace(/^container/, "")
      );
    });
  }

  prepareDebugContainer(key, options) {
    if (key === "ContainerKeepPlaying") {
      this.containerKeepPlaying.updateCoins();
      this.containerKeepPlaying.restoreActions();
    } else if (key === "ContainerGameOver") {
      this.containerGameOver.updateGameOver(Boolean(options.won));
    } else if (key === "ContainerWellDone") {
      this.containerWellDone.updateBar();
    }
  }

  closeDebugContainers(exceptContainer = null) {
    for (const key of DEBUG_CONTAINER_KEYS) {
      const container = this[DEBUG_CONTAINER_PROPERTY_BY_KEY[key]];
      if (!container || container === exceptContainer) continue;

      container.showingTween?.stop();
      container.hidingTween?.stop();
      container.setVisible(false);
      container.setAlpha(0);
    }

    this.gamePaused = false;
    this.tweenDarkOverlay(false);
  }

  revive() {
    this.revived++;
    this.gamePaused = false;
    PlatformGame.onGameplayResumed("revive");
    this.containerGame.reviveGameplay();
    this.containerKeepPlaying.hideContainer();
    this.tweenDarkOverlay(false);
  }

  loadLevel(isFirstLoad = false) {
    const totalLevels = this.levelsData.length;
    let levelIndex = CurrentLevel - 1;
    if (levelIndex >= totalLevels) {
      levelIndex =
        totalLevels > 499
          ? 499 + ((levelIndex - 499) % (totalLevels - 499))
          : levelIndex % totalLevels;
    }

    const levelData = this.levelsData[levelIndex];
    if (!levelData) {
      console.error(`Critical: Level data missing at index ${levelIndex}.`);
      return;
    }

    const startLevel = () => {
      this.containerGame.loadLevel(levelData, levelIndex);
      this.containerTopUI.updateLevelNumber();
      this.startGameAnimation();
    };

    if (isFirstLoad) {
      startLevel();
    } else {
      this.containerGameOver.hideContainer(() => startLevel(), this);
    }
  }

  startGameAnimation() {
    this.textLevelStart.setText(`${STR("LEVEL")}${CurrentLevel}`);
    this.tweenDarkOverlay(true);

    this.playLevelStartLabelAnimation(() => {
      if (this.rewardNewCoins !== -1 || this.rewardPowerUp !== -1) {
        this.rewardSequence(this.rewardNewCoins, this.rewardPowerUp);
      } else {
        this.onGameStart();
      }
    });
  }

  playLevelStartLabelAnimation(onComplete) {
    if (this.levelStartTween) {
      this.levelStartTween.stop();
      this.levelStartTween = null;
    }

    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;
    const startY = this.scale.height + LEVEL_START_OFFSCREEN_PADDING;
    const target = this.getLevelStartTargetPosition();

    this.textLevelStart
      .setPosition(centerX, startY)
      .setScale(1)
      .setAlpha(0)
      .setVisible(true);

    this.levelStartTween = this.tweens.createTimeline({
      onComplete: () => {
        this.textLevelStart.setVisible(false);
        this.levelStartTween = null;
        onComplete?.call(this);
      },
    });

    this.levelStartTween.add({
      targets: this.textLevelStart,
      y: centerY,
      alpha: 1,
      duration: LEVEL_START_ENTER_DURATION,
      ease: "Cubic.easeOut",
    });

    this.levelStartTween.add({
      targets: this.textLevelStart,
      x: centerX,
      y: centerY,
      alpha: 1,
      duration: LEVEL_START_HOLD_DURATION,
      ease: "Linear",
    });

    this.levelStartTween.add({
      targets: this.textLevelStart,
      x: target.x,
      y: target.y,
      scale: target.scale,
      alpha: 0,
      duration: LEVEL_START_EXIT_DURATION,
      ease: "Cubic.easeInOut",
      onStart: () => this.tweenDarkOverlay(false),
    });

    this.levelStartTween.play();
  }

  getLevelStartTargetPosition() {
    const targetText = this.containerTopUI?.textLevelNumber;
    if (!targetText?.scene) {
      return {
        x: this.cameras.main.centerX,
        y: ContainerTopUI.BUTTON_OFFSET,
        scale: 0.45,
      };
    }

    const matrix = targetText.getWorldTransformMatrix();
    const targetWorldScale = Math.sqrt(
      matrix.a * matrix.a + matrix.b * matrix.b,
    );
    return {
      x: matrix.tx,
      y: matrix.ty,
      scale: Math.max(0.4, targetWorldScale * 0.5),
    };
  }

  onGameStart() {
    this.gamePaused = false;
    this.revived = 0;
    this.rewardNewCoins = -1;
    this.rewardPowerUp = -1;

    if (CurrentLevel === 1) {
      this.containerGame.TUTORIAL_STEP = 1;
      this.containerGame.tutorialStep(1);
    }

    helper.game.setLevel(CurrentLevel);
    helper.game.onGameStart(false);
  }

  gameOver(isWin) {
    this.setGameplayUiPaused(true, "game_over");
    this.containerGame.pauseYarnSounds();
    this.containerGame.hideYarnStrings();

    helper.game.onGameOver(isWin ? GAMEOVER_BY_WIN : GAMEOVER_BY_LOSE);
    this.scrollGameToGrid();
    this.tweenDarkOverlay(true);

    if (isWin) {
      this._handleWin();
    } else {
      this._handleLoss();
    }
  }

  _handleWin() {
    playSound(this, "result_win");
    CurrentLevel++;
    GameData.Save();
    PlatformGame.submitCurrentLevel();

    this.containerWellDone.updateBar();
    this.containerWellDone.showContainer(() => {
      this.containerWellDone.barAnimation(() => {
        this.containerWellDone.hideContainer(() => {
          this.containerGameOver.updateGameOver(true);
          this.setGameOverVisibility(true);
        });
      }, this);
    }, this);
  }

  _handleLoss() {
    playSound(this, "result_lose");
    this.containerOutOfSpace.showContainer(() => {
      this.time.delayedCall(500, () => {
        this.containerOutOfSpace.hideContainer(() => {
          if (this.revived < 3) {
            this.containerKeepPlaying.showContainer();
            this.containerKeepPlaying.textNoThanks.setInteractive();
            this.containerKeepPlaying.buttonPlayOn.unlock();
            this.containerKeepPlaying.buttonPlayOnWithAd.unlock();
          } else {
            this.containerGameOver.updateGameOver(false);
            this.setGameOverVisibility(true);
          }
        });
      });
    }, this);
  }

  // --------------------------------------------------------------------------
  // Audio
  // --------------------------------------------------------------------------
  updateSoundVolume() {
    if (this.containerGame) {
      this.containerGame.updateYarnVolume();
    }
  }

  // --------------------------------------------------------------------------
  // Resize handler
  // --------------------------------------------------------------------------
  resize(gameSize) {
    const centerX = gameSize.width / 2;
    const centerY = gameSize.height / 2;

    const containerY = this.containerGame.scrolledDown
      ? centerY - GAME_COLUMN_OFFSET
      : centerY - GAME_GRID_OFFSET;

    this.containerGame.setPosition(centerX, containerY);
    this.containerGame.setScale(Math.min(gameSize.width / 578, 0.95));

    this.containerTopUI.setPosition(centerX, 0);
    this.containerTopUI.resize(gameSize);

    this.containerPowerUps.setPosition(centerX, gameSize.height + 15);
    this.containerPowerUps.resize(gameSize);

    this.containerSettings.setBaseScale(Math.min(gameSize.width / 550, 1));
    this.containerSettings.setPosition(centerX, centerY);
    this.containerSettings.defaultY = centerY;

    this.containerShop.resize(gameSize);
    this.containerShop.setPosition(centerX, centerY);
    this.containerShop.defaultY = centerY;

    this.containerGameOver.setPosition(centerX, centerY);
    this.containerGameOver.resize(gameSize);
    this.containerGameOver.defaultY = centerY;

    this.containerOutOfSpace.setPosition(centerX, centerY);
    this.containerWellDone.setPosition(centerX, centerY);
    this.containerKeepPlaying.setPosition(centerX, centerY);
    this.containerKeepPlaying.resize(gameSize);

    if (!this.levelStartTween) {
      this.textLevelStart.setPosition(centerX, centerY);
    }
    this.textPickAny.setPosition(centerX, centerY + PICK_ANY_Y_OFFSET);
    this.tabPickAny.setPosition(centerX, centerY + TAB_Y_OFFSET);
  }

  // --------------------------------------------------------------------------
  // Time/tween control
  // --------------------------------------------------------------------------
  resumeGameplay() {
    this.tweens.resumeAll();
    this.time.timeScale = 1;
  }

  pauseGameplay() {
    this.tweens.pauseAll();
    this.time.timeScale = 0;
  }

  // --------------------------------------------------------------------------
  // Focus/blur handlers
  // --------------------------------------------------------------------------
  onGameResume() {
    if (SceneGame.instance.IS_AD_VISIBLE) {
      return;
    }
    setTimeout(() => {
      LOG("SceneGame.onGameResume");
      if (SceneGame.instance.PAUSED) {
        this.gamePaused = false;
        SceneGame.instance.PAUSED = false;
        SceneGame.instance.resumeGameplay();
        resumeMusic();
        resumeAudioContext();
        PlatformGame.onGameplayResumed("focus");
      }
    }, 250);
  }

  onGamePause() {
    LOG("SceneGame.onGamePause | " + SceneGame.instance.IS_AD_VISIBLE);
    if (SceneGame.instance.PAUSED || SceneGame.instance.IS_AD_VISIBLE) return;

    this.gamePaused = true;
    SceneGame.instance.PAUSED = true;
    SceneGame.instance.pauseGameplay();
    pauseMusic();
    PlatformGame.onGameplayPaused("focus");
  }

  onGamePauseAD() {
    LOG("SceneGame.onGamePauseAD");
    SceneGame.instance.PAUSED = true;
    SceneGame.instance.IS_AD_VISIBLE = true;
    SceneGame.instance.pauseGameplay();
    pauseMusic();
    PlatformGame.onGameplayPaused("ad");
  }

  onGameResumeAD() {
    setTimeout(() => {
      LOG("SceneGame.onGameResumeAD");
      SceneGame.instance.IS_AD_VISIBLE = false;
      SceneGame.instance.PAUSED = false;
      SceneGame.instance.resumeGameplay();
      resumeMusic();
      resumeAudioContext();
      PlatformGame.onGameplayResumed("ad");
    }, 250);
  }

  shutdown() {
    const events = this.game.events;
    events.off(Phaser.Core.Events.FOCUS, this.onGameResume, this);
    events.off(Phaser.Core.Events.VISIBLE, this.onGameResume, this);
    events.off(Phaser.Core.Events.HIDDEN, this.onGamePause, this);
    events.off(Phaser.Core.Events.BLUR, this.onGamePause, this);
    if (this.debugLevelKeyHandler && this.input?.keyboard) {
      this.input.keyboard.off("keydown", this.debugLevelKeyHandler, this);
      this.debugLevelKeyHandler = null;
    }
    if (globalThis.debugContainers === this.debugContainerConsoleApi) {
      delete globalThis.debugContainers;
    }
    if (globalThis.debugOpenContainer === this.debugContainerConsoleApi?.open) {
      delete globalThis.debugOpenContainer;
    }
    this.scale.off("resize", this.resize, this);
  }
}

// Module registration (preserved as original)
src.register("scenes.SceneGame", SceneGame);
src.expose({ GAME_GRID_OFFSET, SceneGame });
src.exposeAccessors({
  GAME_COLUMN_OFFSET: {
    configurable: true,
    get: () => GAME_COLUMN_OFFSET,
    set: (value) => {
      GAME_COLUMN_OFFSET = value;
    },
  },
});

export { GAME_GRID_OFFSET, GAME_COLUMN_OFFSET, SceneGame };
