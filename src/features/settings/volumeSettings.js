const clampVolume = (volume) => Math.min(Math.max(volume, 0), 1);

export const setMusicVolume = (targetVolume) => {
  MusicVolume = clampVolume(targetVolume);
  updateMusicVolume();
  GameData.Save();
  SceneGame.instance?.containerSettings?.updateAudioButtons();
};

export const setSoundVolume = (targetVolume) => {
  SoundVolume = clampVolume(targetVolume);
  SceneGame.instance?.updateSoundVolume();
  GameData.Save();
  SceneGame.instance?.containerSettings?.updateAudioButtons();
};

inlHelper.game.setSoundVolume = setSoundVolume;
inlHelper.game.setMusicVolume = setMusicVolume;

src.register("features.settings.volumeSettings", {
  setMusicVolume,
  setSoundVolume,
});

src.expose({ setMusicVolume, setSoundVolume });
