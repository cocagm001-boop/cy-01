const GAMEOVER_BY_WIN = 1,
  GAMEOVER_BY_LOSE = 0,
  GAMEOVER_BY_USER = -1;
class InlogicHelper {
  constructor(a) {
    this.config = a;
    this.currentScore = this.currentLevel = 0;
    this.setSoundVolume =
      this.setMusicVolume =
      this.isTutorialDone =
      this.setMute =
      this.setInput =
      this.resumeGame =
      this.pauseGame =
      this.gameInit =
        null;
    this.onSplashLoadedListeners = [];
    this.onGameInitializedListeners = [];
    this.onGameLoadedListeners = [];
    this.onEnteredGameListeners = [];
    this.onGameStartListeners = [];
    this.onGameOverListeners = [];
    this.levelChangedListeners = [];
    this.scoreUpdatedListeners = [];
    this.firstStart = !1;
    this.onGameInitializedListeners.push(this._checkFirstStart.bind(this));
  }
  _checkFirstStart() {
    "GAME_TITLE" == gameConfig.title &&
      alert("Game title not set, cant determine first start");
    if (null == localStorage)
      inlogicError("Local storage is null, isFirstStart check failed");
    else {
      let a = {},
        b = !1;
      try {
        ((a = JSON.parse(localStorage.getItem("inl_retention")) || {}),
          gameConfig &&
            gameConfig.saveKey &&
            (b = !!localStorage.getItem(gameConfig.saveKey)));
      } catch (f) {
        a = {};
      }
      const e = gameConfig.title;
      a[e] || b
        ? (this.firstStart = !1)
        : ((a[e] = { firstStart: Date.now() }),
          localStorage.setItem("inl_retention", JSON.stringify(a)),
          (this.firstStart = !0));
    }
  }
  isFirstStart() {
    return this.firstStart;
  }
  onGameOver(a) {
    null == a && alert("NO GAMEOVER TYPE SET !");
    inlogicLog("On Game Over", a);
    this.onGameOverListeners.forEach((b) => {
      b.call(window, a);
    });
  }
  getForcedLanguage() {
    const a = {
      eng: "en",
      deu: "de",
      spa: "es",
      ita: "it",
      rus: "ru",
      por: "pt",
      fra: "fr",
    };
    let b = urlParams.lang;
    return null != b ? (null != a[b] && (b = a[b]), b) : null;
  }
  onGameStart(a) {
    inlogicLog(a ? "New game. Restart: YES!" : "New game. Restart: NO!");
    this.onGameStartListeners.forEach((b) => {
      b.call(window, a);
    });
  }
  onSplashLoaded() {
    inlogicLog("Splash loaded!");
    this.onSplashLoadedListeners.forEach((a) => {
      a.call(window);
    });
  }
  onGameInitialized() {
    inlogicLog("Game initialized!");
    this.onGameInitializedListeners.forEach((a) => {
      a.call(window);
    });
    this.isFirstStart() &&
      inlHelper.eventsManager.trackEvent(
        inlHelper.eventsManager.events.FIRST_LOADING_STARTED,
      );
  }
  onGameLoaded() {
    inlogicLog("Game loaded!");
    this.isFirstStart() &&
      inlHelper.eventsManager.trackEvent(
        inlHelper.eventsManager.events.FIRST_LOADING_COMPLETED,
      );
    this.onGameLoadedListeners.forEach((a) => {
      a.call(window);
    });
  }
  onEnteredGame() {
    inlogicLog("On entered game");
    this.onEnteredGameListeners.forEach((a) => {
      a.call(window);
    });
  }
  setPaused(a) {
    try {
      a ? this.pauseGame() : this.resumeGame();
    } catch (b) {
      console.warn("REQUIRED FUNCTION NOT FOUND!\n", b);
    }
  }
  functionsTest() {
    const a =
      "pauseGame resumeGame setMute setInput gameInit isTutorialDone".split(
        " ",
      );
    for (let b = 0; b < a.length; b++) {
      let e = a[b];
      (null !== this[e] && "function" === typeof this[e]) ||
        console.error(`NO ${e.toUpperCase()} FUNCTION DEFINED`);
    }
  }
  setScore(a) {
    this.currentScore = a;
    this.scoreUpdatedListeners.forEach((b) => {
      b.call(window, a);
    });
  }
  setLevel(a) {
    this.currentLevel = a;
    this.levelChangedListeners.forEach((b) => {
      b.call(window, a);
    });
  }
  setTitleName(a) {
    a &&
      (window.location.href.startsWith("https://www.inlogic.sk/html5/test/") &&
        0 == a.includes("AD") &&
        (a += adsConfig.enabled ? " (ADS)" : " (NO_ADS)"),
      (document.title = a));
  }
}

src.register("inlogic.gameOverTypes", {
  GAMEOVER_BY_WIN,
  GAMEOVER_BY_LOSE,
  GAMEOVER_BY_USER,
});
src.register("inlogic.InlogicHelper", InlogicHelper);
src.expose({ GAMEOVER_BY_WIN, GAMEOVER_BY_LOSE, GAMEOVER_BY_USER, InlogicHelper });

export { GAMEOVER_BY_WIN, GAMEOVER_BY_LOSE, GAMEOVER_BY_USER, InlogicHelper };
