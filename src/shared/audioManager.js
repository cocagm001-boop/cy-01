let PLAYING_MUSIC;
const stopMusic = () => {
  PLAYING_MUSIC && PLAYING_MUSIC.stop();
};
const playMusic = (a, b) => {
  stopMusic(a);
  PLAYING_MUSIC = a.sound.add(b, { volume: MusicVolume, loop: !0 });
  PLAYING_MUSIC.play();
};
const updateMusicVolume = () => {
  PLAYING_MUSIC.setVolume(MusicVolume);
};
const playSound = (a, b) =>
  a.cache.audio.exists(b) ? a.sound.play(b, { volume: SoundVolume }) : null;
const pauseMusic = () => {
  PLAYING_MUSIC && PLAYING_MUSIC.pause();
};
const resumeMusic = () => {
  PLAYING_MUSIC && PLAYING_MUSIC.resume();
};
const resumeAudioContext = () => {
  const a = async () => {
    await game.sound.context.suspend();
    await game.sound.context.resume();
    "running" !== game.sound.context.state && (await Promise.reject());
  };
  a().catch(() => window.addEventListener("pointerup", a, { once: !0 }));
};

src.register("shared.audioManager", {
  stopMusic,
  playMusic,
  updateMusicVolume,
  playSound,
  pauseMusic,
  resumeMusic,
  resumeAudioContext,
});
src.expose({ stopMusic, playMusic, updateMusicVolume, playSound, pauseMusic, resumeMusic, resumeAudioContext });
src.exposeAccessors({
  PLAYING_MUSIC: {
    configurable: true,
    get: () => PLAYING_MUSIC,
    set: (value) => {
      PLAYING_MUSIC = value;
    },
  },
});

export { PLAYING_MUSIC, stopMusic, playMusic, updateMusicVolume, playSound, pauseMusic, resumeMusic, resumeAudioContext };
