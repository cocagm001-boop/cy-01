class ScenePreload extends Phaser.Scene {
  constructor() {
    super({ key: "ScenePreload", active: true });
    this.compactAtlases = new Map();
    this.initialLoadingAdRequested = false;
  }

  // --------------------------------------------------------------------------
  // Preload – either show developer logo or jump directly to splash/loading screen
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
  // Load initial background/preloader assets, then load everything else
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

    const onSplashAssetsReady = () => {
      this.addCompactAtlasFrames("preloader-sprite");
      helper.game.onSplashLoaded();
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
  // Main asset loading (sprites, audio, json, etc.) & Loading Bar UI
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

    this.load.audio("music", "assets/audio/new/music.mp3");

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

        helper.game.onGameLoaded();

        // Transition to SceneMenu once everything is successfully loaded & initialized
        this.scene.start("SceneMenu");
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

  updateMask(progress) {
    if (!this.barMask || !this.barFill) return;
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

  showInitialLoadingAd() {
    if (this.initialLoadingAdRequested) return;
    this.initialLoadingAdRequested = true;
    PlatformGame.showInterstitialAd({
      placement: "initial_loading",
      pauseGame: false,
    });
  }

  layoutUI(width, height) {
    const anchorY = this.getCenterAnchorY(height);
    if (this.barBg && this.barFill) {
      const scaleFactor = Math.min(width / 600, 1);
      this.barBg.setPosition(width / 2, anchorY).setScale(scaleFactor);
      this.barFill.setPosition(width / 2, anchorY).setScale(scaleFactor);
      this.barDivider?.setScale(scaleFactor);
      this.updateMask(this.loadProgress || 0);
    }
  }

  getCenterAnchorY(height) {
    return height / 2 + Math.min(330, 0.32 * height);
  }

  create() {
    this.scale.on("resize", this.resize, this);
    this.events.once("shutdown", () => {
      this.scale.off("resize", this.resize, this);
    });
    this.scale.refresh();
  }

  resize(gameSize) {
    const { width, height } = gameSize;
    this.cameras.resize(width, height);
    this.layoutUI(width, height);
  }
}

src.register("scenes.ScenePreload", ScenePreload);
src.expose({ ScenePreload });

export { ScenePreload };
