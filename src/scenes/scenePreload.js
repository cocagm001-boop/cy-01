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
  // Load initial background assets, then load everything else
  // --------------------------------------------------------------------------
  startSplashLoading() {
    this.load.image("tap_window", "assets/splash/tap_window.png");
    this.load.image("loading", "assets/splash/loading.png");
    this.load.image("loading1", "assets/splash/loading1.png");

    // Load new background and atlas for the animated grid here so they can be shown during loading
    this.load.atlas(
      "home_atlas",
      "assets/spritesheets/home_atlas.png",
      "assets/spritesheets/home_atlas.json",
    );

    this.load.once("complete", () => {
      inlHelper.game.onSplashLoaded();
      this.showSplash();
      this.loadAllAssets();
    });
    this.load.start();
  }

  // --------------------------------------------------------------------------
  // Display the background + animated grid
  // --------------------------------------------------------------------------
  showSplash() {
    // We assume home_background was loaded above (adjust key/frame if it's inside an atlas)
    this.imgBackground = this.add.image(0, 0, "home_background");
    this.imgBackground = this.add.sprite(0, 0, "home_atlas", "home_background");

    this.createAnimatedGrid();
    this.layoutSplash(this.cameras.main.width, this.cameras.main.height);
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
