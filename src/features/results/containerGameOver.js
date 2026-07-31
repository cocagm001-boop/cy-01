const LOST_GAME_COINS = 8,
  WON_GAME_COINS = 20;
class ContainerGameOver extends GameContainer {
  constructor(a, b = 0, e = 0) {
    super(a, b, e);
    a.add.existing(this);
    this.scene = a;
    this.initContainer();
  }
  initContainer() {
    this.textWon = new DecoratedGameText(this.scene, 0, -320, "YOU_WON", {
      strokeUp: "#ffd44d",
      strokeDown: "#d35f00",
      strokeBg: "#ffa300",
      strokeText: "#a05700",
      text: "#fdfdfd",
    });
    this.textLost = new DecoratedGameText(this.scene, 0, -320, "YOU_LOST", {
      strokeUp: "#DD1F00",
      strokeDown: "#720000",
      strokeBg: "#BC0000",
      strokeText: "#751e00",
      text: "#fdfdfd",
    });
    this.textLevel = new GameText(
      this.scene,
      0,
      -270,
      "LEVEL 1",
      250,
      24,
      "#fdfdfd",
      !1,
    );
    this.coinShine = new GameImage(this.scene, 0, -55, "shine", 0.8);
    this.coinIcon = new GameImage(this.scene, 0, -55, "coins_icon", 0.7);
    this.textCoins = new GameText(
      this.scene,
      60,
      -15,
      "",
      100,
      40,
      "#fdfdfd",
      !1,
    ).setStroke("#2f47d4", 8);
    this.rewardContainer = this.scene.add.container(0, 132);
    this.rewardBar = new GameImage(this.scene, 0, 0, "reward_bar", 0.85);
    this.rewardPointer = new GameImage(
      this.scene,
      -170,
      38,
      "reward_bar1",
      0.85,
    );
    this.rewardTween = this.scene.tweens.add({
      targets: this.rewardPointer,
      x: 170,
      yoyo: !0,
      repeat: -1,
      duration: 500,
    });
    this.rewardTexts = [];
    this.rewardTexts.push(
      new GameText(this.scene, -144, -4, "x2", 50, 30, "#fdfdfd", !1).setStroke(
        "#be0600",
        5,
      ),
    );
    this.rewardTexts.push(
      new GameText(this.scene, -72, -4, "x3", 50, 30, "#fdfdfd", !1).setStroke(
        "#bf4000",
        5,
      ),
    );
    this.rewardTexts.push(
      new GameText(this.scene, 0, -4, "x5", 50, 30, "#fdfdfd", !1).setStroke(
        "#397300",
        5,
      ),
    );
    this.rewardTexts.push(
      new GameText(this.scene, 72, -4, "x3", 50, 30, "#fdfdfd", !1).setStroke(
        "#bf4000",
        5,
      ),
    );
    this.rewardTexts.push(
      new GameText(this.scene, 144, -4, "x2", 50, 30, "#fdfdfd", !1).setStroke(
        "#be0600",
        5,
      ),
    );
    this.rewardContainer.add([
      this.rewardBar,
      ...this.rewardTexts,
      this.rewardPointer,
    ]);
    this.buttonClaim = new GameButton(
      this.scene,
      0,
      320,
      "green_btn",
      () => {
        this.clickedClaim();
      },
      this,
    );
    this.buttonClaim.addText("CLAIM", 36, "#fdfdfd");
    this.buttonClaim.texts[0].setStroke("#23750b", 6);
    inlHelper.rewardAds.active &&
      this.buttonClaim.addIcon("ad_icon", 1, 120, -55);
    ButtonShakeTween(this.scene, this.buttonClaim, -6, 250, 1250, -1);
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
    this.confettiParticles = this.scene.add.particles("spritesheet");
    this.confettiEmmiterL = this.confettiParticles.createEmitter({
      frame: ["blue", "green", "red", "yellow"],
      lifespan: { min: 1e3, max: 1500 },
      angle: { min: -70, max: -30 },
      speed: { min: 3600, max: 4e3 },
      gravityY: 6e3,
      maxVelocityX: { min: 100, max: 300 },
      scale: { start: 1, end: 0.6 },
      rotate: { start: 0, end: 720 },
      frequency: -1,
      on: !1,
    });
    this.confettiEmmiterR = this.confettiParticles.createEmitter({
      frame: ["blue", "green", "red", "yellow"],
      lifespan: { min: 1e3, max: 1500 },
      angle: { min: -150, max: -110 },
      speed: { min: 3600, max: 4e3 },
      gravityY: 6e3,
      maxVelocityX: { min: 100, max: 300 },
      scale: { start: 1, end: 0.6 },
      rotate: { start: 0, end: -720 },
      frequency: -1,
      on: !1,
    });
    this.add([
      this.textWon,
      this.textLost,
      this.textLevel,
      this.coinShine,
      this.coinIcon,
      this.textCoins,
      this.rewardContainer,
      this.buttonClaim,
      this.textNoThanks,
    ]);
    this.coinShineTweens();
  }
  coinShineTweens() {
    this.scene.tweens.add({
      targets: this.coinShine,
      angle: 360,
      duration: 15e3,
      repeat: -1,
      ease: "Linear",
    });
    this.scene.tweens.add({
      targets: this.coinShine,
      scaleX: 1,
      scaleY: 1,
      duration: 2500,
      yoyo: !0,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    const a = this.scene.add.particles("spritesheet", {
      frame: ["shiny"],
      lifespan: 1e3,
      speed: { min: 20, max: 40 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 },
      gravityY: -50,
      frequency: 400,
      blendMode: "ADD",
      emitZone: { type: "random", source: new Phaser.Geom.Circle(0, -50, 70) },
    });
    this.add(a);
  }
  updateGameOver(a) {
    this.textWon.setVisible(a);
    this.textLost.setVisible(!a);
    this.textLevel.setText(STR("LEVEL") + String(CurrentLevel + (a ? -1 : 0)));
    this.textCoins.setText(a ? WON_GAME_COINS : LOST_GAME_COINS);
    this.rewardCoins = a ? WON_GAME_COINS : LOST_GAME_COINS;
    this.buttonClaim.unlock();
    this.textNoThanks.setInteractive();
    this.buttonClaim.icons[0]?.setVisible(inlHelper.rewardAds.active && a);
    this.textNoThanks.setVisible(inlHelper.rewardAds.active && a);
    this.rewardContainer.setVisible(inlHelper.rewardAds.active && a);
    this.rewardTween.play();
  }
  increaseRewards() {
    this.confettiEmmiterL.emitParticleAt(
      50,
      this.scene.cameras.main.height,
      20,
    );
    this.confettiEmmiterR.emitParticleAt(
      this.scene.cameras.main.width - 50,
      this.scene.cameras.main.height,
      20,
    );
    const a = Math.abs(this.rewardPointer.x);
    this.rewardCoins =
      36 > a
        ? 5 * this.rewardCoins
        : 107 > a
          ? 3 * this.rewardCoins
          : 2 * this.rewardCoins;
    HighlightTween(
      this.scene,
      this.rewardPointer,
      500,
      1.25,
      0,
      () => {
        this.textCoins.setText(this.rewardCoins);
        playSound(this.scene, "reward");
        HighlightTween(this.scene, this.textCoins, 500, 1.25);
      },
      this,
    );
    this.scene.time.delayedCall(1400, () => this.getRewards());
  }
  clickedClaim() {
    this.buttonClaim.lock();
    this.textNoThanks.disableInteractive();
    this.textNoThanks.visible
      ? (this.rewardTween.stop(),
        this.textNoThanks.setVisible(!1),
        this.buttonClaim.icons[0].setVisible(!1),
        inlHelper.rewardAds.showRewardedAd(
          this.increaseRewards,
          () => {
            this.buttonClaim.unlock();
          },
          this,
        ))
      : (this.getRewards(),
        this.rewardCoins === LOST_GAME_COINS &&
          inlHelper.ads.triggerAdPoint({ adType: AD_TYPES.GAME_OVER }));
  }
  clickedNoThanks() {
    this.buttonClaim.lock();
    this.textNoThanks.disableInteractive();
    this.getRewards();
    inlHelper.ads.triggerAdPoint({ adType: AD_TYPES.GAME_OVER });
  }
  getRewards() {
    this.scene.rewardNewCoins = Coins + this.rewardCoins;
    this.scene.loadLevel();
  }
  resize(a) {}
}

src.register("features.results.gameOverRewards", { LOST_GAME_COINS, WON_GAME_COINS });
src.register("features.results.ContainerGameOver", ContainerGameOver);
src.expose({ LOST_GAME_COINS, WON_GAME_COINS, ContainerGameOver });

export { LOST_GAME_COINS, WON_GAME_COINS, ContainerGameOver };
