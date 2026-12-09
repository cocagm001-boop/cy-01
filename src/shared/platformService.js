import CocaGamesSDK, { PlatformError } from "@cocagames/sdk";

const SDK_INIT_TIMEOUT_MS = 10000;
const SELECTED_PLATFORM = process.env.COCAGAMES_PLATFORM || "demo";

class PlatformService {
  static initialization = null;
  static initialized = false;

  static get platformName() {
    return CocaGamesSDK.platformName;
  }

  static get capabilities() {
    return CocaGamesSDK.capabilities;
  }

  static getAdDiagnostics() {
    const nativeSdk = globalThis.CGSDK || globalThis.CocaGamesSDK;
    return {
      selectedPlatform: SELECTED_PLATFORM,
      platform: CocaGamesSDK.platformName,
      sdkVersion: CocaGamesSDK.version,
      initialized: this.initialized,
      capabilities: [...CocaGamesSDK.capabilities],
      cocagamesScriptPresent:
        typeof document !== "undefined" &&
        Boolean(document.querySelector('script[src*="cocagames.com/cgsdk.js"]')),
      nativeGlobals: {
        CGSDK: typeof globalThis.CGSDK,
        CocaGamesSDK: typeof globalThis.CocaGamesSDK,
      },
      nativeMethods: {
        init: typeof nativeSdk?.init,
        showInterstitial: typeof nativeSdk?.showInterstitial,
        showRewarded: typeof nativeSdk?.showRewarded,
      },
    };
  }

  static initialize() {
    if (!this.initialization) {
      console.info("[Ads/SDK] initializing", this.getAdDiagnostics());
      this.initialization = Promise.race([
        CocaGamesSDK.initialize({
          platform: SELECTED_PLATFORM,
          telegram: {
            monetag: {
              zoneId: 12017033,
            },
          },
        }),
        this.createTimeout(
          SDK_INIT_TIMEOUT_MS,
          `Timed out initializing ${CocaGamesSDK.platformName} SDK`,
        ),
      ])
        .then(() => {
          this.initialized = true;
          console.info("[Ads/SDK] initialized", this.getAdDiagnostics());
        })
        .catch((error) => {
          console.warn(
            "[Ads/SDK] initialization failed",
            this.getAdDiagnostics(),
            error,
          );
        });
    }
    return this.initialization;
  }

  static createTimeout(ms, message) {
    return new Promise((_, reject) => {
      window.setTimeout(
        () => reject(new PlatformError("timeout", message)),
        ms,
      );
    });
  }

  static showBanner() {
    return CocaGamesSDK.ads.showBanner();
  }

  static hideBanner() {
    return CocaGamesSDK.ads.hideBanner();
  }

  static isInterstitialAvailable() {
    return CocaGamesSDK.capabilities.has("interstitial");
  }

  static isRewardAdAvailable() {
    return CocaGamesSDK.capabilities.has("rewarded");
  }

  static showInterstitial(options = {}) {
    return CocaGamesSDK.ads.showInterstitial(options);
  }

  static showRewarded(options = {}) {
    return CocaGamesSDK.ads.showRewarded(options);
  }

  static trackEvent(name, params = {}) {
    return CocaGamesSDK.analytics.track(name, params);
  }

  static sendGameEvent(action, data = {}) {
    return CocaGamesSDK.analytics.sendGameEvent(action, data);
  }

  static gameLoaded(data = {}) {
    this.notifyGameReady();
    return this.sendGameEvent("game.loaded", data);
  }

  static gameStarted(data = {}) {
    this.notifyGameplayStarted();
    return this.sendGameEvent("game.started", data);
  }

  static gamePaused(data = {}) {
    this.notifyGameplayStopped();
    return this.sendGameEvent("game.paused", data);
  }

  static gameResumed(data = {}) {
    this.notifyGameplayStarted();
    return this.sendGameEvent("game.resumed", data);
  }

  static levelStarted(level, data = {}) {
    return this.sendGameEvent("level.started", { ...data, level });
  }

  static levelCompleted(level, data = {}) {
    return this.sendGameEvent("level.completed", { ...data, level });
  }

  static levelFailed(level, reason, data = {}) {
    return this.sendGameEvent("level.failed", { ...data, level, reason });
  }

  static purchaseClicked(productId, source) {
    return this.sendGameEvent("purchase.clicked", {
      product_id: productId,
      source,
    });
  }

  static notifyGameReady() {
    CocaGamesSDK.lifecycle.ready();
  }

  static notifyGameplayStarted() {
    CocaGamesSDK.lifecycle.gameplayStarted();
  }

  static notifyGameplayStopped() {
    CocaGamesSDK.lifecycle.gameplayStopped();
  }

  static openMoreGames() {
    CocaGamesSDK.openMoreGames();
  }

  static openGame(gameId) {
    CocaGamesSDK.openGame(gameId);
  }

  static getLanguage() {
    return CocaGamesSDK.getLanguage();
  }

  static loadData(key) {
    return CocaGamesSDK.storage.get(key, null);
  }

  static saveData(key, data) {
    return CocaGamesSDK.storage.set(key, data, true);
  }

  static submitLeaderboardScore(leaderboardId, score) {
    if (typeof window.ysdk?.leaderboards?.setScore === "function") {
      return Promise.resolve(
        window.ysdk.leaderboards.setScore(leaderboardId, score),
      ).then(() => undefined);
    }

    return this.sendGameEvent("leaderboard.score.submit", {
      leaderboard_id: leaderboardId,
      score,
    });
  }

  static getProduct(productId) {
    return CocaGamesSDK.payments.getProduct(productId);
  }

  static purchaseProduct(productId) {
    return CocaGamesSDK.payments.purchase(productId);
  }

  static getPendingPurchase(productId) {
    return CocaGamesSDK.payments.getPendingPurchase(productId);
  }

  static finishPurchase(purchase) {
    return CocaGamesSDK.payments.finishPurchase(purchase);
  }
}

src.register("shared.PlatformService", PlatformService);
src.register("sdk.PlatformService", PlatformService);
src.expose({ PlatformService });

export { PlatformError, PlatformService };
