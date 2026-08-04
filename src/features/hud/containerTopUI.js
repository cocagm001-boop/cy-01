class ContainerTopUI extends GameContainer {
  // Constants for layout
  static BASE_WIDTH = 550;
  static BUTTON_OFFSET = 48;
  static LEVEL_UI_OFFSET = 62;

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
    this.add([this.buttonSettings, this.balanceUI, this.containerLevelUI]);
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
  }

  initBalanceUI() {
    this.balanceUI = new ContainerBalanceUI(this.scene, 0, 0, () =>
      this.scene.setShopVisibility(true),
    );
    this.buttonCoins = this.balanceUI.buttonCoins;
    this.textCoins = this.balanceUI.textCoins;
    this.iconCoins = this.balanceUI.iconCoins;
  }

  initLevelUI() {
    this.containerLevelUI = this.scene.add.container(0, 0);

    // Adjusted local Y positions to 0 and -2 since it's now visually higher
    this.windowLevelNumber = new GameImage(
      this.scene,
      0,
      0,
      "game-hud-header-label-wrap",
      1,
      "game-hud-sprite",
    );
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
    this.balanceUI.updateCoins();
    this.scene.containerShop?.updateCoins();
  }

  resize(dimensions) {
    const scale = Math.min(dimensions.width / ContainerTopUI.BASE_WIDTH, 1);
    const offset = ContainerTopUI.BUTTON_OFFSET * scale;

    // Settings button on the LEFT
    this.buttonSettings.setBaseScale(scale);
    this.buttonSettings.setPosition(-dimensions.width / 2 + offset, offset);

    // Balance (Coins) on the RIGHT
    this.balanceUI.setBaseScale(scale);
    this.balanceUI.setPosition(dimensions.width / 2 - offset - 50, offset);

    // Level UI in the CENTER, moved up in place of the old balance
    this.containerLevelUI.setScale(scale);
    this.containerLevelUI.setPosition(0, offset);
  }
}

src.register("features.hud.ContainerTopUI", ContainerTopUI);
src.expose({ ContainerTopUI });

export { ContainerTopUI };
