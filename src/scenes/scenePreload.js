class ScenePreload extends Phaser.Scene {
  constructor() {
    super({ key: "ScenePreload", active: true });
  }

  // --------------------------------------------------------------------------
  // Preload – either show developer logo or jump directly to splash screen
  // --------------------------------------------------------------------------
  preload() {
    this.cameras.main.setBackgroundColor("#000000");

    if (gameConfig.inlLogoAllowed) {
      this.load.audio("inlogic_logo", [
        "assets/audio/inlogic_logo.ogg",
        "assets/audio/inlogic_logo.mp3",
      ]);
      this.load.image("logo_inlogic", "assets/splash/logo_inlogic.png");
      this.load.once("complete", () => this.logoSequence());
      this.load.start();
    } else {
      this.startSplashLoading();
    }
  }

  // --------------------------------------------------------------------------
  // Developer logo fade-in / fade-out sequence
  // --------------------------------------------------------------------------
  logoSequence() {
    this.logo = this.add
      .image(
        this.cameras.main.centerX,
        this.cameras.main.centerY,
        "logo_inlogic",
      )
      .setAlpha(0);

    // Play audio only if AudioContext is already running
    this.time.delayedCall(150, () => {
      if (new window.AudioContext().state === "running") {
        playSound(this, "inlogic_logo");
      }
    });

    // Fade in
    this.tweens.add({
      targets: this.logo,
      alpha: 1,
      duration: 750,
      ease: "Sine.easeOut",
    });

    // Wait, then fade out and continue
    this.tweens.add({
      targets: this.logo,
      alpha: 0,
      delay: 1250,
      duration: 750,
      ease: "Sine.easeIn",
      onComplete: () => {
        this.logo.destroy();
        this.logo = null;
        this.startSplashLoading();
      },
    });
  }

  // --------------------------------------------------------------------------
  // Load splash screen assets, then load everything else
  // --------------------------------------------------------------------------
  startSplashLoading() {
    this.load.image("tap_window", "assets/splash/tap_window.png");
    this.load.image("splash_horizontal", "assets/splash/splash_horizontal.png");
    this.load.image("splash_vertical", "assets/splash/splash_vertical.png");
    this.load.image("splash_logo", "assets/splash/splash_logo.png");
    this.load.image("loading", "assets/splash/loading.png");
    this.load.image("loading1", "assets/splash/loading1.png");

    this.load.once("complete", () => {
      inlHelper.game.onSplashLoaded();
      this.showSplash();
      this.loadAllAssets();
    });
    this.load.start();
  }

  // --------------------------------------------------------------------------
  // Display the splash background + logo
  // --------------------------------------------------------------------------
  showSplash() {
    this.imgSplash = this.add.image(0, 0, "splash_vertical");
    this.imgSplashLogo = this.add.image(0, 0, "splash_logo");
    this.layoutSplash(this.cameras.main.width, this.cameras.main.height);
  }

  // --------------------------------------------------------------------------
  // Layout helper for splash screen depending on orientation
  // --------------------------------------------------------------------------
  layoutSplash(width, height) {
    if (!this.imgSplash) return;

    const isLandscape = width > height;

    // Choose appropriate splash image (horizontal / vertical)
    this.imgSplash.setTexture(
      isLandscape ? "splash_horizontal" : "splash_vertical",
    );
    this.imgSplash.setPosition(width / 2, height / 2);
    this.imgSplash.setScale(
      Math.max(width / this.imgSplash.width, height / this.imgSplash.height),
    );

    if (!this.imgSplashLogo) return;

    if (isLandscape) {
      // Landscape: logo aligned to the left third
      this.imgSplashLogo.setScale(
        Math.min(
          (0.35 * width) / this.imgSplashLogo.width,
          (0.5 * height) / this.imgSplashLogo.height,
        ),
      );
      this.imgSplashLogo.setPosition(0.26 * width, height / 2);
    } else {
      // Portrait: logo centered in the upper half
      const midY = 0.5 * height;
      const bottomAnchor = this.getBottomAnchorY(height);
      this.imgSplashLogo.setScale(
        Math.min(
          (0.7 * width) / this.imgSplashLogo.width,
          (0.7 * (bottomAnchor - midY)) / this.imgSplashLogo.height,
        ),
      );
      this.imgSplashLogo.setPosition(width / 2, (midY + bottomAnchor) / 2);
    }
  }

  // --------------------------------------------------------------------------
  // Main asset loading (sprites, audio, json, etc.)
  // --------------------------------------------------------------------------
  loadAllAssets() {
    this.loadProgress = 0;

    // Loading bar visuals
    this.barBg = this.add.image(0, 0, "loading");
    this.barFill = this.add.image(0, 0, "loading1");
    this.barMask = this.add.graphics();
    this.barFill.setMask(this.barMask.createGeometryMask());
    this.barMask.setVisible(false);

    this.layoutUI(this.cameras.main.width, this.cameras.main.height);

    // Queue all game assets
    this.load.xml("lang_strings", "assets/dat/m.xml");
    this.load.atlas(
      "spritesheet",
      "assets/spritesheets/spritesheet.webp",
      "assets/spritesheets/spritesheet.json",
    );
    this.load.json("levels", "assets/levels/levels.json");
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

    this.load.bitmapFont(
      "gameFontBitmap",
      "assets/gameFont.png",
      "assets/gameFont.xml",
    );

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
      () => {
        languages = new Languages(this.game);
        loadLanguageSettings();
        GameData.Load();
        this._createTapToPlayUI();
        inlHelper.game.onGameLoaded();
      },
      this,
    );

    this.load.start();
  }

  // --------------------------------------------------------------------------
  // Update the fill bar mask based on progress (0.0 to 1.0)
  // --------------------------------------------------------------------------
  updateMask(progress) {
    this.barMask.clear();
    this.barMask.fillStyle(0xffffff);

    const barWidth = this.barFill.displayWidth;
    const barHeight = this.barFill.displayHeight;

    this.barMask.fillRect(
      this.barFill.x - barWidth / 2,
      this.barFill.y - barHeight / 2,
      barWidth * progress,
      barHeight,
    );
  }

  // --------------------------------------------------------------------------
  // Create "Tap to Play" UI after all assets are loaded
  // --------------------------------------------------------------------------
  _createTapToPlayUI() {
    this.time.delayedCall(500, () => {
      // Hide loading bar
      if (this.barBg) this.barBg.setVisible(false);
      if (this.barFill) this.barFill.setVisible(false);

      // Tap-to-play text
      this.tapText = this.make
        .text({
          x: 0,
          y: 0,
          text: STR("TAP_TO_PLAY"),
          style: { font: "50px GameFont", fill: "#ffffff" },
        })
        .setOrigin(0.5)
        .setDepth(1);
      updateTextToWidth(this.tapText, 400, 60);

      // Decorative window behind the text
      this.imgTapWindow = this.add.image(0, 0, "tap_window");

      // Invisible full‑screen button to start the game
      this.startButton = this.add.rectangle(
        0,
        0,
        2 * MAX_WIDTH,
        2 * MAX_HEIGHT,
      );
      this.startButton
        .on("pointerdown", () => {
          if (new window.AudioContext().state === "running") {
            playSound(this, "loading_entry");
          }
          inlHelper.game.onEnteredGame();
          this.scene.start("SceneGame");
        })
        .setInteractive();

      this.layoutUI(this.cameras.main.width, this.cameras.main.height);
    });
  }

  // --------------------------------------------------------------------------
  // Layout all UI elements after resize or initial creation
  // --------------------------------------------------------------------------
  layoutUI(width, height) {
    const bottomY = this.getBottomAnchorY(height);
    let scaleFactor;

    // Loading bar
    if (this.barBg && this.barFill) {
      scaleFactor = Math.min(width / 600, 1);
      this.barBg.setPosition(width / 2, bottomY).setScale(scaleFactor);
      this.barFill.setPosition(width / 2, bottomY).setScale(scaleFactor);
      this.updateMask(this.loadProgress || 0);
    }

    // Tap-to-play elements
    if (this.tapText) {
      scaleFactor = Math.min(width / 800, 1);
      this.tapText.setPosition(width / 2, bottomY).setScale(scaleFactor);
      if (this.imgTapWindow) {
        this.imgTapWindow.setPosition(width / 2, bottomY).setScale(scaleFactor);
      }
    }

    // Invisible start button covers the whole screen
    if (this.startButton) {
      this.startButton.setPosition(width / 2, height / 2);
    }
  }

  // --------------------------------------------------------------------------
  // Calculate the Y anchor used for UI elements at the bottom
  // --------------------------------------------------------------------------
  getBottomAnchorY(height) {
    return height - Math.min(200, 0.2 * height);
  }

  // --------------------------------------------------------------------------
  // Scene lifecycle
  // --------------------------------------------------------------------------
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

    // Reposition logo if still visible
    this.logo?.setPosition(width / 2, height / 2);

    this.layoutSplash(width, height);
    this.layoutUI(width, height);
  }
}

// Module registration
src.register("scenes.ScenePreload", ScenePreload);
src.expose({ ScenePreload });

export { ScenePreload };
