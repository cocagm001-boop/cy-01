// Constants for game rewards
const LOST_GAME_COINS = 12;
const WON_GAME_COINS = 30;

// UI layout constants
const POSITIONS = {
  TITLE_Y: -320,
  LEVEL_Y: -270,
  COIN_Y: -55,
  REWARD_CONTAINER_Y: 132,
  CLAIM_BUTTON_Y: 320,
  NO_THANKS_Y: 460,
};

const REWARD_TEXTS = [
  { label: "x2", x: -144, strokeColor: "#be0600" },
  { label: "x3", x: -72, strokeColor: "#bf4000" },
  { label: "x5", x: 0, strokeColor: "#397300" },
  { label: "x3", x: 72, strokeColor: "#bf4000" },
  { label: "x2", x: 144, strokeColor: "#be0600" },
];

const COLORS = {
  WON: {
    strokeUp: "#ffd44d",
    strokeDown: "#d35f00",
    strokeBg: "#ffa300",
    strokeText: "#a05700",
    text: "#fdfdfd",
  },
  LOST: {
    strokeUp: "#DD1F00",
    strokeDown: "#720000",
    strokeBg: "#BC0000",
    strokeText: "#751e00",
    text: "#fdfdfd",
  },
};

class ContainerGameOver extends GameContainer {
  constructor(scene, x = 0, y = 0) {
    super(scene, x, y);
    scene.add.existing(this);
    this.scene = scene;
    this.rewardCoins = 0;
    this.initContainer();
  }

  initContainer() {
    this.createTitleTexts();
    this.createLevelText();
    this.createCoinDisplay();
    this.createRewardBar();
    this.createClaimButton();
    this.createNoThanksText();
    this.createConfettiParticles();
    this.createCoinShineParticles();

    // Add all children to the container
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

    this.startCoinShineTweens();
  }

  // ---- Creation methods ----

  createTitleTexts() {
    this.textWon = new DecoratedGameText(
      this.scene,
      0,
      POSITIONS.TITLE_Y,
      "YOU_WON",
      COLORS.WON,
    );
    this.textLost = new DecoratedGameText(
      this.scene,
      0,
      POSITIONS.TITLE_Y,
      "YOU_LOST",
      COLORS.LOST,
    );
  }

  createLevelText() {
    this.textLevel = new GameText(
      this.scene,
      0,
      POSITIONS.LEVEL_Y,
      "LEVEL 1",
      250,
      24,
      "#fdfdfd",
      false,
    );
  }

  createCoinDisplay() {
    this.coinShine = new GameImage(
      this.scene,
      0,
      POSITIONS.COIN_Y,
      "shine",
      0.8,
      "game-hud-sprite",
    );
    this.coinIcon = new GameImage(
      this.scene,
      0,
      POSITIONS.COIN_Y,
      "shop-bunch-coin-2",
      0.7,
      "game-hud-sprite",
    );
    this.textCoins = new GameText(
      this.scene,
      60,
      -15,
      "",
      100,
      40,
      "#fdfdfd",
      false,
    ).setStroke("#662fd4", 8);
  }

  createRewardBar() {
    this.rewardContainer = this.scene.add.container(
      0,
      POSITIONS.REWARD_CONTAINER_Y,
    );
    this.rewardBar = new GameImage(
      this.scene,
      0,
      -8,
      "reward_bar",
      0.85,
      "game-hud-sprite",
    );
    this.rewardPointer = new GameImage(
      this.scene,
      -170,
      38,
      "reward_bar1",
      0.85,
      "game-hud-sprite",
    );

    // Create reward multiplier texts
    this.rewardTexts = REWARD_TEXTS.map(({ label, x, strokeColor }) =>
      new GameText(
        this.scene,
        x,
        -4,
        label,
        50,
        30,
        "#fdfdfd",
        false,
      ).setStroke(strokeColor, 5),
    );

    // Add all elements to the reward container
    this.rewardContainer.add([
      this.rewardBar,
      ...this.rewardTexts,
      this.rewardPointer,
    ]);

    // Tween for the pointer
    this.rewardTween = this.scene.tweens.add({
      targets: this.rewardPointer,
      x: 170,
      yoyo: true,
      repeat: -1,
      duration: 500,
    });
  }

  createClaimButton() {
    this.buttonClaim = new GameButton(
      this.scene,
      0,
      POSITIONS.CLAIM_BUTTON_Y,
      "green-button-outline-normal",
      () => this.clickedClaim(),
      this,
      "",
      1,
      {
        textureKey: "popup-sprite",
        pressedFrame: "green-button-outline-pressed",
      },
    );
    this.buttonClaim.addText("CLAIM", 36, "#fdfdfd");
    this.buttonClaim.texts[0].setStroke("#23750b", 6);

    if (PlatformGame.isRewardAdAvailable()) {
      this.buttonClaim.addIcon("ad_icon", 0.8, 120, -55, "popup-sprite");
    }

    ButtonShakeTween(this.scene, this.buttonClaim, -6, 250, 1250, -1);
  }

  createNoThanksText() {
    this.textNoThanks = new GameText(
      this.scene,
      0,
      POSITIONS.NO_THANKS_Y,
      "NO_THANKS",
      250,
      26,
      "#fdfdfd",
    );
    this.textNoThanks
      .on("pointerup", () => {
        playSound(this.scene, "incorrect_button");
        this.onClickNoTanksAction();
      })
      .setInteractive();
  }

  createConfettiParticles() {
    this.confettiParticles = this.scene.add.particles("spritesheet");

    const confettiConfig = (angleMin, angleMax, rotate) => ({
      frame: ["blue", "green", "red", "yellow"],
      lifespan: { min: 1000, max: 1500 },
      angle: { min: angleMin, max: angleMax },
      speed: { min: 3600, max: 4000 },
      gravityY: 6000,
      maxVelocityX: { min: 100, max: 300 },
      scale: { start: 1, end: 0.6 },
      rotate: { start: 0, end: rotate },
      frequency: -1,
      on: false,
    });

    this.confettiEmitterL = this.confettiParticles.createEmitter(
      confettiConfig(-70, -30, 720),
    );
    this.confettiEmitterR = this.confettiParticles.createEmitter(
      confettiConfig(-150, -110, -720),
    );
  }

  createCoinShineParticles() {
    const particles = this.scene.add.particles("spritesheet", {
      frame: ["shiny"],
      lifespan: 1000,
      speed: { min: 20, max: 40 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 },
      gravityY: -50,
      frequency: 400,
      blendMode: "ADD",
      emitZone: {
        type: "random",
        source: new Phaser.Geom.Circle(0, -50, 70),
      },
    });
    this.add(particles);
  }

  // ---- Tween methods ----

  startCoinShineTweens() {
    // Rotation tween
    this.scene.tweens.add({
      targets: this.coinShine,
      angle: 360,
      duration: 15000,
      repeat: -1,
      ease: "Linear",
    });

    // Scale pulse tween
    this.scene.tweens.add({
      targets: this.coinShine,
      scaleX: 1,
      scaleY: 1,
      duration: 2500,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  // ---- Public update method ----

  updateGameOver(won) {
    this.textWon.setVisible(won);
    this.textLost.setVisible(!won);
    this.textLevel.setText(`${STR("LEVEL")} ${CurrentLevel + (won ? -1 : 0)}`);

    const coins = won ? WON_GAME_COINS : LOST_GAME_COINS;
    this.textCoins.setText(coins);
    this.rewardCoins = coins;

    this.buttonClaim.unlock();
    this.textNoThanks.setInteractive();

    const showReward = PlatformGame.isRewardAdAvailable() && won;
    this.buttonClaim.icons[0]?.setVisible(showReward);
    this.textNoThanks.setVisible(showReward);
    this.rewardContainer.setVisible(showReward);
    this.rewardTween.play();
  }

  // ---- Reward handling ----

  increaseRewards() {
    const { width, height } = this.scene.cameras.main;
    this.confettiEmitterL.emitParticleAt(50, height, 20);
    this.confettiEmitterR.emitParticleAt(width - 50, height, 20);

    const distance = Math.abs(this.rewardPointer.x);
    let multiplier = 1;
    if (distance < 36) multiplier = 5;
    else if (distance < 107) multiplier = 3;
    else multiplier = 2;

    this.rewardCoins *= multiplier;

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

    if (this.textNoThanks.visible) {
      this.rewardTween.stop();
      this.textNoThanks.setVisible(false);
      this.buttonClaim.icons[0]?.setVisible(false);

      let rewarded = false;
      PlatformGame.showRewardedAd({
        placement: "game_over_multiplier",
        onOpened: () => {
          SceneGame.instance.onGamePauseAD();
        },
        onRewarded: () => {
          rewarded = true;
        },
        onClosed: () => {
          SceneGame.instance.onGameResumeAD();
          if (rewarded) {
            this.increaseRewards();
          } else {
            this.restoreRewardClaim();
          }
        },
        onFailed: () => {
          SceneGame.instance.onGameResumeAD();
          this.restoreRewardClaim();
          playSound(this.scene, "incorrect_button");
        },
      });
    } else {
      this.getRewards();
    }
  }

  onClickNoTanksAction() {
    PlatformGame.showInterstitialAd({
      placement: "game_over_close",
      onOpened: () => {
        SceneGame.instance.onGamePauseAD();
      },
      onClosed: () => {
        this.clickedNoThanks();
      },
      onFailed: () => {
        this.clickedNoThanks();
      },
    });
  }

  clickedNoThanks() {
    SceneGame.instance.onGameResumeAD();
    this.buttonClaim.lock();
    this.textNoThanks.disableInteractive();
    this.getRewards();
  }

  restoreRewardClaim() {
    this.buttonClaim.unlock();
    this.textNoThanks.setVisible(true);
    this.textNoThanks.setInteractive();
    this.buttonClaim.icons[0]?.setVisible(true);
    this.rewardTween.play();
  }

  getRewards() {
    this.scene.rewardNewCoins = Coins + this.rewardCoins;
    this.scene.loadLevel();
  }

  resize() {
    // Currently empty – kept for compatibility
  }
}

// Registration and export (unchanged)
src.register("features.results.gameOverRewards", {
  LOST_GAME_COINS,
  WON_GAME_COINS,
});
src.register("features.results.ContainerGameOver", ContainerGameOver);
src.expose({ LOST_GAME_COINS, WON_GAME_COINS, ContainerGameOver });

export { LOST_GAME_COINS, WON_GAME_COINS, ContainerGameOver };
