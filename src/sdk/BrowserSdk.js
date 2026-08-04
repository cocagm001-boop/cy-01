import { PlatformError } from "./IPlatformSdk.js";

class BrowserSdk {
  name = "browser";
  capabilities = new Set(["storage"]);

  initialize() {
    return Promise.resolve();
  }

  showBanner() {
    return Promise.resolve();
  }

  hideBanner() {
    return Promise.resolve();
  }

  isInterstitialAvailable() {
    return false;
  }

  isRewardAdAvailable() {
    return false;
  }

  showInterstitial(options = {}) {
    this.failAd(options, "Interstitial ads are unavailable in browser mode");
  }

  showRewarded(options = {}) {
    this.failAd(options, "Rewarded ads are unavailable in browser mode");
  }

  trackEvent() {
    return Promise.resolve();
  }

  sendGameEvent() {
    return Promise.resolve();
  }

  notifyGameReady() {}
  notifyGameplayStarted() {}
  notifyGameplayStopped() {}
  openMoreGames() {}
  openGame() {}

  getLanguage() {
    return Promise.resolve(
      navigator.userLanguage ||
        navigator.language ||
        navigator.languages?.[0] ||
        "en",
    );
  }

  loadData(key) {
    try {
      const raw = localStorage.getItem(key);
      return Promise.resolve(raw ? JSON.parse(raw) : null);
    } catch (error) {
      return Promise.reject(error);
    }
  }

  saveData(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return Promise.resolve();
    } catch (error) {
      return Promise.reject(error);
    }
  }

  submitLeaderboardScore() {
    return Promise.resolve();
  }

  getProduct() {
    return Promise.resolve(null);
  }

  purchaseProduct(productId) {
    return Promise.reject(
      new PlatformError(
        "unsupported",
        `Purchases are unavailable in browser mode: ${productId}`,
      ),
    );
  }

  getPendingPurchase() {
    return Promise.resolve(null);
  }

  finishPurchase() {
    return Promise.resolve();
  }

  failAd(options, message) {
    window.setTimeout(
      () => options.onFailed?.(new PlatformError("unsupported", message)),
      0,
    );
  }
}

export { BrowserSdk };
