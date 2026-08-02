const GAMEOVER_BY_WIN = 1;
const GAMEOVER_BY_LOSE = 0;
const GAMEOVER_BY_USER = -1;

const LANGUAGE_MAP = {
  eng: "en",
  deu: "de",
  spa: "es",
  ita: "it",
  rus: "ru",
  por: "pt",
  fra: "fr",
};

class InlogicHelper {
  constructor(config) {
    this.config = config;
    this.currentScore = 0;
    this.currentLevel = 0;

    // Game lifecycle hooks (to be assigned by the game)
    this.setSoundVolume = null;
    this.setMusicVolume = null;
    this.isTutorialDone = null;
    this.setMute = null;
    this.setInput = null;
    this.resumeGame = null;
    this.pauseGame = null;
    this.gameInit = null;

    // Event listener arrays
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
    inlogicLog("On Game Over", type);
    this.onGameOverListeners.forEach((listener) => listener.call(window, type));
  }

  getForcedLanguage() {
    let lang = urlParams.lang;
    if (lang == null) return null;
    return LANGUAGE_MAP[lang] || lang;
  }

  onGameStart(isRestart) {
    inlogicLog(
      isRestart ? "New game. Restart: YES!" : "New game. Restart: NO!",
    );
    this.onGameStartListeners.forEach((listener) =>
      listener.call(window, isRestart),
    );
  }

  onSplashLoaded() {
    inlogicLog("Splash loaded!");
    this.onSplashLoadedListeners.forEach((listener) => listener.call(window));
  }

  onGameInitialized() {
    inlogicLog("Game initialized!");
    this.onGameInitializedListeners.forEach((listener) =>
      listener.call(window),
    );
  }

  onGameLoaded() {
    inlogicLog("Game loaded!");
    this.onGameLoadedListeners.forEach((listener) => listener.call(window));
  }

  onEnteredGame() {
    inlogicLog("On entered game");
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

src.register("inlogic.gameOverTypes", {
  GAMEOVER_BY_WIN,
  GAMEOVER_BY_LOSE,
  GAMEOVER_BY_USER,
});
src.register("inlogic.InlogicHelper", InlogicHelper);
src.expose({
  GAMEOVER_BY_WIN,
  GAMEOVER_BY_LOSE,
  GAMEOVER_BY_USER,
  InlogicHelper,
});

export { GAMEOVER_BY_WIN, GAMEOVER_BY_LOSE, GAMEOVER_BY_USER, InlogicHelper };
