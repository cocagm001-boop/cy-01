const POPUP_ATLAS = "popup-sprite";

const BUTTON_TEXT_COLOR = "#ffffff";
const TITLE_TEXT_COLOR = "#8AB7E7";
const BUTTON_FONT_SIZE = 34;

const BUTTON_START_Y = -90;
const BUTTON_VERTICAL_SPACING = 100;
const BUTTON_HORIZONTAL_SPACING = 170; // Spacing for horizontal square buttons

class ContainerSettings extends GameContainer {
  constructor(scene, x = 0, y = 0) {
    super(scene, x, y);

    scene.add.existing(this);

    this.scene = scene;
    this.initContainer();
  }

  initContainer() {
    this.background = new GameImage(
      this.scene,
      0,
      0,
      "solt-popup-bg",
      1,
      POPUP_ATLAS,
    );

    this.settingsTxt = new GameText(
      this.scene,
      0,
      -210,
      "SETTINGS",
      310,
      46,
      TITLE_TEXT_COLOR,
      true,
    ).setStroke("#4A7EB5", 6);

    this.buttonExit = new GameButton(
      this.scene,
      163,
      -237,
      "close-button-brown",
      () => this.closeAfterInterstitial(),
      this,
      "navigation_back",
      1.05,
      { textureKey: POPUP_ATLAS },
    );

    const buttonY = (index) => BUTTON_START_Y + index * BUTTON_VERTICAL_SPACING;

    // Music and Sound placed horizontally on row 0, without titles (icon-only square buttons)
    this.buttonMusic = this.createPopupButton({
      x: -BUTTON_HORIZONTAL_SPACING / 2,
      y: buttonY(0),
      icon: this.getMusicIcon(),
      iconX: 0,
      onClick: () => this.toggleMusic(),
      background: "green-square-button-normal",
      pressed: "green-square-button-pressed",
    });

    this.buttonSound = this.createPopupButton({
      x: BUTTON_HORIZONTAL_SPACING / 2,
      y: buttonY(0),
      icon: this.getSoundIcon(),
      iconX: 0,
      onClick: () => this.toggleSound(),
      background: "green-square-button-normal",
      pressed: "green-square-button-pressed",
    });

    // Shifted down to row 1 and 2 respectively
    this.buttonRestart = this.createPopupButton({
      y: buttonY(1),
      title: "RESTART",
      icon: "setup-restart-icon",
      onClick: () => this.scene.restartLevel(),
    });

    this.buttonHome = this.createPopupButton({
      y: buttonY(2),
      title: "HOME",
      icon: "setup-home-icon",
      background: "blue-button-257x84",
      pressed: "blue-button-257x84-pressed",
      textX: 30,
      textWidth: 125,
      onClick: () => this.scene.goHome(),
    });

    this.add([
      this.background,
      this.settingsTxt,
      this.buttonExit,
      this.buttonMusic,
      this.buttonSound,
      this.buttonHome,
      this.buttonRestart,
    ]);
  }

  closeAfterInterstitial() {
    this.buttonExit.lock?.();

    const closeSettings = () => {
      SceneGame.instance.onGameResumeAD();
      this.buttonExit.unlock?.();
      this.scene.setSettingsVisibility(false);
    };

    PlatformGame.showInterstitialAd({
      placement: "settings_close",
      onOpened: () => {
        SceneGame.instance.onGamePauseAD();
      },
      onClosed: closeSettings,
      onFailed: closeSettings,
    });
  }

  createPopupButton({
    x = 0,
    y,
    title,
    icon,
    onClick,
    background = "green-button-407x131",
    pressed = "green-button-407x131-pressed",
    iconX = -70,
    iconY = 0,
    iconScale = 0.86,
    textX = 32,
    textY = -1,
    textWidth = 220,
  }) {
    const button = new GameButton(
      this.scene,
      x,
      y,
      background,
      onClick,
      this,
      "navigation_up",
      1.03,
      {
        textureKey: POPUP_ATLAS,
        pressedFrame: pressed,
      },
    );

    button.addIcon(icon, iconScale, iconX, iconY, POPUP_ATLAS);

    // Only add text if a title is provided
    if (title) {
      button
        .addText(
          title,
          BUTTON_FONT_SIZE,
          BUTTON_TEXT_COLOR,
          textX,
          textY,
          true,
          textWidth / button.background.width,
        )
        .setShadow(2, 3, "#366529", 2);
    }

    return button;
  }

  toggleMusic() {
    MusicVolume = MusicVolume > 0 ? 0 : 0.5;

    updateMusicVolume();
    GameData.Save();
    this.updateAudioButtons();
  }

  toggleSound() {
    SoundVolume = SoundVolume > 0 ? 0 : 0.5;

    this.scene.updateSoundVolume();
    GameData.Save();
    this.updateAudioButtons();
  }

  updateAudioButtons() {
    this.buttonMusic.icons[0].setTexture(POPUP_ATLAS, this.getMusicIcon());
    this.buttonSound.icons[0].setTexture(POPUP_ATLAS, this.getSoundIcon());
  }

  getMusicIcon() {
    return MusicVolume > 0 ? "setup-music-icon-on" : "setup-music-icon-off";
  }

  getSoundIcon() {
    return SoundVolume > 0 ? "setup-sound-icon-on" : "setup-sound-icon-off";
  }

  showContainer(onComplete, context) {
    this.updateAudioButtons();
    super.showContainer(onComplete, context);
  }
}

src.register("features.settings.ContainerSettings", ContainerSettings);

src.expose({ ContainerSettings });

export { ContainerSettings };
