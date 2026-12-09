import { PlatformError, PlatformService } from "./platformService.js";
import { getAdsConfig } from "./adsConfig.js";

const COINS_500_PRODUCT_ID = "coins_500";
const COINS_500_AMOUNT = 500;
const COINS_500_AMOUNT_BONUS = 0.25;
const BEST_PLAYERS_LEADERBOARD_ID = "bestplayers";

class GameSdkIntegration {
  constructor() {
    this.initialized = false;
    this.adPauseDepth = 0;
    this.fullscreenAdInProgress = false;
    this.lastInterstitialOpenedAt = null;
    this.gameplayActive = false;
    this.processingPurchases = false;
  }

  async initialize() {
    if (this.initialized) return;

    await PlatformService.initialize();
    this.initialized = true;

    helper.game.onGameLoadedListeners.push(() => this.onGameLoaded());
    helper.game.onGameStartListeners.push(() => this.onGameplayStarted());
    helper.game.onGameOverListeners.push((type) => this.onGameOver(type));
  }

  onGameLoaded() {
    void PlatformService.gameLoaded({
      platform: PlatformService.platformName,
    }).catch((error) => console.warn("game.loaded event failed", error));
  }

  onGameplayStarted() {
    this.gameplayActive = true;
    void PlatformService.gameStarted({ level: CurrentLevel }).catch((error) =>
      console.warn("game.started event failed", error),
    );
    void PlatformService.levelStarted(CurrentLevel).catch(() => undefined);
  }

  onGameplayPaused(source = "game") {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
    void PlatformService.gamePaused({ source, level: CurrentLevel }).catch(
      () => undefined,
    );
  }

  onGameplayResumed(source = "game") {
    if (this.gameplayActive) return;
    this.gameplayActive = true;
    void PlatformService.gameResumed({ source, level: CurrentLevel }).catch(
      () => undefined,
    );
  }

  onGameOver(type) {
    const isWin = type === GAMEOVER_BY_WIN;
    const level = isWin ? CurrentLevel : Math.max(1, CurrentLevel);
    const event = isWin
      ? PlatformService.levelCompleted(level)
      : PlatformService.levelFailed(level, "out_of_space");
    void event.catch(() => undefined);
  }

  showInterstitialAd(options = {}) {
    return this.showAd("interstitial", options);
  }

  showRewardedAd(options = {}) {
    return this.showAd("rewarded", options);
  }

  isInterstitialAvailable() {
    return PlatformService.isInterstitialAvailable();
  }

  isRewardAdAvailable() {
    return PlatformService.isRewardAdAvailable();
  }

  isFullscreenAdActive() {
    return this.fullscreenAdInProgress || this.adPauseDepth > 0;
  }

  showAd(kind, options = {}) {
    const { onOpened, onClosed, onFailed, onRewarded } = options;
    const context = {
      kind,
      placement: options.placement ?? null,
      platform: PlatformService.platformName,
    };
    console.info("[Ads] requested", context, PlatformService.getAdDiagnostics());

    if (this.fullscreenAdInProgress) {
      return this.skipAd(
        kind,
        options,
        new PlatformError(
          "ad_in_progress",
          "A fullscreen ad is already in progress",
        ),
      );
    }

    const isRewarded = kind === "rewarded";
    if (!isRewarded) {
      const config = getAdsConfig(PlatformService.platformName);
      if (
        config.interstitialPlacements &&
        !config.interstitialPlacements.includes(options.placement)
      ) {
        return this.skipAd(
          kind,
          options,
          new PlatformError(
            "placement_disabled",
            "Interstitial placement is disabled",
          ),
        );
      }

      if (
        this.lastInterstitialOpenedAt !== null &&
        Date.now() - this.lastInterstitialOpenedAt < config.interstitialIntervalMs
      ) {
        return this.skipAd(
          kind,
          options,
          new PlatformError(
            "ad_cooldown",
            "Interstitial interval has not elapsed",
          ),
          {
            remainingMs:
              config.interstitialIntervalMs -
              (Date.now() - this.lastInterstitialOpenedAt),
          },
        );
      }
    }

    const isAvailable = isRewarded
      ? this.isRewardAdAvailable()
      : this.isInterstitialAvailable();

    if (!isAvailable) {
      return this.skipAd(
        kind,
        options,
        new PlatformError("unsupported", `${kind} ad is unavailable`),
      );
    }

    let completed = false;
    this.fullscreenAdInProgress = true;

    const complete = (outcome, callback, value) => {
      if (completed) return;

      completed = true;
      this.fullscreenAdInProgress = false;
      if (outcome === "failed") {
        console.warn("[Ads] failed", context, value);
      } else {
        console.info("[Ads] closed", context);
      }
      callback?.(value);
    };

    const wrappedOptions = {
      onOpened: isRewarded
        ? () => {
            console.info("[Ads] opened", context);
            onOpened?.();
          }
        : () => {
            // Failed requests do not consume the interval between shown ads.
            this.lastInterstitialOpenedAt = Date.now();
            console.info("[Ads] opened", context);
            onOpened?.();
          },
      onRewarded: (reward) => {
        console.info("[Ads] rewarded", context);
        onRewarded?.(reward);
      },
      onClosed: () => complete("closed", onClosed),
      onFailed: (error) => complete("failed", onFailed, error),
    };

    const failFromError = (error) => {
      complete(
        "failed",
        onFailed,
        error instanceof PlatformError
          ? error
          : new PlatformError("internal_error", String(error), error),
      );
    };

    try {
      const adResult = isRewarded
        ? PlatformService.showRewarded(wrappedOptions)
        : PlatformService.showInterstitial(wrappedOptions);

      Promise.resolve(adResult)
        .then((shown) => {
          console.info("[Ads] SDK result", context, { shown });
          if (shown === false) {
            complete(
              "failed",
              onFailed,
              new PlatformError("show_failed", `${kind} ad was not shown`),
            );
          }
        })
        .catch(failFromError);
    } catch (error) {
      failFromError(error);
    }

    return true;
  }

  skipAd(kind, options, error, details = {}) {
    console.warn("[Ads] skipped", {
      kind,
      placement: options.placement ?? null,
      platform: PlatformService.platformName,
      code: error.code,
      message: error.message,
      ...details,
    });
    this.deferAdFailure(options, error);
    return false;
  }

  deferAdFailure(options, error) {
    window.setTimeout(() => options.onFailed?.(error), 0);
  }

  safeSetPaused(paused, source) {
    try {
      helper.game.setPaused(paused);
    } catch (error) {
      console.warn("Could not update gameplay pause state", error);
    }

    if (paused) {
      this.onGameplayPaused(source);
    } else {
      this.onGameplayResumed(source);
    }
  }

  async purchaseCoins500(source = "shop") {
    await PlatformService.purchaseClicked(COINS_500_PRODUCT_ID, source).catch(
      () => undefined,
    );
    const purchase =
      await PlatformService.purchaseProduct(COINS_500_PRODUCT_ID);
    await this.applyCoinsPurchase(purchase);
    await PlatformService.finishPurchase(purchase);
    return purchase;
  }

  async processPendingPurchases() {
    if (this.processingPurchases) return;
    this.processingPurchases = true;

    try {
      const purchase =
        await PlatformService.getPendingPurchase(COINS_500_PRODUCT_ID);
      if (purchase) {
        await this.applyCoinsPurchase(purchase);
        await PlatformService.finishPurchase(purchase);
      }
    } catch (error) {
      console.warn("Pending purchase processing failed", error);
    } finally {
      this.processingPurchases = false;
    }
  }

  async applyCoinsPurchase(purchase) {
    if (purchase.productId !== COINS_500_PRODUCT_ID) return;

    Coins += COINS_500_AMOUNT + COINS_500_AMOUNT * COINS_500_AMOUNT_BONUS;
    await GameData.Save();
    SceneGame.instance?.updateCoins?.();
    if (SceneGame.instance) {
      playSound(SceneGame.instance, "reward");
    }
  }

  submitCurrentLevel() {
    void PlatformService.submitLeaderboardScore(
      BEST_PLAYERS_LEADERBOARD_ID,
      Math.max(1, CurrentLevel),
    ).catch((error) =>
      console.warn("Leaderboard score submission failed", error),
    );
  }
}

const PlatformGame = new GameSdkIntegration();

src.register("shared.GameSdkIntegration", GameSdkIntegration);
src.register("shared.PlatformGame", PlatformGame);
src.register("sdk.GameSdkIntegration", GameSdkIntegration);
src.register("sdk.PlatformGame", PlatformGame);
src.expose({
  GameSdkIntegration,
  PlatformGame,
});

const initializeGameSdkIntegration = () => PlatformGame.initialize();

export {
  BEST_PLAYERS_LEADERBOARD_ID,
  COINS_500_AMOUNT,
  COINS_500_AMOUNT_BONUS,
  COINS_500_PRODUCT_ID,
  GameSdkIntegration,
  PlatformGame,
  initializeGameSdkIntegration,
};
