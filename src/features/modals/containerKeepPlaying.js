import RexNinePatch from "phaser3-rex-plugins/plugins/ninepatch.js";

// Constants used throughout the class
const REVIVE_PRICE = 25;
const PLAY_ON_AD_BONUS_COINS = 80;
const MESSAGE_TEXT_Y = 0;
const KEEP_PLAYING_Y = -320;
const NO_THANKS_Y = 460;
const PLAY_ON_BUTTON_Y = 320;
const PLAY_ON_BUTTON_OFFSET_X = 122;
const PLAY_ON_BUTTON_SCALE = 0.72;
const PLAY_ON_AD_BONUS_Y = 392;
const PLAY_ON_AD_BONUS_WIDTH = 132;
const PLAY_ON_AD_BONUS_HEIGHT = 34;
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
    this.createPlayOnWithAdBonus();
    this.createCoinsUI();

    // this.createCoinShine();
    this.createTextNoThanks();

    // Add all children to the container
    this.add([
      this.textKeepPlaying,
      this.textProgressMessage,
      // this.coinShine,
      this.buttonPlayOn,
      this.buttonPlayOnWithAd,
      this.playOnWithAdBonus,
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
      "green-button-outline-normal",
      () => this.clickedPlayOnCoins(),
      this,
      "",
      1,
      {
        textureKey: "popup-sprite",
        pressedFrame: "green-button-outline-pressed",
      },
    );
    this.buttonPlayOn.setBaseScale(PLAY_ON_BUTTON_SCALE);
    const buttonText = STR("PLAY_ON") + " " + REVIVE_PRICE;
    this.buttonPlayOn.addText(buttonText, 30, "#fdfdfd", -24, 0, true, 0.56);
    this.buttonPlayOn.texts[0].setStroke("#23750b", 6);
    this.buttonPlayOn.addIcon(
      "game-hud-coin-icon",
      0.7,
      92,
      0,
      "game-hud-sprite",
    );
  }

  createPlayOnWithAdButton() {
    this.buttonPlayOnWithAd = new GameButton(
      this.scene,
      PLAY_ON_BUTTON_OFFSET_X,
      PLAY_ON_BUTTON_Y,
      "green-button-outline-normal",
      () => this.clickedPlayOnWithAd(),
      this,
      "",
      1,
      {
        textureKey: "popup-sprite",
        pressedFrame: "green-button-outline-pressed",
      },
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
    this.buttonPlayOnWithAd.addIcon("ad_icon", 0.7, -86, 0, "popup-sprite");
  }

  createPlayOnWithAdBonus() {
    this.playOnWithAdBonus = this.scene.add.container(
      PLAY_ON_BUTTON_OFFSET_X,
      PLAY_ON_AD_BONUS_Y,
    );

    const background = new RexNinePatch(this.scene, {
      x: 0,
      y: 0,
      width: PLAY_ON_AD_BONUS_WIDTH,
      height: PLAY_ON_AD_BONUS_HEIGHT,
      key: "game-hud-sprite",
      baseFrame: "game-hud-header-label-wrap",
      columns: [50, undefined, 50],
      rows: [20, undefined, 20],
      preserveRatio: true,
      stretchMode: "scale",
    });

    const coinIcon = new GameImage(
      this.scene,
      -42,
      0,
      "game-hud-coin-icon",
      0.34,
      "game-hud-sprite",
    );
    const bonusText = new GameText(
      this.scene,
      18,
      0,
      `+${PLAY_ON_AD_BONUS_COINS} BONUS`,
      88,
      17,
      "#b37d00",
      false,
    ).setOrigin(0.5);

    this.playOnWithAdBonus.add([background, coinIcon, bonusText]);
  }

  createCoinsUI() {
    this.balanceUI = new ContainerBalanceUI(this.scene, 0, 0, () => {}, false);
    this.balanceUI.buttonCoins.background.disableInteractive();
    this.buttonCoins = this.balanceUI.buttonCoins;
    this.textCoins = this.balanceUI.textCoins;
    this.iconCoins = this.balanceUI.iconCoins;
    this.add(this.balanceUI);
  }

  // createCoinShine() {
  //   this.coinShine = new GameImage(this.scene, 0, PLAY_ON_BUTTON_Y, "shine", 1);

  //   // Rotate continuously
  //   this.scene.tweens.add({
  //     targets: this.coinShine,
  //     angle: 360,
  //     duration: SHINE_ROTATION_DURATION,
  //     repeat: -1,
  //     ease: "Linear",
  //   });

  //   // Pulse scale
  //   this.scene.tweens.add({
  //     targets: this.coinShine,
  //     scaleX: 1.25,
  //     scaleY: 1.25,
  //     duration: SHINE_PULSE_DURATION,
  //     yoyo: true,
  //     repeat: -1,
  //     ease: "Sine.easeInOut",
  //   });
  // }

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
    PlatformGame.showInterstitialAd({
      placement: "keep_playing_close",
      onOpened: () => {
        SceneGame.instance.onGamePauseAD();
      },
      onClosed: () => {
        this.hideContaienrAfterAd();
      },
      onFailed: () => {
        this.hideContaienrAfterAd();
      },
    });
  }

  hideContaienrAfterAd() {
    SceneGame.instance.onGameResumeAD();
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

    let rewarded = false;
    PlatformGame.showRewardedAd({
      placement: "revive",
      onRewarded: () => {
        rewarded = true;
      },
      onOpened: () => {
        SceneGame.instance.onGamePauseAD();
      },
      onClosed: () => {
        SceneGame.instance.onGameResumeAD();
        if (rewarded) {
          playSound(this.scene, "reward");
          this.scene.rewardCoins(PLAY_ON_AD_BONUS_COINS, () => {
            this.scene.revive();
          });
        } else {
          this.restoreActions();
        }
      },
      onFailed: () => {
        SceneGame.instance.onGameResumeAD();
        this.restoreActions();
        playSound(this.scene, "incorrect_button");
      },
    });
  }

  restoreActions() {
    this.textNoThanks.setInteractive({ useHandCursor: true });
    this.buttonPlayOn.unlock();
    this.buttonPlayOnWithAd.unlock();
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
      const offset = ContainerTopUI.BUTTON_OFFSET * scale;
      this.balanceUI.setBaseScale(scale);
      this.balanceUI.setPosition(width / 2 - offset - 50, -height / 2 + offset);
    }
  }
}

// Global registration and export (unchanged)
src.register("features.modals.REVIVE_PRICE", REVIVE_PRICE);
src.register("features.modals.ContainerKeepPlaying", ContainerKeepPlaying);
src.expose({ PLAY_ON_AD_BONUS_COINS, REVIVE_PRICE, ContainerKeepPlaying });

export { PLAY_ON_AD_BONUS_COINS, REVIVE_PRICE, ContainerKeepPlaying };
