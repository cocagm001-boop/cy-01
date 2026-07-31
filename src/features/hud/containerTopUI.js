class ContainerTopUI extends GameContainer {
  // Constants for layout
  static BASE_WIDTH = 550;
  static BUTTON_OFFSET = 48;
  static LEVEL_UI_OFFSET = 62;
  static COIN_PULSE_DURATION = 90;
  static COIN_PULSE_SCALE = 0.65;
  static COIN_BASE_SCALE = 0.5;

  constructor(scene) {
    super(scene, 0, 0);
    this.scene = scene;
    scene.add.existing(this);

    // Store references for cleanup
    this.fullscreenChangeHandler = null;

    this.initContainer();
  }

  initContainer() {
    this.initFullscreenButton();
    this.initSettingsButton();
    this.initLevelUI();
    this.add([this.buttonSettings, this.containerLevelUI]);
  }

  initFullscreenButton() {
    const isFullscreenAllowed = gameConfig.fullscreenAllowed && !RUNNING_ON_IOS;

    if (!isFullscreenAllowed) {
      this.buttonFullscreen = null;
      return;
    }

    this.buttonFullscreen = new GameButton(
      this.scene,
      0,
      50,
      "max_btn",
      () => {
        if (screenfull.isEnabled) {
          screenfull.toggle();
        }
      },
      this,
    );

    // Store handler reference for possible removal
    this.fullscreenChangeHandler = () => {
      const instance = SceneGame.instance?.containerTopUI;
      if (!instance?.buttonFullscreen) return;

      const textureKey = screenfull.isFullscreen ? "min_btn" : "max_btn";
      instance.buttonFullscreen.background.setTexture(
        "spritesheet",
        textureKey,
      );
    };

    screenfull.on("change", this.fullscreenChangeHandler, this);
    this.add(this.buttonFullscreen);
  }

  initSettingsButton() {
    this.buttonSettings = new GameButton(
      this.scene,
      0,
      50,
      "settings_btn",
      () => {
        this.scene.setSettingsVisibility(true);
      },
      this,
    );
  }

  initLevelUI() {
    this.containerLevelUI = this.scene.add.container(0, 65);

    this.windowCoins = new GameImage(this.scene, 0, -23, "coins_bar");
    this.textCoins = new GameText(
      this.scene,
      25,
      -27,
      Coins,
      110,
      38,
      "#2a2a5f",
      false,
    );
    this.iconCoins = new GameImage(this.scene, -53, -26, "coin", 0.5);

    this.windowLevelNumber = new GameImage(this.scene, 0, 24, "lvl_bar");
    this.textLevelNumber = new GameText(
      this.scene,
      0,
      22,
      "LEVEL 1",
      190,
      26,
      "#fdfdfd",
      false,
    );

    this.containerLevelUI.add([
      this.windowCoins,
      this.textCoins,
      this.windowLevelNumber,
      this.textLevelNumber,
      this.iconCoins,
    ]);
  }

  updateLevelNumber() {
    const levelText = `${STR("LEVEL")}${CurrentLevel}`;
    this.textLevelNumber.setNewText(levelText);
  }

  updateCoins() {
    this.textCoins.setText(Coins);

    // Stop any ongoing pulse tween
    if (this.coinPulseTween) {
      this.coinPulseTween.stop();
      this.coinPulseTween = null;
    }

    // Reset scale and pulse
    this.iconCoins.setScale(ContainerTopUI.COIN_BASE_SCALE);
    this.coinPulseTween = this.scene.tweens.add({
      targets: this.iconCoins,
      scale: ContainerTopUI.COIN_PULSE_SCALE,
      duration: ContainerTopUI.COIN_PULSE_DURATION,
      yoyo: true,
      ease: "Quad.easeOut",
    });
  }

  resize(dimensions) {
    const scale = Math.min(dimensions.width / ContainerTopUI.BASE_WIDTH, 1);
    const offset = ContainerTopUI.BUTTON_OFFSET * scale;
    const levelOffset = ContainerTopUI.LEVEL_UI_OFFSET * scale;

    // Fullscreen button (if exists)
    if (this.buttonFullscreen) {
      this.buttonFullscreen.setBaseScale(scale);
      this.buttonFullscreen.setPosition(-dimensions.width / 2 + offset, offset);
    }

    // Settings button
    this.buttonSettings.setBaseScale(scale);
    this.buttonSettings.setPosition(dimensions.width / 2 - offset, offset);

    // Level UI container
    this.containerLevelUI.setScale(scale);
    this.containerLevelUI.setPosition(0, levelOffset);
  }

  // Optional cleanup method (if needed)
  destroy() {
    if (this.fullscreenChangeHandler && screenfull) {
      screenfull.off("change", this.fullscreenChangeHandler);
    }
    super.destroy();
  }
}

src.register("features.hud.ContainerTopUI", ContainerTopUI);
src.expose({ ContainerTopUI });

export { ContainerTopUI };
