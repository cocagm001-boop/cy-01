// Constants used throughout the class
const REVIVE_PRICE = 25;
const COIN_BAR_Y_OFFSET = 65;
const COIN_TEXT_OFFSET_X = 25;
const COIN_TEXT_OFFSET_Y = -27;
const COIN_ICON_OFFSET_X = -53;
const COIN_ICON_OFFSET_Y = -26;
const HOLD_TEXT_Y = 0;
const KEEP_PLAYING_Y = -320;
const NO_THANKS_Y = 460;
const PLAY_ON_BUTTON_Y = 320;
const SHINE_ROTATION_DURATION = 15000;
const SHINE_PULSE_DURATION = 2500;
const ALPHA_TWEEN_DURATION = 250;
const DEFAULT_FONT_SIZE = 36;
const HOLD_FONT_SIZE = 24;
const COINS_FONT_SIZE = 38;

class ContainerKeepPlaying extends GameContainer {
  /**
   * @param {Phaser.Scene} scene - The scene this container belongs to.
   * @param {number} x - X position (default 0).
   * @param {number} y - Y position (default 0).
   */
  constructor(scene, x = 0, y = 0) {
    super(scene, x, y);
    this.scene = scene;
    scene.add.existing(this);
    this.initContainer();
  }

  initContainer() {
    this.createHoldOverlay();
    this.createTextKeepPlaying();
    this.createTextHold();

    // Conditional button creation based on ad availability
    if (inlHelper.rewardAds.active) {
      this.createPlayOnAdButton();
    } else {
      this.createPlayOnCoinsButton();
      this.createCoinsUI();
    }

    this.createCoinShine();
    this.createTextNoThanks();

    // Add all children to the container
    this.add([
      this.holdOverlay,
      this.textKeepPlaying,
      this.textHold,
      this.coinShine,
      this.buttonPlayOn,
      this.textNoThanks,
    ]);
  }

  // --------------------------------------------------------------------
  // UI Element Creators
  // --------------------------------------------------------------------

  createHoldOverlay() {
    this.holdOverlay = this.scene.add
      .rectangle(0, 0, MAX_WIDTH, MAX_HEIGHT, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setOrigin(0.5);

    this.holdOverlay.on("pointerdown", () => {
      this.scene.tweenDarkOverlay(false);
      AlphaTween(this.scene, this, 1e-4, ALPHA_TWEEN_DURATION);
    });

    this.holdOverlay.on("pointerup", () => {
      this.scene.tweenDarkOverlay(true);
      AlphaTween(this.scene, this, 1, ALPHA_TWEEN_DURATION);
    });
  }

  createTextKeepPlaying() {
    this.textKeepPlaying = new DecoratedGameText(
      this.scene,
      0,
      KEEP_PLAYING_Y,
      "KEEP_PLAYING",
      {
        strokeUp: "#5a72ff",
        strokeDown: "#00009b",
        strokeBg: "#2e5bff",
        strokeText: "#0f0c89",
        text: "#fdfdfd",
      },
    );
  }

  createTextHold() {
    this.textHold = new GameText(
      this.scene,
      0,
      HOLD_TEXT_Y,
      "HOLD",
      400,
      HOLD_FONT_SIZE,
      "#fdfdfd",
    );
  }

  createPlayOnAdButton() {
    this.buttonPlayOn = new GameButton(
      this.scene,
      0,
      PLAY_ON_BUTTON_Y,
      "green_btn",
      () => this.clickedPlayOnAD(),
      this,
    );
    this.buttonPlayOn.addText("PLAY_ON", DEFAULT_FONT_SIZE, "#fdfdfd");
    this.buttonPlayOn.texts[0].setStroke("#23750b", 6);
    this.buttonPlayOn.addIcon("ad_icon", 1, 120, -55);
  }

  createPlayOnCoinsButton() {
    this.buttonPlayOn = new GameButton(
      this.scene,
      0,
      PLAY_ON_BUTTON_Y,
      "green_btn",
      () => this.clickedPlayOnCoins(),
      this,
      "",
    );
    const buttonText = STR("PLAY_ON") + " " + REVIVE_PRICE;
    this.buttonPlayOn.addText(buttonText, 30, "#fdfdfd", -24, 0, true, 0.5);
    this.buttonPlayOn.texts[0].setStroke("#23750b", 6);
    this.buttonPlayOn.addIcon("coin", 0.5, 92);
  }

  createCoinsUI() {
    this.containerLevelUI = this.scene.add.container(
      0,
      -DEFAULT_HEIGHT / 2 + COIN_BAR_Y_OFFSET,
    );

    this.windowCoins = new GameImage(this.scene, 0, -23, "coins_bar");
    this.textCoins = new GameText(
      this.scene,
      COIN_TEXT_OFFSET_X,
      COIN_TEXT_OFFSET_Y,
      Coins,
      110,
      COINS_FONT_SIZE,
      "#2a2a5f",
      false,
    );
    this.iconCoins = new GameImage(
      this.scene,
      COIN_ICON_OFFSET_X,
      COIN_ICON_OFFSET_Y,
      "coin",
      0.5,
    );

    this.containerLevelUI.add([
      this.windowCoins,
      this.textCoins,
      this.iconCoins,
    ]);
    this.add(this.containerLevelUI);
  }

  createCoinShine() {
    this.coinShine = new GameImage(
      this.scene,
      0,
      this.buttonPlayOn.y,
      "shine",
      1,
    );

    // Rotate continuously
    this.scene.tweens.add({
      targets: this.coinShine,
      angle: 360,
      duration: SHINE_ROTATION_DURATION,
      repeat: -1,
      ease: "Linear",
    });

    // Pulse scale
    this.scene.tweens.add({
      targets: this.coinShine,
      scaleX: 1.25,
      scaleY: 1.25,
      duration: SHINE_PULSE_DURATION,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  createTextNoThanks() {
    this.textNoThanks = new GameText(
      this.scene,
      0,
      NO_THANKS_Y,
      "NO_THANKS",
      250,
      26,
      "#fdfdfd",
    )
      .setInteractive({ useHandCursor: true })
      .on("pointerup", () => {
        playSound(this.scene, "incorrect_button");
        this.clickedNoThanks();
      });
  }

  // --------------------------------------------------------------------
  // Click Handlers
  // --------------------------------------------------------------------

  clickedNoThanks() {
    this.textNoThanks.disableInteractive();
    this.buttonPlayOn.lock();
    this.hideContainer(() => {
      this.scene.tweenDarkOverlay(true);
      this.scene.containerGameOver.updateGameOver(false);
      this.scene.setGameOverVisibility(true);
    });
  }

  clickedPlayOnAD() {
    this.textNoThanks.disableInteractive();
    this.buttonPlayOn.lock();
    inlHelper.rewardAds.showRewardedAd(
      () => this.scene.revive(),
      () => this.clickedNoThanks(),
      this,
    );
  }

  clickedPlayOnCoins() {
    if (Coins >= REVIVE_PRICE) {
      this.textNoThanks.disableInteractive();
      this.buttonPlayOn.lock();
      Coins -= REVIVE_PRICE;
      this.scene.updateCoins();
      this.scene.revive();
      playSound(this.scene, "navigation_up");
    } else {
      BlinkRedTween(this.scene, this.buttonPlayOn.texts[0], 250);
      playSound(this.scene, "incorrect_button");
    }
  }

  // --------------------------------------------------------------------
  // Public Methods
  // --------------------------------------------------------------------

  updateCoins() {
    if (this.textCoins) {
      this.textCoins.setText(Coins);
    }
  }

  resize({ width, height }) {
    const scale = Math.min(width / 550, 1);
    if (this.containerLevelUI) {
      this.containerLevelUI.setScale(scale);
      this.containerLevelUI.setPosition(
        0,
        -height / 2 + COIN_BAR_Y_OFFSET * scale,
      );
    }
  }
}

// Global registration and export (unchanged)
src.register("features.modals.REVIVE_PRICE", REVIVE_PRICE);
src.register("features.modals.ContainerKeepPlaying", ContainerKeepPlaying);
src.expose({ REVIVE_PRICE, ContainerKeepPlaying });

export { REVIVE_PRICE, ContainerKeepPlaying };
