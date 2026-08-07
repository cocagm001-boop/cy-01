/**
 * Audio Manager Module
 * Handles background music and sound effects playback.
 * Relies on global variables: `MusicVolume` (number), `SoundVolume` (number), and `game` (Phaser.Game instance).
 *
 * @module audioManager
 */

// Private state: the currently playing music instance
let currentlyPlayingMusic = null;
let fullAudioPauseDepth = 0;

/**
 * Stops the currently playing music (if any).
 */
const stopMusic = () => {
  if (currentlyPlayingMusic) {
    currentlyPlayingMusic.stop();
    currentlyPlayingMusic = null;
  }
};

/**
 * Plays a new background music track.
 * Stops any previously playing music first.
 *
 * @param {Phaser.Scene} scene - The scene to which the sound belongs.
 * @param {string} key - The audio key registered in the scene's cache.
 */
const playMusic = (scene, key) => {
  stopMusic(); // Stop any existing music

  // Create and play the new music track (looping)
  currentlyPlayingMusic = scene.sound.add(key, {
    volume: MusicVolume,
    loop: true,
  });
  currentlyPlayingMusic.play();
};

/**
 * Updates the volume of the currently playing music.
 * Useful when the user changes the music volume setting.
 */
const updateMusicVolume = () => {
  if (currentlyPlayingMusic) {
    currentlyPlayingMusic.setVolume(MusicVolume);
  }
};

/**
 * Plays a sound effect (non-looping) from the scene's cache.
 *
 * @param {Phaser.Scene} scene - The scene to which the sound belongs.
 * @param {string} key - The audio key.
 * @returns {Phaser.Sound.BaseSound|null} The sound instance, or null if the key doesn't exist.
 */
const playSound = (scene, key) => {
  if (fullAudioPauseDepth > 0) return null;
  if (scene.cache.audio.exists(key)) {
    return scene.sound.play(key, { volume: SoundVolume });
  }
  return null;
};

/**
 * Pauses the currently playing music (if any).
 */
const pauseMusic = () => {
  if (currentlyPlayingMusic) {
    currentlyPlayingMusic.pause();
  }
};

/**
 * Resumes the currently paused music (if any).
 */
const resumeMusic = () => {
  if (currentlyPlayingMusic) {
    currentlyPlayingMusic.resume();
  }
};

const pauseAllAudio = () => {
  fullAudioPauseDepth += 1;
  game?.sound?.pauseAll?.();
  pauseMusic();
};

const resumeAllAudio = () => {
  fullAudioPauseDepth = Math.max(0, fullAudioPauseDepth - 1);
  if (fullAudioPauseDepth > 0) return;

  game?.sound?.resumeAll?.();
  resumeMusic();
};

/**
 * Attempts to resume the Web Audio context if it was suspended.
 * This is often needed to handle autoplay restrictions in browsers.
 * Uses a fallback with a pointer event listener if the initial resume fails.
 */
const resumeAudioContext = () => {
  const resume = async () => {
    // Suspend and immediately resume to force a state change (some browsers need this)
    await game.sound.context.suspend();
    await game.sound.context.resume();

    // If the context is still not running, reject so we can set up a fallback
    if (game.sound.context.state !== "running") {
      return Promise.reject();
    }
  };

  resume().catch(() => {
    // Fallback: when user taps/clicks anywhere, try to resume again
    const retryResume = async () => {
      await game.sound.context.resume();
      // Remove the listener once we succeed
      window.removeEventListener("pointerup", retryResume);
    };
    window.addEventListener("pointerup", retryResume, { once: true });
  });
};

// Registration with the global `src` registry
src.register("shared.audioManager", {
  stopMusic,
  playMusic,
  updateMusicVolume,
  playSound,
  pauseMusic,
  resumeMusic,
  pauseAllAudio,
  resumeAllAudio,
  resumeAudioContext,
});

src.expose({
  stopMusic,
  playMusic,
  updateMusicVolume,
  playSound,
  pauseMusic,
  resumeMusic,
  pauseAllAudio,
  resumeAllAudio,
  resumeAudioContext,
});

// Expose the internal `currentlyPlayingMusic` via accessors
src.exposeAccessors({
  PLAYING_MUSIC: {
    configurable: true,
    get: () => currentlyPlayingMusic,
    set: (value) => {
      currentlyPlayingMusic = value;
    },
  },
});

// Export all public members for ES module usage
export {
  currentlyPlayingMusic as PLAYING_MUSIC,
  stopMusic,
  playMusic,
  updateMusicVolume,
  playSound,
  pauseMusic,
  resumeMusic,
  pauseAllAudio,
  resumeAllAudio,
  resumeAudioContext,
};
