import { PlatformError } from "./IPlatformSdk.js";

const YANDEX_SDK_URL = "https://yandex.ru/games/sdk/v2";
const YANDEX_PORTAL_SDK_PATH = "/sdk.js";
const YANDEX_SDK_LOAD_TIMEOUT_MS = 8000;
const YANDEX_DEFAULT_LANGUAGE = "ru";

class YandexSdk {
  name = "yandex";
  supportedCapabilities = new Set();
  paymentsPromise = null;
  playerPromise = null;
  leaderboardsPromise = null;

  get capabilities() {
    return this.supportedCapabilities;
  }

  static isSupported() {
    return typeof window.YaGames !== "undefined";
  }

  async initialize() {
    await this.loadSdkScript();

    if (!window.ysdk) {
      if (!window.YaGames?.init) {
        throw new PlatformError(
          "unsupported",
          "Yandex Games SDK is unavailable",
        );
      }
      window.ysdk = await window.YaGames.init();
    }

    const ads = window.ysdk?.adv;
    if (typeof ads?.showFullscreenAdv === "function") {
      this.supportedCapabilities.add("interstitial");
    }
    if (typeof ads?.showRewardedVideo === "function") {
      this.supportedCapabilities.add("rewarded");
    }
    if (
      typeof ads?.showBannerAdv === "function" &&
      typeof ads?.hideBannerAdv === "function"
    ) {
      this.supportedCapabilities.add("banner");
    }
    if (
      window.ysdk?.payments ||
      typeof window.ysdk?.getPayments === "function"
    ) {
      this.supportedCapabilities.add("payments");
    }
    if (typeof window.ysdk?.getPlayer === "function") {
      this.supportedCapabilities.add("storage");
    }
    if (typeof window.ysdk?.getLeaderboards === "function") {
      this.supportedCapabilities.add("leaderboard");
    }
  }

  loadSdkScript() {
    if (window.YaGames?.init) {
      return Promise.resolve();
    }

    const existingScript = Array.from(document.scripts).find((script) => {
      const src = script.getAttribute("src");
      return src === YANDEX_SDK_URL || src === YANDEX_PORTAL_SDK_PATH;
    });

    if (existingScript) {
      return this.waitForSdkScript(existingScript);
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = YANDEX_SDK_URL;
      script.async = true;
      this.bindSdkScriptEvents(script, resolve, reject);
      document.head.appendChild(script);
    });
  }

  waitForSdkScript(script) {
    return new Promise((resolve, reject) => {
      if (window.YaGames?.init) {
        resolve();
        return;
      }

      this.bindSdkScriptEvents(script, resolve, reject);
    });
  }

  bindSdkScriptEvents(script, resolve, reject) {
    let settled = false;
    const cleanup = () => {
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
      window.clearTimeout(timeoutId);
    };
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      cleanup();
      callback(value);
    };
    const onLoad = () => finish(resolve);
    const onError = () =>
      finish(
        reject,
        new PlatformError("unsupported", "Failed to load Yandex Games SDK"),
      );
    const timeoutId = window.setTimeout(
      () =>
        finish(
          reject,
          new PlatformError("timeout", "Timed out loading Yandex Games SDK"),
        ),
      YANDEX_SDK_LOAD_TIMEOUT_MS,
    );

    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });
  }

  showBanner() {
    const method = window.ysdk?.adv?.showBannerAdv;
    return typeof method === "function"
      ? Promise.resolve(method.call(window.ysdk.adv)).then(() => undefined)
      : Promise.resolve();
  }

  hideBanner() {
    const method = window.ysdk?.adv?.hideBannerAdv;
    return typeof method === "function"
      ? Promise.resolve(method.call(window.ysdk.adv)).then(() => undefined)
      : Promise.resolve();
  }

  isInterstitialAvailable() {
    return true;
  }

  isRewardAdAvailable() {
    return true;
  }

  showInterstitial(options = {}) {
    const sdk = window.ysdk;
    if (!sdk?.adv?.showFullscreenAdv) {
      options.onFailed?.(
        new PlatformError("unsupported", "Yandex interstitial is unavailable"),
      );
      return;
    }

    try {
      sdk.adv.showFullscreenAdv({
        callbacks: {
          onOpen: () => options.onOpened?.(),
          onClose: (wasShown) => {
            if (wasShown === false) {
              options.onFailed?.(
                new PlatformError(
                  "show_failed",
                  "Yandex interstitial was not shown",
                ),
              );
              return;
            }
            options.onClosed?.();
          },
          onError: (error) =>
            options.onFailed?.(
              new PlatformError("show_failed", String(error), error),
            ),
        },
      });
    } catch (error) {
      options.onFailed?.(
        new PlatformError("internal_error", String(error), error),
      );
    }
  }

  showRewarded(options = {}) {
    const method = window.ysdk?.adv?.showRewardedVideo;
    if (typeof method !== "function") {
      options.onFailed?.(
        new PlatformError("unsupported", "Yandex rewarded ad is unavailable"),
      );
      return;
    }

    let terminal = false;
    let rewardDelivered = false;
    const fail = (error) => {
      if (terminal) return;
      terminal = true;
      options.onFailed?.(
        error instanceof PlatformError
          ? error
          : new PlatformError("show_failed", String(error), error),
      );
    };

    try {
      method.call(window.ysdk.adv, {
        callbacks: {
          onOpen: () => options.onOpened?.(),
          onRewarded: () => {
            if (rewardDelivered) return;
            rewardDelivered = true;
            options.onRewarded?.();
          },
          onClose: () => {
            if (terminal) return;
            terminal = true;
            options.onClosed?.();
          },
          onError: fail,
        },
      });
    } catch (error) {
      fail(error);
    }
  }

  trackEvent() {
    return Promise.resolve();
  }

  sendGameEvent() {
    return Promise.resolve();
  }

  notifyGameReady() {
    window.ysdk?.features?.LoadingAPI?.ready?.();
  }

  notifyGameplayStarted() {
    window.ysdk?.features?.GameplayAPI?.start?.();
  }

  notifyGameplayStopped() {
    window.ysdk?.features?.GameplayAPI?.stop?.();
  }

  openMoreGames() {
    window.ysdk?.features?.GamesAPI?.getAllGames?.()
      .then(({ developerURL }) => window.open(developerURL))
      .catch((error) => console.warn(`Could not open Yandex games: ${error}`));
  }

  openGame(gameId) {
    window.ysdk?.features?.GamesAPI?.getGameByID?.(gameId)
      .then(({ isAvailable, game }) => {
        if (isAvailable) window.open(game.url);
      })
      .catch((error) => console.warn(`Could not open Yandex game: ${error}`));
  }

  getLanguage() {
    const lang =
      window.ysdk?.environment?.i18n?.lang ||
      window.ysdk?.getEnvironment?.()?.i18n?.lang;
    return lang || YANDEX_DEFAULT_LANGUAGE;
  }

  async loadData(key) {
    const player = await this.getPlayer();
    const data = await player.getData([key]);
    return data?.[key] || null;
  }

  async saveData(key, data) {
    const player = await this.getPlayer();
    await player.setData({ [key]: data }, true);
  }

  async submitLeaderboardScore(leaderboardId, score) {
    await window?.ysdk.leaderboards.setScore(leaderboardId, score);
  }

  getProduct(productId) {
    return this.getPayments()
      .then((payments) => payments.getCatalog())
      .then((catalog) => {
        const product = catalog.find((item) => item.id === productId);
        if (!product) return null;
        return {
          id: product.id,
          title: product.title,
          description: product.description,
          price: product.price,
          priceValue: product.priceValue,
          priceCurrencyCode: product.priceCurrencyCode,
        };
      });
  }

  purchaseProduct(productId) {
    return this.getPayments()
      .then((payments) => payments.purchase({ id: productId }))
      .then((purchase) => this.toPlatformPurchase(productId, purchase));
  }

  getPendingPurchase(productId) {
    return this.getPayments()
      .then((payments) => payments.getPurchases())
      .then((purchases) => {
        if (!Array.isArray(purchases)) return null;
        const purchase = purchases.find(
          (item) =>
            item.productID === productId || item.productId === productId,
        );
        return purchase ? this.toPlatformPurchase(productId, purchase) : null;
      });
  }

  finishPurchase(purchase) {
    if (!purchase.purchaseToken) {
      return Promise.resolve();
    }

    return this.getPayments()
      .then((payments) => payments.consumePurchase(purchase.purchaseToken))
      .then(() => undefined);
  }

  getPlayer() {
    if (!this.playerPromise) {
      if (typeof window.ysdk?.getPlayer !== "function") {
        return Promise.reject(
          new PlatformError(
            "unsupported",
            "Yandex player storage is unavailable",
          ),
        );
      }
      this.playerPromise = window.ysdk.getPlayer({ scopes: false });
    }
    return this.playerPromise;
  }

  getLeaderboards() {
    if (!this.leaderboardsPromise) {
      if (typeof window.ysdk?.getLeaderboards !== "function") {
        return Promise.reject(
          new PlatformError(
            "unsupported",
            "Yandex leaderboards are unavailable",
          ),
        );
      }
      this.leaderboardsPromise = window.ysdk.getLeaderboards();
    }
    return this.leaderboardsPromise;
  }

  getPayments() {
    if (!this.paymentsPromise) {
      const sdk = window.ysdk;
      if (!sdk) {
        return Promise.reject(
          new PlatformError("unsupported", "Yandex SDK is unavailable"),
        );
      }

      this.paymentsPromise =
        typeof sdk.getPayments === "function"
          ? sdk.getPayments()
          : sdk.payments
            ? Promise.resolve(sdk.payments)
            : Promise.reject(
                new PlatformError(
                  "unsupported",
                  "Yandex payments are unavailable",
                ),
              );
    }
    return this.paymentsPromise;
  }

  toPlatformPurchase(productId, purchase) {
    return {
      productId: purchase.productID || purchase.productId || productId,
      purchaseToken: purchase.purchaseToken,
      response: purchase,
    };
  }
}

export { YandexSdk };
