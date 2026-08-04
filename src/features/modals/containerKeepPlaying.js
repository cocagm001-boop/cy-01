// Constants used throughout the class
const REVIVE_PRICE = 25;
const COIN_BAR_Y_OFFSET = 65;
const MESSAGE_TEXT_Y = 0;
const KEEP_PLAYING_Y = -320;
const NO_THANKS_Y = 460;
const PLAY_ON_BUTTON_Y = 320;
const PLAY_ON_BUTTON_OFFSET_X = 122;
const PLAY_ON_BUTTON_SCALE = 0.72;
const SHINE_ROTATION_DURATION = 15000;
const SHINE_PULSE_DURATION = 2500;
const MESSAGE_FONT_SIZE = 27;
const PROGRESS_MESSAGE =
  "Don't lose your progress!\nKeep going and finish the level!";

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
    this.createTextKeepPlaying();
    this.createTextProgressMessage();

    this.createPlayOnCoinsButton();
    this.createPlayOnWithAdButton();
    this.createCoinsUI();

    this.createCoinShine();
    this.createTextNoThanks();

    // Add all children to the container
    this.add([
      this.textKeepPlaying,
      this.textProgressMessage,
      this.coinShine,
      this.buttonPlayOn,
      this.buttonPlayOnWithAd,
      this.textNoThanks,
    ]);
  }

  // --------------------------------------------------------------------
  // UI Element Creators
  // --------------------------------------------------------------------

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

  createTextProgressMessage() {
    this.textProgressMessage = new GameText(
      this.scene,
      0,
      MESSAGE_TEXT_Y,
      PROGRESS_MESSAGE,
      470,
      MESSAGE_FONT_SIZE,
      "#fdfdfd",
      false,
    );
    this.textProgressMessage.setLineSpacing(-4);
  }

  createPlayOnCoinsButton() {
    this.buttonPlayOn = new GameButton(
      this.scene,
      -PLAY_ON_BUTTON_OFFSET_X,
      PLAY_ON_BUTTON_Y,
      "green_btn",
      () => this.clickedPlayOnCoins(),
      this,
      "",
    );
    this.buttonPlayOn.setBaseScale(PLAY_ON_BUTTON_SCALE);
    const buttonText = STR("PLAY_ON") + " " + REVIVE_PRICE;
    this.buttonPlayOn.addText(buttonText, 30, "#fdfdfd", -24, 0, true, 0.56);
    this.buttonPlayOn.texts[0].setStroke("#23750b", 6);
    this.buttonPlayOn.addIcon("coin", 0.5, 92);
  }

  createPlayOnWithAdButton() {
    this.buttonPlayOnWithAd = new GameButton(
      this.scene,
      PLAY_ON_BUTTON_OFFSET_X,
      PLAY_ON_BUTTON_Y,
      "green_btn",
      () => this.clickedPlayOnWithAd(),
      this,
      "",
    );
    this.buttonPlayOnWithAd.setBaseScale(PLAY_ON_BUTTON_SCALE);
    this.buttonPlayOnWithAd.addText(
      "PLAY_ON",
      30,
      "#fdfdfd",
      20,
      0,
      true,
      0.55,
    );
    this.buttonPlayOnWithAd.texts[0].setStroke("#23750b", 6);
    this.buttonPlayOnWithAd.addIcon("ad_icon", 0.5, -86);
  }

  createCoinsUI() {
    this.balanceUI = new ContainerBalanceUI(
      this.scene,
      0,
      -DEFAULT_HEIGHT / 2 + COIN_BAR_Y_OFFSET,
      () => this.scene.setShopVisibility(true),
    );
    this.buttonCoins = this.balanceUI.buttonCoins;
    this.textCoins = this.balanceUI.textCoins;
    this.iconCoins = this.balanceUI.iconCoins;
    this.add(this.balanceUI);
  }

  createCoinShine() {
    this.coinShine = new GameImage(
      this.scene,
      0,
      PLAY_ON_BUTTON_Y,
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
    this.buttonPlayOnWithAd.lock();
    this.hideContainer(() => {
      this.scene.tweenDarkOverlay(true);
      this.scene.containerGameOver.updateGameOver(false);
      this.scene.setGameOverVisibility(true);
    });
  }

  clickedPlayOnCoins() {
    if (Coins >= REVIVE_PRICE) {
      this.textNoThanks.disableInteractive();
      this.buttonPlayOn.lock();
      this.buttonPlayOnWithAd.lock();
      Coins -= REVIVE_PRICE;
      this.scene.updateCoins();
      this.scene.revive();
      playSound(this.scene, "navigation_up");
    } else {
      BlinkRedTween(this.scene, this.buttonPlayOn.texts[0], 250);
      playSound(this.scene, "incorrect_button");
    }
  }

  clickedPlayOnWithAd() {
    this.textNoThanks.disableInteractive();
    this.buttonPlayOn.lock();
    this.buttonPlayOnWithAd.lock();
    this.scene.revive();
    playSound(this.scene, "reward");
  }

  // --------------------------------------------------------------------
  // Public Methods
  // --------------------------------------------------------------------

  updateCoins() {
    this.balanceUI?.updateCoins();
  }

  resize({ width, height }) {
    const scale = Math.min(width / 550, 1);
    if (this.balanceUI) {
      this.balanceUI.setBaseScale(scale);
      this.balanceUI.setPosition(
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
