import { PlatformError } from "./IPlatformSdk.js";
import { NativeBridge } from "./NativeBridge.js";

const AD_LIFECYCLE_TIMEOUT_MS = 120000;
const PURCHASE_ACK_TIMEOUT_MS = 5 * 60 * 1000;

class NativeSdk {
  constructor(target) {
    this.name = `native-${target || NativeBridge.platform || "unknown"}`;
    this.bridge = new NativeBridge(target);
  }

  static isSupported(target) {
    return NativeBridge.isAvailable(target);
  }

  get capabilities() {
    return this.bridge.capabilities;
  }

  initialize() {
    return Promise.resolve();
  }

  showBanner() {
    return this.sendCommand("ad.banner.show", "banner");
  }

  hideBanner() {
    return this.sendCommand("ad.banner.hide", "banner");
  }

  isInterstitialAvailable() {
    return this.bridge.supports("interstitial");
  }

  isRewardAdAvailable() {
    return this.bridge.supports("rewarded");
  }

  showInterstitial(options = {}) {
    this.showFullscreen("ad.interstitial.show", "interstitial", options);
  }

  showRewarded(options = {}) {
    this.showFullscreen("ad.rewarded.show", "rewarded", options);
  }

  trackEvent(name, params = {}) {
    return this.sendEvent("analytics.track", { name, params });
  }

  sendGameEvent(action, data = {}) {
    return this.sendEvent(action, data);
  }

  notifyGameReady() {}
  notifyGameplayStarted() {}
  notifyGameplayStopped() {}

  openMoreGames() {
    void this.trackEvent("more_games_clicked").catch(() => undefined);
  }

  openGame(gameId) {
    void this.trackEvent("game_promo_clicked", { game_id: gameId }).catch(
      () => undefined,
    );
  }

  getLanguage() {
    return this.bridge
      .request("command", "language.get")
      .response.then((message) => message.data?.language || message.data?.lang || "en")
      .catch(() => navigator.language || "en");
  }

  loadData(key) {
    if (!this.bridge.supports("storage")) {
      return Promise.resolve(null);
    }

    return this.bridge
      .request("command", "storage.load", { key })
      .response.then((message) => message.data?.value ?? message.data?.data ?? null);
  }

  saveData(key, data) {
    if (!this.bridge.supports("storage")) {
      return Promise.resolve();
    }

    return this.bridge
      .request("command", "storage.save", { key, value: data })
      .response.then(() => undefined);
  }

  submitLeaderboardScore(leaderboardId, score) {
    if (!this.bridge.supports("leaderboard")) {
      return Promise.resolve();
    }

    return this.bridge
      .request("command", "leaderboard.score.submit", {
        leaderboard_id: leaderboardId,
        score,
      })
      .response.then(() => undefined);
  }

  getProduct(productId) {
    if (!this.bridge.supports("payments")) {
      return Promise.resolve(null);
    }

    return this.bridge
      .request("command", "iap.product.get", { product_id: productId })
      .response.then((message) => {
        const product = message.data?.product || message.data;
        if (!product || typeof product !== "object") return null;
        const price = product.price;
        if (typeof price !== "string" || price.length < 1) return null;

        return {
          id:
            typeof product.id === "string"
              ? product.id
              : typeof product.product_id === "string"
                ? product.product_id
                : productId,
          title: typeof product.title === "string" ? product.title : undefined,
          description:
            typeof product.description === "string"
              ? product.description
              : undefined,
          price,
          priceValue:
            typeof product.price_value === "string"
              ? product.price_value
              : typeof product.priceValue === "string"
                ? product.priceValue
                : undefined,
          priceCurrencyCode:
            typeof product.price_currency_code === "string"
              ? product.price_currency_code
              : typeof product.priceCurrencyCode === "string"
                ? product.priceCurrencyCode
                : undefined,
        };
      });
  }

  purchaseProduct(productId) {
    if (!this.bridge.supports("payments")) {
      return Promise.reject(
        new PlatformError("unsupported", "payments are not supported"),
      );
    }

    return this.bridge
      .request(
        "command",
        "iap.purchase",
        { product_id: productId },
        PURCHASE_ACK_TIMEOUT_MS,
      )
      .response.then((message) => this.toPlatformPurchase(productId, message));
  }

  getPendingPurchase(productId) {
    if (!this.bridge.supports("payments")) {
      return Promise.resolve(null);
    }

    return this.bridge
      .request("command", "iap.purchase.pending", { product_id: productId })
      .response.then((message) => {
        if (
          message.data?.purchased === false ||
          message.data?.purchase === null
        ) {
          return null;
        }
        return this.toPlatformPurchase(productId, message);
      })
      .catch((error) => {
        if (error instanceof PlatformError && error.code === "unsupported") {
          return null;
        }
        throw error;
      });
  }

  finishPurchase(purchase) {
    if (!this.bridge.supports("payments")) {
      return Promise.resolve();
    }

    return this.bridge
      .request("command", "iap.purchase.finish", {
        product_id: purchase.productId,
        purchase_token: purchase.purchaseToken || "",
      })
      .response.then(() => undefined)
      .catch((error) => {
        if (error instanceof PlatformError && error.code === "unsupported") {
          return;
        }
        throw error;
      });
  }

  sendCommand(action, capability) {
    if (!this.bridge.supports(capability)) {
      return Promise.reject(
        new PlatformError("unsupported", `${capability} is not supported`),
      );
    }
    return this.bridge
      .request("command", action)
      .response.then(() => undefined);
  }

  sendEvent(action, data) {
    if (action === "analytics.track" && !this.bridge.supports("analytics")) {
      return Promise.resolve();
    }
    return this.bridge
      .request("event", action, data)
      .response.then(() => undefined);
  }

  showFullscreen(action, capability, options) {
    let terminal = false;
    let rewardDelivered = false;
    let unsubscribe = () => {};
    let lifecycleTimer = 0;

    const fail = (error) => {
      if (terminal) return;
      terminal = true;
      window.clearTimeout(lifecycleTimer);
      unsubscribe();
      options.onFailed?.(error);
    };

    if (!this.bridge.supports(capability)) {
      fail(new PlatformError("unsupported", `${capability} is not supported`));
      return;
    }

    const request = this.bridge.request("command", action, {
      ...(options.placement ? { placement: options.placement } : {}),
    });

    unsubscribe = this.bridge.onMessage((message) => {
      if (
        terminal ||
        message.id !== request.id ||
        message.type !== "ad.event"
      ) {
        return;
      }
      const event = message.data?.event;
      if (event === "opened") {
        options.onOpened?.();
      } else if (event === "rewarded" && capability === "rewarded") {
        if (!rewardDelivered) {
          rewardDelivered = true;
          options.onRewarded?.(message.data?.reward);
        }
      } else if (event === "closed") {
        terminal = true;
        window.clearTimeout(lifecycleTimer);
        unsubscribe();
        options.onClosed?.();
      } else if (event === "failed") {
        fail(
          new PlatformError(
            message.data?.code || "show_failed",
            message.data?.message || `${capability} ad failed`,
            message,
          ),
        );
      }
    });

    lifecycleTimer = window.setTimeout(
      () => fail(new PlatformError("timeout", `${capability} ad timed out`)),
      AD_LIFECYCLE_TIMEOUT_MS,
    );

    request.response.catch((error) =>
      fail(
        error instanceof PlatformError
          ? error
          : new PlatformError("internal_error", String(error)),
      ),
    );
  }

  toPlatformPurchase(productId, message) {
    const purchase = message.data?.purchase || message.data || {};
    const expiresAt =
      this.readTimestamp(purchase.expires_at) ||
      this.readTimestamp(purchase.expiresAt) ||
      this.readTimestamp(purchase.expiration_timestamp_ms);

    return {
      productId:
        typeof purchase.product_id === "string"
          ? purchase.product_id
          : typeof purchase.productId === "string"
            ? purchase.productId
            : productId,
      purchaseToken:
        typeof purchase.purchase_token === "string"
          ? purchase.purchase_token
          : typeof purchase.purchaseToken === "string"
            ? purchase.purchaseToken
            : undefined,
      expiresAt,
      response: message,
    };
  }

  readTimestamp(value) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
      const timestamp = Date.parse(value);
      return Number.isFinite(timestamp) ? timestamp : undefined;
    }
    return undefined;
  }
}

export { NativeSdk };
