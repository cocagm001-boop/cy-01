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
    this.onGameInitializedListeners.push(this._checkFirstStart.bind(this));
  }

  _checkFirstStart() {
    if (gameConfig.title === "GAME_TITLE") {
      alert("Game title not set, cant determine first start");
      return;
    }

    if (localStorage == null) {
      inlogicError("Local storage is null, isFirstStart check failed");
      return;
    }

    let retentionData = {};
    let hasSaveData = false;
    try {
      const stored = localStorage.getItem("inl_retention");
      retentionData = stored ? JSON.parse(stored) : {};
      if (gameConfig && gameConfig.saveKey) {
        hasSaveData = !!localStorage.getItem(gameConfig.saveKey);
      }
    } catch (e) {
      retentionData = {};
    }

    const gameTitle = gameConfig.title;
    const alreadyRecorded = !!retentionData[gameTitle];

    if (alreadyRecorded || hasSaveData) {
      this.firstStart = false;
    } else {
      retentionData[gameTitle] = { firstStart: Date.now() };
      localStorage.setItem("inl_retention", JSON.stringify(retentionData));
      this.firstStart = true;
    }
  }

  isFirstStart() {
    return this.firstStart;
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

    if (this.isFirstStart()) {
      inlHelper.eventsManager.trackEvent(
        inlHelper.eventsManager.events.FIRST_LOADING_STARTED,
      );
    }
  }

  onGameLoaded() {
    inlogicLog("Game loaded!");
    if (this.isFirstStart()) {
      inlHelper.eventsManager.trackEvent(
        inlHelper.eventsManager.events.FIRST_LOADING_COMPLETED,
      );
    }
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

    // Append ad status to title on test domain
    if (
      window.location.href.startsWith("https://www.inlogic.sk/html5/test/") &&
      !title.includes("AD")
    ) {
      title += adsConfig.enabled ? " (ADS)" : " (NO_ADS)";
    }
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
