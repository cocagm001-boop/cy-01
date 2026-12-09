import { PlatformService } from "./platformService.js";

/**
 * Game Data Module
 * Manages persistent game state (save/load through the active platform SDK) and runtime global state.
 * Relies on external globals: `gameConfig`, `langFromURL`, `LANGUAGES`, `Languages`, `LOG`.
 *
 * @module shared/GameData
 */

// --- Imports (assumed from other modules) ---
// LOG is a no-op from domHelpers, but we assume it's globally available or imported.

// --- Constants & Initial State ---

gameConfig.version = "1.0.0";
gameConfig.title = "Crazy Yarn";
gameConfig.saveKey = "crazy-yarn";
gameConfig.audioSettingsKey = `${gameConfig.saveKey}-audio-settings`;

// Default values for all game state variables
const DEFAULT_STATE = {
  dataVersion: gameConfig.version,
  soundVolume: 0.5,
  musicVolume: 0.5,
  language: 0, // 0 = not set, 1..N = language index from LANGUAGES
  currentLevel: 1,
  coins: 100,
  dailyRewardNextAt: 0,
  changedLanguage: false,
  powerUps: [0, 0, 0],
};

const isValidVolume = (value) =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= 0 &&
  value <= 1;

const isValidLevel = (value) => Number.isSafeInteger(value) && value >= 1;

const parseStartingLevel = (value, maxLevel) => {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return null;
  const level = Number(value);
  return isValidLevel(level) && level <= maxLevel ? level : null;
};

const applySavedAudioSettings = (savedData) => {
  if (!savedData || typeof savedData !== "object") return false;

  let applied = false;

  if (isValidVolume(savedData.SoundVolume)) {
    SoundVolume = savedData.SoundVolume;
    applied = true;
  }

  if (isValidVolume(savedData.MusicVolume)) {
    MusicVolume = savedData.MusicVolume;
    applied = true;
  }

  return applied;
};

// Global state variables (initialized with defaults)
let DataVersion = DEFAULT_STATE.dataVersion;
let SoundVolume = DEFAULT_STATE.soundVolume;
let MusicVolume = DEFAULT_STATE.musicVolume;
let Language = DEFAULT_STATE.language;
let CurrentLevel = DEFAULT_STATE.currentLevel;
let Coins = DEFAULT_STATE.coins;
let DailyRewardNextAt = DEFAULT_STATE.dailyRewardNextAt;
let ChangedLanguage = DEFAULT_STATE.changedLanguage;
let PowerUps = [...DEFAULT_STATE.powerUps];

// --- GameData Namespace (static methods) ---

const GameData = {
  /** Application title from gameConfig */
  BuildTitle: gameConfig.title,
  /** Application version from gameConfig */
  BuildVersion: gameConfig.version,
  /** Storage key for platform storage */
  ProfileName: gameConfig.saveKey,
  /** Storage key for audio settings */
  AudioSettingsName: gameConfig.audioSettingsKey,
  /** Build timestamp string (hardcoded) */
  BuildString: "07.07.2026 15:00",
  /** Debug flag (hardcoded false) */
  BuildDebug: false,
  /** Copyright string */
  Copyright: "Cocagames",

  /**
   * Resets all game state variables to default values.
   * If the language was not changed via URL, defaults to language index 2 (third language).
   */
  Reset() {
    DataVersion = DEFAULT_STATE.dataVersion;
    SoundVolume = DEFAULT_STATE.soundVolume;
    MusicVolume = DEFAULT_STATE.musicVolume;
    CurrentLevel = DEFAULT_STATE.currentLevel;
    Coins = DEFAULT_STATE.coins;
    DailyRewardNextAt = DEFAULT_STATE.dailyRewardNextAt;
    ChangedLanguage = DEFAULT_STATE.changedLanguage;

    // If no language was forced via URL, set default language (2)
    if (!langFromURL) {
      Language = 2; // index 2 corresponds to the third language (0-based? but original uses 2)
    } else {
      Language = DEFAULT_STATE.language;
    }
    PowerUps = [...DEFAULT_STATE.powerUps];
  },

  /**
   * Loads saved game state from the active platform SDK.
   * If saved data is missing, outdated, or corrupt, resets to defaults and saves.
   */
  async Load() {
    GameData.Reset();

    let savedData = null;
    let savedAudioSettings = null;
    try {
      [savedData, savedAudioSettings] = await Promise.all([
        PlatformService.loadData(GameData.ProfileName),
        PlatformService.loadData(GameData.AudioSettingsName),
      ]);
    } catch (err) {
      LOG(err);
    }

    const hasSavedAudioSettings = applySavedAudioSettings(savedAudioSettings);

    // Keep earned levels even when other profile data needs a version reset.
    if (!savedData || savedData.DataVersion !== DataVersion) {
      if (isValidLevel(savedData?.CurrentLevel)) {
        CurrentLevel = savedData.CurrentLevel;
      }
      await GameData.Save();
      return;
    }

    try {
      // Restore all state from saved data
      if (!hasSavedAudioSettings) {
        applySavedAudioSettings(savedData);
      }
      if (isValidLevel(savedData.CurrentLevel)) {
        CurrentLevel = savedData.CurrentLevel;
      }
      Coins = savedData.Coins;
      DailyRewardNextAt = Number(savedData.DailyRewardNextAt) || 0;
      PowerUps = savedData.PowerUps;
      ChangedLanguage = savedData.ChangedLanguage;

      // Restore language
      if (!langFromURL) {
        if (ChangedLanguage) {
          Language = savedData.Language;
          Languages.instance.language = LANGUAGES[Language - 1];
        } else {
          // If not changed, infer language from current Languages.instance.language
          Language = LANGUAGES.indexOf(Languages.instance.language) + 1;
        }
      }
    } catch (err) {
      // If any parsing error occurs, reset to defaults
      GameData.Reset();
      if (isValidLevel(savedData.CurrentLevel)) {
        CurrentLevel = savedData.CurrentLevel;
      }
    }
  },

  /** Apply a higher launch level after loading saved progress. */
  async ApplyStartingLevel(maxLevel) {
    if (!isValidLevel(maxLevel)) return;

    const urlLevel = parseStartingLevel(
      new URLSearchParams(window.location.search).get("starting-level"),
      maxLevel,
    );
    const startParam = window.Telegram?.WebApp?.initDataUnsafe?.start_param;
    const match =
      typeof startParam === "string"
        ? /^tmp_init_level_(\d+)$/.exec(startParam)
        : null;
    const telegramLevel = match
      ? parseStartingLevel(match[1], maxLevel)
      : null;
    const startingLevel = Math.max(urlLevel ?? 0, telegramLevel ?? 0);
    if (startingLevel <= CurrentLevel) return;

    CurrentLevel = startingLevel;
    await GameData.Save();
  },

  /**
   * Saves the current game state through the active platform SDK.
   */
  Save() {
    const data = {
      DataVersion,
      SoundVolume,
      MusicVolume,
      ChangedLanguage,
      Language,
      CurrentLevel,
      Coins,
      DailyRewardNextAt,
      PowerUps,
    };

    return PlatformService.saveData(GameData.ProfileName, data).catch((err) => {
      LOG(err);
    });
  },

  /**
   * Saves audio preferences independently so they survive profile resets and
   * can be read before audio playback starts.
   */
  SaveAudioSettings() {
    return PlatformService.saveData(GameData.AudioSettingsName, {
      SoundVolume,
      MusicVolume,
    }).catch((err) => {
      LOG(err);
    });
  },
};

// --- gameState Object (Accessors for global variables) ---
// This is used by the `src` registry for reactive state (optional).
const gameState = {
  get DataVersion() {
    return DataVersion;
  },
  set DataVersion(value) {
    DataVersion = value;
  },

  get SoundVolume() {
    return SoundVolume;
  },
  set SoundVolume(value) {
    SoundVolume = value;
  },

  get MusicVolume() {
    return MusicVolume;
  },
  set MusicVolume(value) {
    MusicVolume = value;
  },

  get Language() {
    return Language;
  },
  set Language(value) {
    Language = value;
  },

  get CurrentLevel() {
    return CurrentLevel;
  },
  set CurrentLevel(value) {
    CurrentLevel = value;
  },

  get Coins() {
    return Coins;
  },
  set Coins(value) {
    Coins = value;
  },

  get DailyRewardNextAt() {
    return DailyRewardNextAt;
  },
  set DailyRewardNextAt(value) {
    DailyRewardNextAt = value;
  },

  get ChangedLanguage() {
    return ChangedLanguage;
  },
  set ChangedLanguage(value) {
    ChangedLanguage = value;
  },

  get PowerUps() {
    return PowerUps;
  },
  set PowerUps(value) {
    PowerUps = value;
  },
};

// --- Register with the `src` registry (global) ---
src.register("shared.GameData", GameData);
src.register("shared.gameState", gameState);

// Expose GameData object as a global
src.expose({ GameData });

// Expose individual global variables as accessors (for reactive updates)
src.exposeAccessors({
  DataVersion: {
    configurable: true,
    get: () => DataVersion,
    set: (value) => {
      DataVersion = value;
    },
  },
  SoundVolume: {
    configurable: true,
    get: () => SoundVolume,
    set: (value) => {
      SoundVolume = value;
    },
  },
  MusicVolume: {
    configurable: true,
    get: () => MusicVolume,
    set: (value) => {
      MusicVolume = value;
    },
  },
  Language: {
    configurable: true,
    get: () => Language,
    set: (value) => {
      Language = value;
    },
  },
  CurrentLevel: {
    configurable: true,
    get: () => CurrentLevel,
    set: (value) => {
      CurrentLevel = value;
    },
  },
  Coins: {
    configurable: true,
    get: () => Coins,
    set: (value) => {
      Coins = value;
    },
  },
  DailyRewardNextAt: {
    configurable: true,
    get: () => DailyRewardNextAt,
    set: (value) => {
      DailyRewardNextAt = value;
    },
  },
  ChangedLanguage: {
    configurable: true,
    get: () => ChangedLanguage,
    set: (value) => {
      ChangedLanguage = value;
    },
  },
  PowerUps: {
    configurable: true,
    get: () => PowerUps,
    set: (value) => {
      PowerUps = value;
    },
  },
});

// --- ES Module Exports ---
export {
  GameData,
  DataVersion,
  SoundVolume,
  MusicVolume,
  Language,
  CurrentLevel,
  Coins,
  DailyRewardNextAt,
  ChangedLanguage,
  PowerUps,
  gameState,
};
