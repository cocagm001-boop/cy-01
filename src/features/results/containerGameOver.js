// Constants for game rewards
const LOST_GAME_COINS = 8;
const WON_GAME_COINS = 20;

// UI layout constants
const POSITIONS = {
  TITLE_Y: -320,
  LEVEL_Y: -270,
  COIN_Y: -55,
  CLAIM_BUTTON_Y: 320,
};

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
    this.createClaimButton();
    this.createCoinShineParticles();

    // Add all children to the container
    this.add([
      this.textWon,
      this.textLost,
      this.textLevel,
      this.coinShine,
      this.coinIcon,
      this.textCoins,
      this.buttonClaim,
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
    );
    this.coinIcon = new GameImage(
      this.scene,
      0,
      POSITIONS.COIN_Y,
      "coins_icon",
      0.7,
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
    ).setStroke("#2f47d4", 8);
  }

  createClaimButton() {
    this.buttonClaim = new GameButton(
      this.scene,
      0,
      POSITIONS.CLAIM_BUTTON_Y,
      "green_btn",
      () => this.clickedClaim(),
      this,
    );
    this.buttonClaim.addText("CLAIM", 36, "#fdfdfd");
    this.buttonClaim.texts[0].setStroke("#23750b", 6);

    ButtonShakeTween(this.scene, this.buttonClaim, -6, 250, 1250, -1);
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
  }

  // ---- Reward handling ----

  clickedClaim() {
    this.buttonClaim.lock();
    this.getRewards();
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
