import { PlatformService } from "./PlatformService.js";
import { PlatformError } from "./IPlatformSdk.js";

const COINS_500_PRODUCT_ID = "coins_500";
const COINS_500_AMOUNT = 500;
const BEST_PLAYERS_LEADERBOARD_ID = "bestplayers";

class GameSdkIntegration {
  constructor() {
    this.initialized = false;
    this.adPauseDepth = 0;
    this.fullscreenAdInProgress = false;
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
    return this.showAdWithPause("interstitial", options);
  }

  showRewardedAd(options = {}) {
    return this.showAdWithPause("rewarded", options);
  }

  isInterstitialAvailable() {
    return PlatformService.isInterstitialAvailable();
  }

  isRewardAdAvailable() {
    return PlatformService.isRewardAdAvailable();
  }

  showAdWithPause(kind, options = {}) {
    if (this.fullscreenAdInProgress) {
      this.deferAdFailure(
        options,
        new PlatformError("ad_in_progress", "A fullscreen ad is already in progress"),
      );
      return false;
    }

    const isAvailable =
      kind === "rewarded"
        ? this.isRewardAdAvailable()
        : this.isInterstitialAvailable();
    if (!isAvailable) {
      this.deferAdFailure(
        options,
        new PlatformError("unsupported", `${kind} ad is unavailable`),
      );
      return false;
    }

    let terminal = false;
    let pauseApplied = false;
    const shouldPauseGame = options.pauseGame !== false;

    this.fullscreenAdInProgress = true;

    const pause = () => {
      if (!shouldPauseGame) return;
      if (pauseApplied) return;
      pauseApplied = true;
      this.adPauseDepth += 1;
      if (this.adPauseDepth === 1) {
        this.safeSetPaused(true, "ad");
      }
    };
    const resume = (callback, value) => {
      if (terminal) return;
      terminal = true;
      this.fullscreenAdInProgress = false;
      if (pauseApplied) {
        this.adPauseDepth = Math.max(0, this.adPauseDepth - 1);
        if (this.adPauseDepth === 0) {
          this.safeSetPaused(false, "ad");
        }
      }
      callback?.(value);
    };

    pause();

    const wrappedOptions = {
      ...options,
      onOpened: () => {
        pause();
        options.onOpened?.();
      },
      onClosed: () => resume(options.onClosed),
      onFailed: (error) => resume(options.onFailed, error),
      onRewarded: options.onRewarded,
    };

    try {
      if (kind === "rewarded") {
        PlatformService.showRewarded(wrappedOptions);
      } else {
        PlatformService.showInterstitial(wrappedOptions);
      }
    } catch (error) {
      resume(
        options.onFailed,
        error instanceof PlatformError
          ? error
          : new PlatformError("internal_error", String(error), error),
      );
    }

    return true;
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

    Coins += COINS_500_AMOUNT;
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
  COINS_500_PRODUCT_ID,
  GameSdkIntegration,
  PlatformGame,
  initializeGameSdkIntegration,
};
