const POPUP_ATLAS = "popup-sprite";

const BUTTON_TEXT_COLOR = "#ffffff";
const BUTTON_FONT_SIZE = 34;

const BUTTON_START_Y = -120;
const BUTTON_VERTICAL_SPACING = 100;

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
      BUTTON_TEXT_COLOR,
      true,
    ).setShadow(2, 3, "#6d3f22", 3);

    this.buttonExit = new GameButton(
      this.scene,
      163,
      -237,
      "close-button-brown",
      () => this.scene.setSettingsVisibility(false),
      this,
      "navigation_back",
      1.05,
      { textureKey: POPUP_ATLAS },
    );

    const buttonY = (index) => BUTTON_START_Y + index * BUTTON_VERTICAL_SPACING;

    this.buttonMusic = this.createPopupButton({
      y: buttonY(0),
      title: "MUSIC",
      icon: this.getMusicIcon(),
      onClick: () => this.toggleMusic(),
    });

    this.buttonSound = this.createPopupButton({
      y: buttonY(1),
      title: "SOUND",
      icon: this.getSoundIcon(),
      onClick: () => this.toggleSound(),
    });

    this.buttonHome = this.createPopupButton({
      y: buttonY(2),
      title: "HOME",
      icon: "setup-home-icon",
      background: "blue-button-257x84",
      pressed: "blue-button-257x84-pressed",

      // Layout adapted for the narrower button.
      // iconX: -62,
      textX: 30,
      textWidth: 125,

      onClick: () => this.scene.goHome(),
    });

    this.buttonRestart = this.createPopupButton({
      y: buttonY(3),
      title: "RESTART",
      icon: "setup-restart-icon",
      onClick: () => this.scene.restartLevel(),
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
