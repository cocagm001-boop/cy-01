class ContainerSettings extends GameContainer {
  constructor(scene, b = 0, e = 0) {
    super(scene, b, e);
    scene.add.existing(this);
    this.scene = scene;
    this.initContainer();
  }

  /**
   * Creates all UI elements for a single volume slider (music or sound).
   * Returns the created objects so they can be assigned to instance properties.
   */
  createVolumeSlider({
    yLogo,
    yBackground,
    yForeground,
    ySlider,
    volumeVar, // 'MusicVolume' or 'SoundVolume'
    initialVolume,
    texturePrefix, // 'music' or 'sound'
    updateFn, // function to call on volume change
  }) {
    const offTexture = `${texturePrefix}_off`;
    const onTexture = `${texturePrefix}_on`;

    // Create the static images
    const logo = new GameImage(
      this.scene,
      -120,
      yLogo,
      initialVolume > 0 ? onTexture : offTexture,
    );
    const background = new GameImage(this.scene, 55, yBackground, "sound_bar1");
    const foreground = new GameImage(this.scene, 55, yForeground, "sound_bar2");
    const knob = new GameImage(this.scene, 55, ySlider, "sound_bar3");

    // Initial crop based on current volume
    foreground.setCrop(
      0,
      0,
      initialVolume * foreground.width,
      foreground.height,
    );

    // Add the slider plugin
    knob.slider = this.scene.plugins.get("rexsliderplugin").add(knob, {
      endPoints: [
        {
          x: knob.x - background.displayWidth / 2 + 20,
          y: knob.y,
        },
        {
          x: knob.x + background.displayWidth / 2 - 20,
          y: knob.y,
        },
      ],
      value: initialVolume,
    });

    // State flag for saving on pointer out
    let valueChanged = false;

    // --- Event handlers --------------------------------------------------
    knob.slider.on("valuechange", () => {
      const val = knob.slider.value;
      foreground.setCrop(0, 0, val * foreground.width, foreground.height);
      logo.setTexture("spritesheet", val > 0 ? onTexture : offTexture);
      window[volumeVar] = val;
      valueChanged = true;
      updateFn();
    });

    knob.on("pointerover", () => knob.setScale(1.15));
    knob.on("pointerout", () => {
      knob.setScale(1);
      if (valueChanged) {
        GameData.Save();
        updateFn();
        valueChanged = false;
      }
    });

    logo
      .on("pointerdown", () => {
        const current = window[volumeVar];
        if (current > 0) {
          // Mute – store previous volume for later restore
          this[`previous${volumeVar}`] = current;
          knob.slider.value = 0;
          logo.setTexture("spritesheet", offTexture);
        } else {
          // Unmute – restore previous or default to 0.5
          const prev = this[`previous${volumeVar}`] || 0.5;
          knob.slider.value = prev;
          logo.setTexture("spritesheet", onTexture);
        }
        window[volumeVar] = knob.slider.value;
        GameData.Save();
        updateFn();
        playSound(this.scene, "navigation_up");
      })
      .setInteractive();

    return { logo, background, foreground, knob };
  }

  initContainer() {
    // Background and static UI elements
    this.background = this.scene.add
      .sprite(0, -410, "spritesheet", "settings_tab")
      .setOrigin(0.5, 0);

    this.buttonExit = new GameButton(
      this.scene,
      220,
      -390,
      "x_btn",
      () => this.scene.setSettingsVisibility(false),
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
      true,
    );

    // --- Music slider ----------------------------------------------------
    const music = this.createVolumeSlider({
      yLogo: -125,
      yBackground: -125,
      yForeground: -126,
      ySlider: -126,
      volumeVar: "MusicVolume",
      initialVolume: MusicVolume,
      texturePrefix: "music",
      updateFn: updateMusicVolume,
    });
    Object.assign(this, {
      musicSliderLogo: music.logo,
      musicSliderBackground: music.background,
      musicSliderForeground: music.foreground,
      musicSlider: music.knob,
    });

    // --- Sound slider ----------------------------------------------------
    const sound = this.createVolumeSlider({
      yLogo: -230,
      yBackground: -230,
      yForeground: -231,
      ySlider: -231,
      volumeVar: "SoundVolume",
      initialVolume: SoundVolume,
      texturePrefix: "sound",
      updateFn: () => SceneGame.instance.updateSoundVolume(),
    });
    Object.assign(this, {
      soundSliderLogo: sound.logo,
      soundSliderBackground: sound.background,
      soundSliderForeground: sound.foreground,
      soundSlider: sound.knob,
    });

    // --- Language section ------------------------------------------------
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
      () => this.changeLanguage(-1),
      this,
    );
    this.buttonLeft.setHitArea(40);
    this.buttonLeft.setBaseScale(0.85);

    this.buttonRight = new GameButton(
      this.scene,
      161,
      -10,
      "arrow_right",
      () => this.changeLanguage(1),
      this,
    );
    this.buttonRight.setHitArea(40);
    this.buttonRight.setBaseScale(0.85);

    // --- Add everything to the container ---------------------------------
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

    // Optional company logo
    if (gameConfig.inlLogoAllowed) {
      this.logo = this.scene.add.image(0, 110, "spritesheet", "logo_inl");
      this.add(this.logo);
    }
  }

  // Language cycling remains unchanged
  changeLanguage(step) {
    Language += step;
    if (Language === 0) Language = 7;
    else if (Language === 8) Language = 1;

    ChangedLanguage = true;
    Languages.instance.language = LANGUAGES[Language - 1];
    GameData.Save();
    SceneGame.instance.updateLanguage();
  }
}

// Register and export as before
src.register("features.settings.ContainerSettings", ContainerSettings);
src.expose({ ContainerSettings });

export { ContainerSettings };
