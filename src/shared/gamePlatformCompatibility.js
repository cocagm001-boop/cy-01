const gameConfig = {
  version: "X.X.X",
  title: "GAME_TITLE",
  saveKey: "crazy_yarn",
  removeGameInit: false,
  cheatVersion: false,
  debugVersion: true,
};

const getUrlParams = () => {
  const params = {};
  const searchParams = new URLSearchParams(window.location.search);
  searchParams.forEach((value, key) => {
    params[key] = value;
  });
  return params;
};

const urlParams = getUrlParams();

const GAMEOVER_BY_WIN = 1;
const GAMEOVER_BY_LOSE = 0;
const GAMEOVER_BY_USER = -1;

const LANGUAGE_MAP = {
  eng: "en",
  rus: "ru",
  tr: "tr",
};

class Helper {
  constructor(config) {
    this.config = config;
    this.currentScore = 0;
    this.currentLevel = 0;

    this.setSoundVolume = null;
    this.setMusicVolume = null;
    this.isTutorialDone = null;
    this.setMute = null;
    this.setInput = null;
    this.resumeGame = null;
    this.pauseGame = null;
    this.gameInit = null;

    this.onSplashLoadedListeners = [];
    this.onGameInitializedListeners = [];
    this.onGameLoadedListeners = [];
    this.onEnteredGameListeners = [];
    this.onGameStartListeners = [];
    this.onGameOverListeners = [];
    this.levelChangedListeners = [];
    this.scoreUpdatedListeners = [];

    this.firstStart = false;
  }

  isFirstStart() {
    return false;
  }

  onGameOver(type) {
    if (type == null) {
      alert("NO GAMEOVER TYPE SET !");
      return;
    }
    log("On Game Over", type);
    this.onGameOverListeners.forEach((listener) => listener.call(window, type));
  }

  getForcedLanguage() {
    const lang = urlParams.lang;
    if (lang == null) return null;
    return LANGUAGE_MAP[lang] || lang;
  }

  onGameStart(isRestart) {
    log(isRestart ? "New game. Restart: YES!" : "New game. Restart: NO!");
    this.onGameStartListeners.forEach((listener) =>
      listener.call(window, isRestart),
    );
  }

  onSplashLoaded() {
    log("Splash loaded!");
    this.onSplashLoadedListeners.forEach((listener) => listener.call(window));
  }

  onGameInitialized() {
    log("Game initialized!");
    this.onGameInitializedListeners.forEach((listener) =>
      listener.call(window),
    );
  }

  onGameLoaded() {
    log("Game loaded!");
    this.onGameLoadedListeners.forEach((listener) => listener.call(window));
  }

  onEnteredGame() {
    log("On entered game");
    this.onEnteredGameListeners.forEach((listener) => listener.call(window));
  }

  setPaused(paused) {
    try {
      paused ? this.pauseGame() : this.resumeGame();
    } catch (error) {
      console.warn("REQUIRED FUNCTION NOT FOUND!\n", error);
    }
  }

  functionsTest() {
    const requiredFunctions = [
      "pauseGame",
      "resumeGame",
      "setMute",
      "setInput",
      "gameInit",
      "isTutorialDone",
    ];

    requiredFunctions.forEach((fnName) => {
      if (this[fnName] == null || typeof this[fnName] !== "function") {
        console.error(`NO ${fnName.toUpperCase()} FUNCTION DEFINED`);
      }
    });
  }

  setScore(score) {
    this.currentScore = score;
    this.scoreUpdatedListeners.forEach((listener) =>
      listener.call(window, score),
    );
  }

  setLevel(level) {
    this.currentLevel = level;
    this.levelChangedListeners.forEach((listener) =>
      listener.call(window, level),
    );
  }

  setTitleName(title) {
    if (!title) return;
    document.title = title;
  }
}

const helper = globalThis.helper || (globalThis.helper = {});
helper.VERSION ??= "1.0.0";
helper.game = new Helper(gameConfig);

const log = (...args) => {};
const error = (...args) => {
  console.error(">PLATFORM ERROR<", ...args);
};

src.register("shared.gamePlatformCompatibility", {
  gameConfig,
  getUrlParams,
  urlParams,
  GAMEOVER_BY_WIN,
  GAMEOVER_BY_LOSE,
  GAMEOVER_BY_USER,
  Helper,
  helper,
  log,
  error,
});
src.register("platform.config", {
  gameConfig,
  getUrlParams,
  urlParams,
});
src.register("gameOverTypes", {
  GAMEOVER_BY_WIN,
  GAMEOVER_BY_LOSE,
  GAMEOVER_BY_USER,
});
src.register("Helper", Helper);
src.register("helper", helper);
src.register("platform.services", { helper });
src.register("platform.helpers", { log, error });

src.expose({
  gameConfig,
  getUrlParams,
  urlParams,
  GAMEOVER_BY_WIN,
  GAMEOVER_BY_LOSE,
  GAMEOVER_BY_USER,
  Helper,
  helper,
  log,
  error,
});

export {
  GAMEOVER_BY_LOSE,
  GAMEOVER_BY_USER,
  GAMEOVER_BY_WIN,
  Helper,
  error,
  gameConfig,
  getUrlParams,
  helper,
  log,
  urlParams,
};
