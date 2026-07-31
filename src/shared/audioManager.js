var PLAYING_MUSIC;
function stopMusic() {
  PLAYING_MUSIC && PLAYING_MUSIC.stop();
}
function playMusic(a, b) {
  stopMusic(a);
  PLAYING_MUSIC = a.sound.add(b, { volume: MusicVolume, loop: !0 });
  PLAYING_MUSIC.play();
}
function updateMusicVolume() {
  PLAYING_MUSIC.setVolume(MusicVolume);
}
function playSound(a, b) {
  return a.cache.audio.exists(b)
    ? a.sound.play(b, { volume: SoundVolume })
    : null;
}
function pauseMusic() {
  PLAYING_MUSIC && PLAYING_MUSIC.pause();
}
function resumeMusic() {
  PLAYING_MUSIC && PLAYING_MUSIC.resume();
}
function resumeAudioContext() {
  const a = async () => {
    await game.sound.context.suspend();
    await game.sound.context.resume();
    "running" !== game.sound.context.state && (await Promise.reject());
  };
  a().catch(() => window.addEventListener("pointerup", a, { once: !0 }));
}

src.register("shared.audioManager", {
  stopMusic,
  playMusic,
  updateMusicVolume,
  playSound,
  pauseMusic,
  resumeMusic,
  resumeAudioContext,
});
