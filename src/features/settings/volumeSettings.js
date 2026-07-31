const setMusicVolume = (a) => {
  MusicVolume = a = Math.min(Math.max(a, 0), 1);
  GameData.Save();
  updateMusicVolume();
  const b = SceneUI.instance.containerSettingsUI;
  b.musicSlider.slider.value = a;
  b.musicSliderForeground.setCrop(
    0,
    0,
    a * b.musicSliderForeground.width,
    b.musicSliderForeground.height,
  );
  0 === a
    ? b.musicSliderLogo.setTexture("spritesheet", "music_off_icn")
    : b.musicSliderLogo.setTexture("spritesheet", "music_on_icn");
};
const setSoundVolume = (a) => {
  SoundVolume = a = Math.min(Math.max(a, 0), 1);
  SceneGame.instance.updateSoundVolume();
  GameData.Save();
  const b = SceneUI.instance.containerSettingsUI;
  b.soundSlider.slider.value = a;
  b.soundSliderForeground.setCrop(
    0,
    0,
    a * b.soundSliderForeground.width,
    b.soundSliderForeground.height,
  );
  0 === a
    ? b.soundSliderLogo.setTexture(
        "spritesheet",
        DarkTheme ? "sound_off_icn" : "sound_off_icn_LIGHT",
      )
    : b.soundSliderLogo.setTexture(
        "spritesheet",
        DarkTheme ? "sound_on_icn" : "sound_on_icn_LIGHT",
      );
};
inlHelper.game.setSoundVolume = setSoundVolume;
inlHelper.game.setMusicVolume = setMusicVolume;

src.register("features.settings.volumeSettings", { setMusicVolume, setSoundVolume });
src.expose({ setMusicVolume, setSoundVolume });

export { setMusicVolume, setSoundVolume };
