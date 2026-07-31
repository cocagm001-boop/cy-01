const REVIVE_PRICE = 25;
class ContainerKeepPlaying extends GameContainer {
  constructor(a, b = 0, e = 0) {
    super(a, b, e);
    a.add.existing(this);
    this.scene = a;
    this.initContainer();
  }
  initContainer() {
    this.holdOverlay = this.scene.add
      .rectangle(0, 0, MAX_WIDTH, MAX_HEIGHT, "0x000000", 0)
      .setInteractive()
      .setOrigin(0.5);
    this.holdOverlay.on("pointerdown", () => {
      this.scene.tweenDarkOverlay(!1);
      AlphaTween(this.scene, this, 1e-4, 250);
    });
    this.holdOverlay.on("pointerup", () => {
      this.scene.tweenDarkOverlay(!0);
      AlphaTween(this.scene, this, 1, 250);
    });
    this.textKeepPlaying = new DecoratedGameText(
      this.scene,
      0,
      -320,
      "KEEP_PLAYING",
      {
        strokeUp: "#5a72ff",
        strokeDown: "#00009b",
        strokeBg: "#2e5bff",
        strokeText: "#0f0c89",
        text: "#fdfdfd",
      },
    );
    this.textHold = new GameText(this.scene, 0, 0, "HOLD", 400, 24, "#fdfdfd");
    inlHelper.rewardAds.active
      ? ((this.buttonPlayOn = new GameButton(
          this.scene,
          0,
          320,
          "green_btn",
          () => {
            this.clickedPlayOnAD();
          },
          this,
        )),
        this.buttonPlayOn.addText("PLAY_ON", 36, "#fdfdfd"),
        this.buttonPlayOn.texts[0].setStroke("#23750b", 6),
        this.buttonPlayOn.addIcon("ad_icon", 1, 120, -55))
      : ((this.buttonPlayOn = new GameButton(
          this.scene,
          0,
          320,
          "green_btn",
          () => {
            this.clickedPlayOnCoins();
          },
          this,
          "",
        )),
        this.buttonPlayOn.addText("PLAY_ON", 30, "#fdfdfd", -24, 0, !0, 0.5),
        this.buttonPlayOn.texts[0].setText(STR("PLAY_ON") + " " + REVIVE_PRICE),
        this.buttonPlayOn.texts[0].setStroke("#23750b", 6),
        this.buttonPlayOn.addIcon("coin", 0.5, 92),
        (this.containerLevelUI = this.scene.add.container(
          0,
          -DEFAULT_HEIGHT / 2 + 65,
        )),
        (this.windowCoins = new GameImage(this.scene, 0, -23, "coins_bar")),
        (this.textCoins = new GameText(
          this.scene,
          25,
          -27,
          Coins,
          110,
          38,
          "#2a2a5f",
          !1,
        )),
        (this.iconCoins = new GameImage(this.scene, -53, -26, "coin", 0.5)),
        this.containerLevelUI.add([
          this.windowCoins,
          this.textCoins,
          this.iconCoins,
        ]),
        this.add(this.containerLevelUI));
    this.coinShine = new GameImage(
      this.scene,
      0,
      this.buttonPlayOn.y,
      "shine",
      1,
    );
    this.scene.tweens.add({
      targets: this.coinShine,
      angle: 360,
      duration: 15e3,
      repeat: -1,
      ease: "Linear",
    });
    this.scene.tweens.add({
      targets: this.coinShine,
      scaleX: 1.25,
      scaleY: 1.25,
      duration: 2500,
      yoyo: !0,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    this.textNoThanks = new GameText(
      this.scene,
      0,
      460,
      "NO_THANKS",
      250,
      26,
      "#fdfdfd",
    );
    this.textNoThanks
      .on("pointerup", () => {
        playSound(this.scene, "incorrect_button");
        this.clickedNoThanks();
      })
      .setInteractive();
    this.add([
      this.holdOverlay,
      this.textKeepPlaying,
      this.textHold,
      this.coinShine,
      this.buttonPlayOn,
      this.textNoThanks,
    ]);
  }
  clickedNoThanks() {
    this.textNoThanks.disableInteractive();
    this.buttonPlayOn.lock();
    this.hideContainer(() => {
      this.scene.tweenDarkOverlay(!0);
      this.scene.containerGameOver.updateGameOver(!1);
      this.scene.setGameOverVisibility(!0);
    });
  }
  clickedPlayOnAD() {
    this.textNoThanks.disableInteractive();
    this.buttonPlayOn.lock();
    inlHelper.rewardAds.showRewardedAd(
      () => {
        this.scene.revive();
      },
      () => {
        this.clickedNoThanks();
      },
      this,
    );
  }
  clickedPlayOnCoins() {
    Coins >= REVIVE_PRICE
      ? (this.textNoThanks.disableInteractive(),
        this.buttonPlayOn.lock(),
        (Coins -= REVIVE_PRICE),
        this.scene.updateCoins(),
        this.scene.revive(),
        playSound(this.scene, "navigation_up"))
      : (BlinkRedTween(this.scene, this.buttonPlayOn.texts[0], 250),
        playSound(this.scene, "incorrect_button"));
  }
  updateCoins() {
    this.textCoins?.setText(Coins);
  }
  resize(a) {
    const b = Math.min(a.width / 550, 1);
    this.containerLevelUI?.setScale(b);
    this.containerLevelUI?.setPosition(0, -a.height / 2 + 62 * b);
  }
}

src.register("features.modals.REVIVE_PRICE", REVIVE_PRICE);
src.register("features.modals.ContainerKeepPlaying", ContainerKeepPlaying);
src.expose({ REVIVE_PRICE, ContainerKeepPlaying });

export { REVIVE_PRICE, ContainerKeepPlaying };
