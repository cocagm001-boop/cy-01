class ContainerTopUI extends GameContainer {
  constructor(a) {
    super(a, 0, 0);
    a.add.existing(this);
    this.scene = a;
    this.initContainer();
  }
  initContainer() {
    gameConfig.fullscreenAllowed &&
      !RUNNING_ON_IOS &&
      ((this.buttonFullscreen = new GameButton(
        this.scene,
        0,
        50,
        "max_btn",
        () => {
          screenfull.isEnabled && screenfull.toggle();
        },
        this,
      )),
      screenfull.on(
        "change",
        () => {
          screenfull.isFullscreen
            ? SceneGame.instance.containerTopUI.buttonFullscreen.background.setTexture(
                "spritesheet",
                "min_btn",
              )
            : SceneGame.instance.containerTopUI.buttonFullscreen.background.setTexture(
                "spritesheet",
                "max_btn",
              );
        },
        this,
      ),
      this.add(this.buttonFullscreen));
    this.buttonSettings = new GameButton(
      this.scene,
      0,
      50,
      "settings_btn",
      () => {
        this.scene.setSettingsVisibility(!0);
      },
      this,
    );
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
      !1,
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
      !1,
    );
    this.containerLevelUI.add([
      this.windowCoins,
      this.textCoins,
      this.windowLevelNumber,
      this.textLevelNumber,
      this.iconCoins,
    ]);
    this.add([this.buttonSettings, this.containerLevelUI]);
  }
  updateLevelNumber() {
    this.textLevelNumber.setNewText(STR("LEVEL") + CurrentLevel);
  }
  updateCoins() {
    this.textCoins.setText(Coins);
    this.coinPulseTween && this.coinPulseTween.stop();
    this.iconCoins.setScale(0.5);
    this.coinPulseTween = this.scene.tweens.add({
      targets: this.iconCoins,
      scale: 0.65,
      duration: 90,
      yoyo: !0,
      ease: "Quad.easeOut",
    });
  }
  resize(a) {
    const b = Math.min(a.width / 550, 1);
    this.buttonFullscreen?.setBaseScale(b);
    this.buttonSettings.setBaseScale(b);
    this.containerLevelUI.setScale(b);
    this.buttonFullscreen?.setPosition(-a.width / 2 + 48 * b, 48 * b);
    this.buttonSettings.setPosition(a.width / 2 - 48 * b, 48 * b);
    this.containerLevelUI.setPosition(0, 62 * b);
  }
}

src.register("features.hud.ContainerTopUI", ContainerTopUI);
src.expose({ ContainerTopUI });

export { ContainerTopUI };
