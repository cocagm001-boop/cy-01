class ScenePreload extends Phaser.Scene {
  constructor() {
    super({ key: "ScenePreload", active: true });
    this.compactAtlases = new Map();
    this.initialLoadingAdRequested = false;
    this.playAdInProgress = false;
  }

  // --------------------------------------------------------------------------
  // Preload – either show developer logo or jump directly to splash screen
  // --------------------------------------------------------------------------
  preload() {
    this.cameras.main.setBackgroundColor("#3063C7");

    if (gameConfig.logoAllowed) {
      this.load.once("complete", () => this.startSplashLoading());
      this.load.start();
    } else {
      this.startSplashLoading();
    }
  }

  // --------------------------------------------------------------------------
  // Load initial background assets, then load everything else
  // --------------------------------------------------------------------------
  startSplashLoading() {
    let queuedAssets = 0;

    if (!this.textures.exists("home_atlas")) {
      this.load.atlas(
        "home_atlas",
        "assets/spritesheets/home_atlas.png",
        "assets/spritesheets/home_atlas.json",
      );
      queuedAssets++;
    }
    if (!this.textures.exists("preloader-sprite")) {
      this.loadCompactAtlas(
        "preloader-sprite",
        "assets/spritesheets/preloader-sprite.webp",
        "assets/spritesheets/preloader-sprite.json",
      );
      queuedAssets++;
    }
    if (!this.textures.exists("tap_window")) {
      this.load.image("tap_window", "assets/splash/tap_window.png");
      queuedAssets++;
    }

    const onSplashAssetsReady = () => {
      this.addCompactAtlasFrames("preloader-sprite");
      helper.game.onSplashLoaded();
      this.showSplash();
      this.loadAllAssets();
    };

    if (queuedAssets === 0) {
      onSplashAssetsReady();
    } else {
      this.load.once("complete", onSplashAssetsReady);
      this.load.start();
    }
  }

  // --------------------------------------------------------------------------
  // Display the background + animated grid
  // --------------------------------------------------------------------------
  showSplash() {
    this.imgBackground = this.add.sprite(0, 0, "home_atlas", "home_background");

    this.createAnimatedGrid();
    this.createSplashLogo();
    this.layoutSplash(this.cameras.main.width, this.cameras.main.height);
  }

  // --------------------------------------------------------------------------
  // Display localized logo over the splash background
  // --------------------------------------------------------------------------
  createSplashLogo() {
    this.logoContainer = this.add.container(0, 0).setDepth(2);

    this.preloadLogo = this.add
      .image(0, 0, "home_atlas", this.getSplashLogoFrame())
      .setOrigin(0.5);

    this.logoContainer.add(this.preloadLogo);

    // Floating
    this.tweens.add({
      targets: this.preloadLogo,
      y: -12,
      duration: 1800,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1,
    });

    // Breathing + squash/stretch
    this.tweens.add({
      targets: this.preloadLogo,
      scaleX: 1.04,
      scaleY: 0.97,
      duration: 900,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1,
    });

    // Tiny rotation
    this.tweens.add({
      targets: this.preloadLogo,
      angle: 1.5,
      duration: 2200,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1,
    });
  }

  getSplashLogoFrame() {
    const forcedLanguage = helper?.game?.getForcedLanguage?.();
    const urlLanguage = getUrlParameterByName("lang");
    const browserLanguage = navigator.userLanguage || navigator.language || "";
    const language = forcedLanguage || urlLanguage || browserLanguage;

    return language.toLowerCase().startsWith("ru")
      ? "text_logo_ru"
      : "text_logo_en";
  }

  // --------------------------------------------------------------------------
  // Create an animated diagonal grid using thread and wool icons
  // --------------------------------------------------------------------------
  createAnimatedGrid() {
    const spacing = 180;

    this.gridContainer = this.add.container(0, 0);

    for (let i = -15; i < 35; i++) {
      for (let j = -15; j < 35; j++) {
        const frame = (i + j) % 2 === 0 ? "thread_spool" : "wool_spool";

        const xOffset = j % 2 === 0 ? 0 : spacing / 2;

        const icon = this.add.image(
          i * spacing + xOffset,
          j * spacing,
          "home_atlas",
          frame,
        );

        icon.setAlpha(0.3);

        this.gridContainer.add(icon);
      }
    }

    this.tweens.add({
      targets: this.gridContainer,
      x: -spacing * 2,
      y: spacing * 2,
      duration: 20000,
      ease: "Linear",
      repeat: -1,
    });
  }

  // --------------------------------------------------------------------------
  // Layout helper depending on orientation
  // --------------------------------------------------------------------------
  layoutSplash(width, height) {
    if (!this.imgBackground) return;

    const isLandscape = width > height;

    this.imgBackground.setPosition(width / 2, height / 2);

    if (isLandscape) {
      this.imgBackground.setAngle(0);
      this.imgBackground.setScale(
        Math.max(
          width / this.imgBackground.width,
          height / this.imgBackground.height,
        ),
      );
    } else {
      // Rotate 90 degrees for portrait and recalculate scale based on swapped dimensions
      this.imgBackground.setAngle(90);
      this.imgBackground.setScale(
        Math.max(
          width / this.imgBackground.height,
          height / this.imgBackground.width,
        ),
      );
    }

    if (this.logoContainer && this.preloadLogo) {
      const logoY = Math.max(86, Math.min(height * 0.18, 140));

      this.logoContainer.setPosition(width / 2, logoY);
    }
  }

  // --------------------------------------------------------------------------
  // Main asset loading (sprites, audio, json, etc.)
  // --------------------------------------------------------------------------
  loadAllAssets() {
    this.loadProgress = 0;

    // Loading bar visuals
    this.barBg = this.add.image(
      0,
      0,
      "preloader-sprite",
      "preloader-progress-bg",
    );
    this.barFill = this.add.image(
      0,
      0,
      "preloader-sprite",
      "preloader-progress-value",
    );
    this.barDivider = this.add.image(
      0,
      0,
      "preloader-sprite",
      "preloader-divider",
    );
    this.barMask = this.add.graphics();
    this.barFill.setMask(this.barMask.createGeometryMask());
    this.barMask.setVisible(false);

    this.layoutUI(this.cameras.main.width, this.cameras.main.height);
    this.showInitialLoadingAd();

    // Queue all game assets
    this.load.json("lang_strings", "assets/dat/locale.json");
    this.load.atlas(
      "spritesheet",
      "assets/spritesheets/spritesheet.webp",
      "assets/spritesheets/spritesheet.json",
    );
    this.load.atlas(
      "popup-sprite",
      "assets/spritesheets/popup-sprite.png",
      "assets/spritesheets/popup-sprite.json",
    );
    this.load.atlas(
      "game-hud-sprite",
      "assets/spritesheets/game-hud-sprite.png",
      "assets/spritesheets/game-hud-sprite.json",
    );
    this.load.atlas(
      "buttons-sprite",
      "assets/spritesheets/buttons-sprite.webp",
      "assets/spritesheets/buttons-sprite.json",
    );
    // this.load.json("levels", "assets/levels/levels.json");
    this.load.json("levels", "assets/levels/levels_200_medium_v2.json");
    this.load.json("yarn-palette", "assets/levels/yarn-palette.json");

    // Sound effects and music
    const audioAssets = [
      { key: "booster_buy", path: "booster_buy" },
      { key: "currency_count_in", path: "currency_count_in" },
      { key: "cylinder_locked", path: "cylinder_locked" },
      { key: "incorrect_button", path: "incorrect_button" },
      { key: "loading_entry", path: "loading_entry" },
      { key: "loop_decount", path: "loop_decount" },
      { key: "loop_despawn", path: "loop_despawn" },
      { key: "loop_select", path: "loop_select" },
      { key: "navigation_back", path: "navigation_back" },
      { key: "navigation_up", path: "navigation_up" },
      { key: "result_lose", path: "result_lose" },
      { key: "result_win", path: "result_win" },
      { key: "reward", path: "reward" },
    ];

    audioAssets.forEach(({ key, path }) => {
      this.load.audio(key, [
        `assets/audio/${path}.ogg`,
        `assets/audio/${path}.mp3`,
      ]);
    });

    // Music has only one format
    this.load.audio("music", "assets/audio/music.mp3");

    // Loading progress events
    this.load.on(
      "progress",
      (value) => {
        this.loadProgress = value;
        this.updateMask(value);
      },
      this,
    );

    this.load.on(
      "complete",
      async () => {
        languages = new Languages(this.game);
        await loadLanguageSettings();
        await GameData.Load();
        await PlatformGame.processPendingPurchases();
        this._createTapToPlayUI();
        helper.game.onGameLoaded();
      },
      this,
    );

    this.load.start();
  }

  loadCompactAtlas(key, imageUrl, jsonUrl) {
    const dataKey = `${key}-atlas-data`;
    this.compactAtlases.set(key, dataKey);

    if (!this.textures.exists(key)) {
      this.load.image(key, imageUrl);
    }
    if (!this.cache.json.exists(dataKey)) {
      this.load.json(dataKey, jsonUrl);
    }
  }

  addCompactAtlasFrames(key) {
    const dataKey = this.compactAtlases.get(key);
    const data = dataKey ? this.cache.json.get(dataKey) : null;
    if (!data?.frames || !this.textures.exists(key)) return;

    const texture = this.textures.get(key);
    Object.entries(data.frames).forEach(([frameKey, frame]) => {
      if (texture.has(frameKey)) return;

      const newFrame = texture.add(
        frameKey,
        0,
        frame.x,
        frame.y,
        frame.width,
        frame.height,
      );

      const sourceWidth = frame.originalWidth ?? frame.width;
      const sourceHeight = frame.originalHeight ?? frame.height;
      if (
        frame.offsetX ||
        frame.offsetY ||
        sourceWidth !== frame.width ||
        sourceHeight !== frame.height
      ) {
        newFrame.setTrim(
          sourceWidth,
          sourceHeight,
          frame.offsetX || 0,
          frame.offsetY || 0,
          frame.width,
          frame.height,
        );
      }
    });

    texture.customData.meta = data.meta || {};
  }

  // --------------------------------------------------------------------------
  // Update the fill bar mask based on progress (0.0 to 1.0)
  // --------------------------------------------------------------------------
  updateMask(progress) {
    this.barMask.clear();
    this.barMask.fillStyle(0xffffff);

    const barWidth = this.barFill.displayWidth;
    const barHeight = this.barFill.displayHeight;
    const fillX = this.barFill.x - barWidth / 2;
    const fillY = this.barFill.y - barHeight / 2;
    const visibleWidth = barWidth * progress;

    this.barMask.fillRect(fillX, fillY, visibleWidth, barHeight);

    if (this.barDivider) {
      this.barDivider
        .setPosition(fillX + visibleWidth, this.barFill.y)
        .setVisible(progress > 0 && progress < 1);
    }
  }

  // --------------------------------------------------------------------------
  // Create "Tap to Play" UI after all assets are loaded
  // --------------------------------------------------------------------------
  _createTapToPlayUI() {
    this.time.delayedCall(500, () => {
      // Hide loading bar
      if (this.barBg) this.barBg.setVisible(false);
      if (this.barFill) this.barFill.setVisible(false);
      if (this.barDivider) this.barDivider.setVisible(false);

      this.imgTapWindow = new GameButton(
        this,
        0,
        0,
        "home-hud-play-button",
        () => {
          this.navigateToGameplay();
        },
        this,
        "navigation_up",
        1.1,
        {
          textureKey: "buttons-sprite",
          pressedFrame: "home-hud-play-button-pressed",
        },
      );
      this.imgTapWindow.addText("TAP_TO_PLAY", 52, "#fdfdfd", 0, 2);

      this.layoutUI(this.cameras.main.width, this.cameras.main.height);
      this.showHomeMenuAd();
    });
  }

  showInitialLoadingAd() {
    if (this.initialLoadingAdRequested) return;
    this.initialLoadingAdRequested = true;
    PlatformGame.showInterstitialAd({
      placement: "initial_loading",
      pauseGame: false,
    });
  }

  showHomeMenuAd() {
    PlatformGame.showInterstitialAd({
      placement: "preload_home_menu",
      pauseGame: false,
    });
  }

  navigateToGameplay() {
    if (this.playAdInProgress) return;
    this.playAdInProgress = true;
    this.imgTapWindow?.lock();

    const startGameplay = () => {
      if (!this.playAdInProgress) return;
      this.playAdInProgress = false;
      this.imgTapWindow?.unlock();
      this.startGameplayScene();
    };

    PlatformGame.showInterstitialAd({
      placement: "preload_play",
      pauseGame: false,
      onClosed: startGameplay,
      onFailed: startGameplay,
    });
  }

  startGameplayScene() {
    if (new window.AudioContext().state === "running") {
      playSound(this, "loading_entry");
    }
    helper.game.onEnteredGame();
    this.scene.start("SceneGame");
  }

  // --------------------------------------------------------------------------
  // Layout all UI elements after resize or initial creation
  // --------------------------------------------------------------------------
  layoutUI(width, height) {
    const anchorY = this.getCenterAnchorY(height);
    let scaleFactor;

    // Loading bar
    if (this.barBg && this.barFill) {
      scaleFactor = Math.min(width / 600, 1);
      this.barBg.setPosition(width / 2, anchorY).setScale(scaleFactor);
      this.barFill.setPosition(width / 2, anchorY).setScale(scaleFactor);
      this.barDivider?.setScale(scaleFactor);
      this.updateMask(this.loadProgress || 0);
    }

    // Tap-to-play elements
    // if (this.tapText) {

    // this.tapText.setPosition(width / 2, anchorY).setScale(scaleFactor);
    if (this.imgTapWindow) {
      scaleFactor = Math.min(width / 800, 1);
      this.imgTapWindow.setPosition(width / 2, anchorY).setScale(scaleFactor);
    }
    // }
  }

  // --------------------------------------------------------------------------
  // Calculate the Y anchor used for UI elements at the bottom
  // --------------------------------------------------------------------------
  getCenterAnchorY(height) {
    return height / 2 + Math.min(330, 0.32 * height);
  }

  // --------------------------------------------------------------------------
  // Scene lifecycle
  // --------------------------------------------------------------------------
  create() {
    this.ACTIVE_GAME_TEXTS = [];

    this.scale.on("resize", this.resize, this);
    this.events.once("shutdown", () => {
      this.scale.off("resize", this.resize, this);
    });
    this.scale.refresh();
  }

  resize(gameSize) {
    const { width, height } = gameSize;
    this.cameras.resize(width, height);

    this.layoutSplash(width, height);
    this.layoutUI(width, height);
  }
}

// Module registration
src.register("scenes.ScenePreload", ScenePreload);
src.expose({ ScenePreload });

export { ScenePreload };
