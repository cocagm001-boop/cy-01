import { BrowserSdk } from "./BrowserSdk.js";
import { BUILD_ENVIRONMENT } from "./BuildEnvironment.js";
import { PlatformError } from "./IPlatformSdk.js";
import { NativeSdk } from "./NativeSdk.js";
import { YandexSdk } from "./YandexSdk.js";

const ANALYTICS_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9_]{0,39}$/;
const SDK_INIT_TIMEOUT_MS = 10000;

class PlatformService {
  static sdk = new BrowserSdk();
  static initialization = null;

  static get platformName() {
    return this.sdk.name;
  }

  static get capabilities() {
    return this.sdk.capabilities;
  }

  static initialize() {
    if (!this.initialization) {
      this.sdk = this.selectSdk();
      this.initialization = Promise.race([
        this.sdk.initialize(),
        this.createTimeout(
          SDK_INIT_TIMEOUT_MS,
          `Timed out initializing ${this.sdk.name} SDK`,
        ),
      ]).catch((error) => {
        console.warn(`Failed to initialize ${this.sdk.name} SDK`, error);
        this.sdk = new BrowserSdk();
        return this.sdk.initialize();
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
    return this.sdk.showBanner();
  }

  static hideBanner() {
    return this.sdk.hideBanner();
  }

  static isInterstitialAvailable() {
    return this.sdk.isInterstitialAvailable();
  }

  static isRewardAdAvailable() {
    return this.sdk.isRewardAdAvailable();
  }

  static showInterstitial(options = {}) {
    this.sdk.showInterstitial(options);
  }

  static showRewarded(options = {}) {
    this.sdk.showRewarded(options);
  }

  static trackEvent(name, params = {}) {
    if (!ANALYTICS_NAME_PATTERN.test(name)) {
      return Promise.reject(
        new PlatformError("invalid_message", `Invalid analytics event name: ${name}`),
      );
    }
    if (!this.isFlatEventData(params)) {
      return Promise.reject(
        new PlatformError("invalid_message", "Analytics params must be flat scalar values"),
      );
    }
    return this.sdk.trackEvent(name, params);
  }

  static sendGameEvent(action, data = {}) {
    if (!this.isFlatEventData(data)) {
      return Promise.reject(
        new PlatformError("invalid_message", "Game event data must be flat scalar values"),
      );
    }
    return this.sdk.sendGameEvent(action, data);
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
    this.sdk.notifyGameReady();
  }

  static notifyGameplayStarted() {
    this.sdk.notifyGameplayStarted();
  }

  static notifyGameplayStopped() {
    this.sdk.notifyGameplayStopped();
  }

  static openMoreGames() {
    this.sdk.openMoreGames();
  }

  static openGame(gameId) {
    this.sdk.openGame(gameId);
  }

  static getLanguage() {
    return this.sdk.getLanguage();
  }

  static loadData(key) {
    return this.sdk.loadData(key);
  }

  static saveData(key, data) {
    return this.sdk.saveData(key, data);
  }

  static submitLeaderboardScore(leaderboardId, score) {
    return this.sdk.submitLeaderboardScore(leaderboardId, score);
  }

  static getProduct(productId) {
    return this.sdk.getProduct(productId);
  }

  static purchaseProduct(productId) {
    return this.sdk.purchaseProduct(productId);
  }

  static getPendingPurchase(productId) {
    return this.sdk.getPendingPurchase(productId);
  }

  static finishPurchase(purchase) {
    return this.sdk.finishPurchase(purchase);
  }

  static selectSdk() {
    switch (BUILD_ENVIRONMENT.sdk) {
      case "yandex":
        return new YandexSdk();
      case "native":
        return new NativeSdk(
          BUILD_ENVIRONMENT.target === "ios" ? "ios" : "android",
        );
      case "none":
      default:
        return new BrowserSdk();
    }
  }

  static isFlatEventData(data) {
    return (
      !!data &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      Object.keys(data).every((key) => {
        const value = data[key];
        return (
          typeof value === "string" ||
          typeof value === "boolean" ||
          (typeof value === "number" && Number.isFinite(value))
        );
      })
    );
  }
}

src.register("sdk.PlatformService", PlatformService);
src.expose({ PlatformService });

export { PlatformService };
