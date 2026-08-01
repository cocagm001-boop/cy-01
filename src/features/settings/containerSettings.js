const POPUP_ATLAS = "popup-sprite";
const BUTTON_TEXT_COLOR = "#ffffff";
const BUTTON_FONT_SIZE = 34;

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

    this.buttonExit = new GameButton(
      this.scene,
      173,
      -237,
      "close-button-brown",
      () => this.scene.setSettingsVisibility(false),
      this,
      "navigation_back",
      1.05,
      { textureKey: POPUP_ATLAS },
    );
    this.buttonExit.addIcon("close-button-icon", 0.72, 0, 0, POPUP_ATLAS);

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

    this.buttonMusic = this.createPopupButton({
      y: -125,
      title: "MUSIC",
      icon: this.getMusicIcon(),
      onClick: () => this.toggleMusic(),
    });

    this.buttonSound = this.createPopupButton({
      y: 5,
      title: "SOUND",
      icon: this.getSoundIcon(),
      onClick: () => this.toggleSound(),
    });

    this.buttonHome = this.createPopupButton({
      y: 110,
      width: 257,
      title: "HOME",
      icon: "setup-home-icon",
      background: "blue-button-257x84",
      pressed: "blue-button-257x84-pressed",
      iconX: -62,
      textX: 36,
      textWidth: 134,
      onClick: () => this.scene.goHome(),
    });

    this.buttonRestart = this.createPopupButton({
      y: 220,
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
    iconX = -130,
    textX = 50,
    textWidth = 230,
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
      { textureKey: POPUP_ATLAS, pressedFrame: pressed },
    );

    button.addIcon(icon, 0.86, iconX, 0, POPUP_ATLAS);
    button.addText(
      title,
      BUTTON_FONT_SIZE,
      BUTTON_TEXT_COLOR,
      textX,
      -1,
      true,
      textWidth / button.background.width,
    ).setShadow(2, 3, "#366529", 2);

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
