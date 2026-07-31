// Refactored InlAdsense class with improved readability, maintainability, and consistent naming

/**
 * Manages Google AdSense integration and ad break lifecycle.
 * Handles both interstitial and rewarded ads with proper pause/mute and event tracking.
 */
class InlAdsense {
  constructor() {
    this.enabled = false;
    this.fullscreenAdVisible = false;
    this.loaded = false;
    this._adConfigRetryTimer = null;
  }

  /**
   * Enable AdSense and initialize the script and listeners.
   */
  enable() {
    if (this.enabled) return;

    this.enabled = true;
    this.fullscreenAdVisible = false;
    this.loaded = false;
    // Reset auto-success flag in global config (assumed to be used by AdHelper)
    adsConfig.autoAdSuccessful = false;

    this._initAdsense();
  }

  // ---------- Private Initialization ----------

  /**
   * Load Google AdSense script and configure if not already loaded.
   */
  _initAdsense() {
    if (!this.enabled) return;

    // Prevent duplicate script injection
    if (!window.adsbygoogleLoaded) {
      this.loaded = true;
      window.adsbygoogleLoaded = true;
      window.adsbygoogle = window.adsbygoogle || [];

      const script = document.createElement("script");
      script.async = true;
      script.src =
        "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4405033009763302";
      script.crossOrigin = "anonymous";
      script.setAttribute("data-ad-frequency-hint", "1s");

      // Optional configuration from adsenseConfig
      if (adsenseConfig.placeholderAds) {
        script.setAttribute("data-adbreak-test", "on");
      }
      if (adsenseConfig.channelId) {
        script.setAttribute("data-ad-channel", adsenseConfig.channelId);
      }

      script.onload = () => {
        // Define adBreak and adConfig globally
        window.adBreak = window.adConfig = (params) => {
          window.adsbygoogle.push(params);
        };
        this._configureAdsense();
      };

      document.head.appendChild(script);
    }

    // Set up automatic event listeners if configured
    if (adsenseConfig.automaticListeners) {
      this._setupAdListeners();
    }
  }

  /**
   * Configure AdSense with preload and sound settings; retry if adConfig not ready.
   */
  _configureAdsense() {
    if (typeof window.adConfig !== "function") {
      clearTimeout(this._adConfigRetryTimer);
      this._adConfigRetryTimer = setTimeout(() => this._configureAdsense(), 50);
      return;
    }

    window.adConfig({
      preloadAdBreaks: "on",
      sound: "on",
    });
    inlogicLog("Adsense configured");
  }

  /**
   * Register ad listeners to trigger ad breaks when the AdHelper signals.
   */
  _setupAdListeners() {
    inlHelper.ads.onShowAdListeners.push((adOptions) => {
      this.showAdBreak(adOptions);
    });

    inlHelper.rewardAds.onShowRewardAdListeners.push(
      (onViewed, onDismissed, context) => {
        this.showAdBreakRewarded(onViewed, onDismissed, context);
      },
    );
  }

  // ---------- Public Ad Break Methods ----------

  /**
   * Display an interstitial ad break.
   * @param {Object} adOptions - Contains adType and other options.
   */
  showAdBreak(adOptions) {
    if (this.fullscreenAdVisible || !this.enabled) return;

    const adType = adOptions.adType;
    const breakType = this._mapAdTypeToBreakType(adType);

    this.fullscreenAdVisible = true;

    if (typeof adBreak !== "function") {
      // If adBreak is not defined, we cannot show the ad; reset visibility and return.
      this.fullscreenAdVisible = false;
      inlogicLog("adBreak not available for interstitial ad");
      return;
    }

    adBreak({
      type: breakType,
      adBreakDone: (breakResult) => {
        this._onAdFinished(breakType, breakResult.breakStatus);
        if (breakResult.breakStatus === "viewed") {
          inlHelper.ads.adSuccessful(adOptions);
        }
        this.fullscreenAdVisible = false;
        this._unpauseGame();
      },
      beforeAd: () => {
        this._pauseGame();
      },
    });
  }

  /**
   * Display a rewarded ad break.
   * @param {Function} onViewed - Callback when ad is viewed successfully.
   * @param {Function} onDismissed - Callback when ad is dismissed.
   * @param {*} context - 'this' context for the callbacks.
   */
  showAdBreakRewarded(onViewed, onDismissed, context) {
    if (this.fullscreenAdVisible || !this.enabled) return;

    this.fullscreenAdVisible = true;

    if (typeof adBreak !== "function") {
      this.fullscreenAdVisible = false;
      inlogicLog("adBreak not available for rewarded ad");
      // Optionally call onDismissed to signal failure?
      if (typeof onDismissed === "function") {
        onDismissed.call(context);
      }
      return;
    }

    adBreak({
      type: "reward",
      beforeReward: (rewardFn) => {
        if (typeof rewardFn === "function") {
          rewardFn();
        }
      },
      beforeAd: () => {
        this._pauseGame();
      },
      adDismissed: () => {
        if (typeof onDismissed === "function") {
          onDismissed.call(context);
        }
      },
      adViewed: () => {
        if (typeof onViewed === "function") {
          onViewed.call(context);
        }
      },
      afterAd: () => {
        this._unpauseGame();
      },
      adBreakDone: (breakResult) => {
        this._onAdFinished("reward", breakResult.breakStatus);
        // If not viewed or dismissed, treat as failure and call onDismissed
        const status = breakResult.breakStatus;
        if (status !== "viewed" && status !== "dismissed") {
          if (typeof onDismissed === "function") {
            onDismissed.call(context);
          }
        }
        this.fullscreenAdVisible = false;
      },
    });
  }

  // ---------- Private Helpers ----------

  /**
   * Map internal ad types to Google AdBreak type strings.
   * @param {string} adType - Internal ad type constant.
   * @returns {string} Google ad break type.
   */
  _mapAdTypeToBreakType(adType) {
    switch (adType) {
      case AD_TYPES.PREROLL:
        return "preroll";
      case AD_TYPES.GAME_LOADED:
        return "start";
      case AD_TYPES.GAME_OVER:
        return "next";
      default:
        return "browse";
    }
  }

  /**
   * Pause the game and mute audio before an ad.
   */
  _pauseGame() {
    inlHelper.game.setPaused(true);
    inlHelper.game.setMute(true);
  }

  /**
   * Unpause the game and unmute audio after an ad.
   */
  _unpauseGame() {
    inlHelper.game.setPaused(false);
    inlHelper.game.setMute(false);
  }

  /**
   * Handle ad completion events and track analytics.
   * @param {string} breakType - The type of ad break ('preroll', 'start', 'next', 'browse', 'reward').
   * @param {string} status - Break status ('viewed', 'dismissed', 'error', etc.).
   */
  _onAdFinished(breakType, status) {
    inlogicLog("Ad finished", breakType, status);

    const eventsManager = inlHelper.eventsManager;
    const track = (eventName, params = {}) => {
      eventsManager.trackEvent(eventName, params);
    };

    if (breakType === "reward") {
      const isDismissed = status === "dismissed";
      const isViewed = status === "viewed";

      if (isViewed) {
        track(eventsManager.events.AD_REWARDED_COMPLETED);
        track(eventsManager.events.AD_IMPRESSION);
      } else if (isDismissed) {
        track(eventsManager.events.AD_REWARDED_DISMISSED, {
          reason: "dismissed",
        });
        track(eventsManager.events.AD_IMPRESSION);
      }
      // Other statuses (e.g., error) are not tracked here, but could be added.
    } else {
      // Interstitial ads
      if (status === "viewed") {
        track(eventsManager.events.AD_IMPRESSION, { interstitial: true });
      }
    }
  }

  /**
   * Optional cleanup method to remove listeners and timers.
   */
  destroy() {
    if (this._adConfigRetryTimer) {
      clearTimeout(this._adConfigRetryTimer);
      this._adConfigRetryTimer = null;
    }
    // Note: Removing event listeners from inlHelper would require storing bound references.
    // This implementation assumes the class lifecycle is managed externally.
  }
}

// Registration and export (kept as original)
src.register("inlogic.InlAdsense", InlAdsense);
src.expose({ InlAdsense });

export { InlAdsense };
