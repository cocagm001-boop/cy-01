class ContainerSettings extends GameContainer {
  constructor(a, b = 0, e = 0) {
    super(a, b, e);
    a.add.existing(this);
    this.scene = a;
    this.initContainer();
  }
  initContainer() {
    this.background = this.scene.add
      .sprite(0, -410, "spritesheet", "settings_tab")
      .setOrigin(0.5, 0);
    this.buttonExit = new GameButton(
      this.scene,
      220,
      -390,
      "x_btn",
      () => {
        this.scene.setSettingsVisibility(!1);
      },
      this,
      "navigation_back",
    );
    this.settingsTxt = new GameText(
      this.scene,
      0,
      -350,
      "SETTINGS",
      280,
      48,
      "#fff",
      !0,
    );
    this.musicSliderLogo = new GameImage(
      this.scene,
      -120,
      -125,
      0 < MusicVolume ? "music_on" : "music_off",
    );
    this.musicSliderBackground = new GameImage(
      this.scene,
      55,
      -125,
      "sound_bar1",
    );
    this.musicSliderForeground = new GameImage(
      this.scene,
      55,
      -126,
      "sound_bar2",
    );
    this.musicSliderForeground.setCrop(
      0,
      0,
      MusicVolume * this.musicSliderForeground.width,
      this.musicSliderForeground.height,
    );
    this.musicSlider = new GameImage(this.scene, 55, -126, "sound_bar3");
    this.musicSlider.slider = this.scene.plugins
      .get("rexsliderplugin")
      .add(this.musicSlider, {
        endPoints: [
          {
            x:
              this.musicSlider.x -
              this.musicSliderBackground.displayWidth / 2 +
              20,
            y: this.musicSlider.y,
          },
          {
            x:
              this.musicSlider.x +
              this.musicSliderBackground.displayWidth / 2 -
              20,
            y: this.musicSlider.y,
          },
        ],
        value: MusicVolume,
      });
    this.soundSliderLogo = new GameImage(
      this.scene,
      -120,
      -230,
      0 < SoundVolume ? "sound_on" : "sound_off",
    );
    this.soundSliderBackground = new GameImage(
      this.scene,
      55,
      -230,
      "sound_bar1",
    );
    this.soundSliderForeground = new GameImage(
      this.scene,
      55,
      -231,
      "sound_bar2",
    );
    this.soundSliderForeground.setCrop(
      0,
      0,
      SoundVolume * this.soundSliderForeground.width,
      this.soundSliderForeground.height,
    );
    this.soundSlider = new GameImage(this.scene, 55, -231, "sound_bar3");
    this.soundSlider.slider = this.scene.plugins
      .get("rexsliderplugin")
      .add(this.soundSlider, {
        endPoints: [
          {
            x:
              this.soundSlider.x -
              this.musicSliderBackground.displayWidth / 2 +
              20,
            y: this.soundSlider.y,
          },
          {
            x:
              this.soundSlider.x +
              this.musicSliderBackground.displayWidth / 2 -
              20,
            y: this.soundSlider.y,
          },
        ],
        value: SoundVolume,
      });
    this.languageText = new GameText(
      this.scene,
      0,
      -10,
      "LANGUAGE",
      250,
      36,
      "#fdfdfd",
    );
    this.languageWindow = new GameImage(
      this.scene,
      0,
      -10,
      "language_bar",
      0.9,
    );
    this.buttonLeft = new GameButton(
      this.scene,
      -161,
      -10,
      "arrow_left",
      () => {
        this.changeLanguage(-1);
      },
      this,
    );
    this.buttonLeft.setHitArea(40);
    this.buttonRight = new GameButton(
      this.scene,
      161,
      -10,
      "arrow_right",
      () => {
        this.changeLanguage(1);
      },
      this,
    );
    this.buttonRight.setHitArea(40);
    this.buttonLeft.setBaseScale(0.85);
    this.buttonRight.setBaseScale(0.85);
    this.add([
      this.background,
      this.settingsTxt,
      this.musicSliderLogo,
      this.musicSliderBackground,
      this.musicSliderForeground,
      this.musicSlider,
      this.soundSliderLogo,
      this.soundSliderBackground,
      this.soundSliderForeground,
      this.soundSlider,
      this.languageWindow,
      this.buttonExit,
      this.buttonLeft,
      this.buttonRight,
      this.languageText,
    ]);
    gameConfig.inlLogoAllowed &&
      ((this.logo = this.scene.add.image(0, 110, "spritesheet", "logo_inl")),
      this.add(this.logo));
    this.musicSlider.slider.on("valuechange", () => {
      this.updateMusicSlider();
    });
    this.musicSlider.on("pointerover", () => {
      this.musicSlider.setScale(1.15);
    });
    this.musicSlider.on("pointerout", () => {
      this.musicSlider.setScale(1);
      this.musicValueChanged &&
        (GameData.Save(), updateMusicVolume(), (this.musicValueChanged = !1));
    });
    this.musicSliderLogo
      .on("pointerdown", () => {
        0 < MusicVolume
          ? ((this.previousMusicVolume = MusicVolume),
            (this.musicSlider.slider.value = 0),
            this.musicSliderLogo.setTexture("spritesheet", "music_off"))
          : ((this.musicSlider.slider.value = this.previousMusicVolume
              ? this.previousMusicVolume
              : 0.5),
            this.musicSliderLogo.setTexture("spritesheet", "music_on"));
        MusicVolume = this.musicSlider.slider.value;
        GameData.Save();
        updateMusicVolume();
        playSound(this.scene, "navigation_up");
      })
      .setInteractive();
    this.soundSlider.slider.on("valuechange", () => {
      this.updateSoundSlider();
    });
    this.soundSlider.on("pointerover", () => {
      this.soundSlider.setScale(1.15);
    });
    this.soundSlider.on("pointerout", () => {
      this.soundSlider.setScale(1);
      this.soundValueChanged &&
        (GameData.Save(), (this.soundValueChanged = !1));
    });
    this.soundSliderLogo
      .on("pointerdown", () => {
        0 < SoundVolume
          ? ((this.previousSoundVolume = SoundVolume),
            (this.soundSlider.slider.value = 0),
            this.soundSliderLogo.setTexture("spritesheet", "sound_off"))
          : ((this.soundSlider.slider.value = this.previousSoundVolume
              ? this.previousSoundVolume
              : 0.5),
            this.soundSliderLogo.setTexture("spritesheet", "sound_on"));
        SoundVolume = this.soundSlider.slider.value;
        GameData.Save();
        SceneGame.instance.updateSoundVolume();
        playSound(this.scene, "navigation_up");
      })
      .setInteractive();
  }
  updateMusicSlider() {
    this.musicSliderForeground.setCrop(
      0,
      0,
      this.musicSlider.slider.value * this.musicSliderForeground.width,
      this.musicSliderForeground.height,
    );
    this.musicSliderLogo.setTexture(
      "spritesheet",
      0 < this.musicSlider.slider.value ? "music_on" : "music_off",
    );
    MusicVolume = this.musicSlider.slider.value;
    this.musicValueChanged = !0;
    updateMusicVolume();
  }
  updateSoundSlider() {
    this.soundSliderForeground.setCrop(
      0,
      0,
      this.soundSlider.slider.value * this.soundSliderForeground.width,
      this.soundSliderForeground.height,
    );
    this.soundSliderLogo.setTexture(
      "spritesheet",
      0 < this.soundSlider.slider.value ? "sound_on" : "sound_off",
    );
    SoundVolume = this.soundSlider.slider.value;
    this.soundValueChanged = !0;
    SceneGame.instance.updateSoundVolume();
  }
  changeLanguage(a) {
    Language += a;
    0 === Language ? (Language = 7) : 8 === Language && (Language = 1);
    ChangedLanguage = !0;
    Languages.instance.language = LANGUAGES[Language - 1];
    GameData.Save();
    SceneGame.instance.updateLanguage();
  }
}

src.register("features.settings.ContainerSettings", ContainerSettings);
src.expose({ ContainerSettings });

export { ContainerSettings };
