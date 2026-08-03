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

    this.initContainer();
  }

  initContainer() {
    this.initSettingsButton();
    this.initBalanceUI();
    this.initLevelUI();
    this.add([this.buttonSettings, this.buttonCoins, this.containerLevelUI]);
  }

  initSettingsButton() {
    this.buttonSettings = new GameButton(
      this.scene,
      0,
      0,
      "round-blue-button",
      () => {
        this.scene.setSettingsVisibility(true);
      },
      this,
      "navigation_up",
      1.03,
      { textureKey: "game-hud-sprite" },
    );
    this.buttonSettings.addIcon("settings-icon", 1, 0, 0, "game-hud-sprite");
    this.buttonSettings.setScale(0.5);
  }

  initBalanceUI() {
    this.buttonCoins = new GameButton(
      this.scene,
      0,
      0,
      "game-hud-header-label-wrap",
      () => this.scene.setShopVisibility(true),
      this,
      "navigation_up",
      1.03,
      { textureKey: "game-hud-sprite" },
    );
    this.textCoins = this.buttonCoins.addText(
      Coins,
      38,
      "#dddddd",
      -20,
      2,
      false,
      0.62,
    );
    this.iconCoins = this.buttonCoins.addIcon(
      "game-hud-coin-icon",
      0.5,
      54,
      0,
      "game-hud-sprite",
    );
    this.buttonCoins.addIcon(
      "game-hud-coin-button",
      0.4,
      66,
      10,
      "game-hud-sprite",
    );
    this.buttonCoins.addIcon(
      "game-scene-header-coins-plus",
      0.4,
      66,
      10,
      "buttons-sprite",
    );
  }

  initLevelUI() {
    this.containerLevelUI = this.scene.add.container(0, 0);

    // Adjusted local Y positions to 0 and -2 since it's now visually higher
    this.windowLevelNumber = new GameImage(this.scene, 0, 0, "lvl_bar");
    this.textLevelNumber = new GameText(
      this.scene,
      0,
      -2,
      "LEVEL 1",
      190,
      26,
      "#fdfdfd",
      false,
    );

    this.containerLevelUI.add([this.windowLevelNumber, this.textLevelNumber]);
  }

  updateLevelNumber() {
    const levelText = `${STR("LEVEL")}${CurrentLevel}`;
    this.textLevelNumber.setNewText(levelText);
  }

  updateCoins() {
    this.textCoins.setText(Coins);
    this.scene.containerShop?.updateCoins();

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

    // Settings button on the LEFT
    this.buttonSettings.setBaseScale(scale);
    this.buttonSettings.setPosition(-dimensions.width / 2 + offset, offset);

    // Balance (Coins) on the RIGHT
    this.buttonCoins.setBaseScale(scale);
    this.buttonCoins.setPosition(dimensions.width / 2 - offset - 50, offset);

    // Level UI in the CENTER, moved up in place of the old balance
    this.containerLevelUI.setScale(scale);
    this.containerLevelUI.setPosition(0, offset);
  }
}

src.register("features.hud.ContainerTopUI", ContainerTopUI);
src.expose({ ContainerTopUI });

export { ContainerTopUI };
