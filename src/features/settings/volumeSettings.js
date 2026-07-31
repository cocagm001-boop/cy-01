/**
 * Clamps a volume value to a normalized range [0, 1].
 */
const clampVolume = (volume) => Math.min(Math.max(volume, 0), 1);

/**
 * Common logic to update slider UI properties.
 */
const updateSliderUI = (
  { slider, foreground, logo },
  volume,
  offIcon,
  onIcon,
) => {
  slider.value = volume;

  // Crop the foreground image to match the volume percentage
  foreground.setCrop(0, 0, volume * foreground.width, foreground.height);

  // Toggle icon based on muted state
  const iconTexture = volume === 0 ? offIcon : onIcon;
  logo.setTexture("spritesheet", iconTexture);
};

export const setMusicVolume = (targetVolume) => {
  const normalizedVolume = clampVolume(targetVolume);
  MusicVolume = normalizedVolume;

  updateMusicVolume();
  GameData.Save();

  const settingsUI = SceneUI.instance?.containerSettingsUI;
  if (settingsUI) {
    updateSliderUI(
      {
        slider: settingsUI.musicSlider.slider,
        foreground: settingsUI.musicSliderForeground,
        logo: settingsUI.musicSliderLogo,
      },
      normalizedVolume,
      "music_off_icn",
      "music_on_icn",
    );
  }
};

export const setSoundVolume = (targetVolume) => {
  const normalizedVolume = clampVolume(targetVolume);
  SoundVolume = normalizedVolume;

  SceneGame.instance?.updateSoundVolume();
  GameData.Save();

  const settingsUI = SceneUI.instance?.containerSettingsUI;
  if (settingsUI) {
    const iconSuffix = DarkTheme ? "" : "_LIGHT";
    updateSliderUI(
      {
        slider: settingsUI.soundSlider.slider,
        foreground: settingsUI.soundSliderForeground,
        logo: settingsUI.soundSliderLogo,
      },
      normalizedVolume,
      `sound_off_icn${iconSuffix}`,
      `sound_on_icn${iconSuffix}`,
    );
  }
};

// Bind to namespaces and feature registry
inlHelper.game.setSoundVolume = setSoundVolume;
inlHelper.game.setMusicVolume = setMusicVolume;

src.register("features.settings.volumeSettings", {
  setMusicVolume,
  setSoundVolume,
});

src.expose({ setMusicVolume, setSoundVolume });
