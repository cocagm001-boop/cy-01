// Refactored AdHelper class with improved readability and maintainability

class AdHelper {
  /**
   * @param {Object} config - Configuration object for ad behavior.
   */
  constructor(config) {
    // Primary configuration
    this.config = config;

    // Derived state
    this.lastAdTime = null;
    this.startTime = 0; // will be set when firstAdDelay is enabled

    // Listener arrays
    this.onShowAdListeners = [];
    this.onShowAdSuccessfullListener = [];

    // Conditions that must pass before an ad can be shown
    this.interstitialAdConditions = [];

    // AFK-related properties (set later if afkTimer > 0)
    this.afkTimeoutId = null;
    this.boundResetAfkTimer = null;

    // Initialization routines
    this._initTestMode();
    this._initAfkAd();
    this._initFirstAdDelay();
  }

  // ---------- Public API ----------

  setEnabled(enabled) {
    this.config.enabled = enabled;
  }

  setTriggerPointsEnabled(enabled) {
    this.config.enableTriggerPoints = enabled;
  }

  /**
   * Add a condition that must be satisfied before an ad of certain types can be shown.
   * @param {Function} conditionFn - Function that returns true if ad can be shown.
   * @param {string|string[]} [adTypes=null] - Ad type(s) this condition applies to; if null, applies to all.
   */
  addInterstitialAdCondition(conditionFn, adTypes = null) {
    if (adTypes != null && !Array.isArray(adTypes)) {
      adTypes = [adTypes];
    }
    this.interstitialAdConditions.push({ fn: conditionFn, adTypes });
  }

  /**
   * Trigger an ad point – only if trigger points are enabled and conditions allow.
   * @param {string|Object} [point] - Either an ad type string or an options object.
   */
  triggerAdPoint(point) {
    if (!this.config.enableTriggerPoints) {
      return;
    }

    const options = typeof point === "string" ? { adType: point } : point || {};
    if (!options.adType) {
      options.adType = "default";
    }

    inlogicLog(`Trigger point. Type: ${options.adType}`);

    if (this._canAdBeShown(options)) {
      this._showAd(options);
    }
  }

  /**
   * Force-trigger a custom ad point, bypassing condition checks.
   * @param {Object} [options] - Ad options (adType, etc.).
   */
  triggerCustomAdPoint(options = {}) {
    if (!options.adType) {
      options.adType = "default";
    }
    inlogicLog(`Custom Trigger point. Type: ${options.adType}`);
    this._showAd(options);
  }

  /**
   * Called when an ad is successfully watched.
   * @param {Object} [adData] - Additional ad data.
   */
  adSuccessful(adData) {
    inlogicLog("Ad succesfuly watched");

    this.lastAdTime = Date.now();
    if (adData?.customLastAdTime != null) {
      this.lastAdTime = adData.customLastAdTime;
    }

    this.onShowAdSuccessfullListener.forEach((listener) => {
      listener.call(window, adData);
    });

    // Reset Phaser input if running in a Phaser 3 environment
    if (inlHelper?.utilities?.isPhaser3?.()) {
      inlHelper.utilities.resetPhaserInput();
    }
  }

  // ---------- Private Methods ----------

  _initTestMode() {
    if (this.config.test && this.config.enabled) {
      showToast("TEST INTERSTITIAL ADS ALLOWED");
    }
  }

  _initAfkAd() {
    const afkTimer = this.config.afkTimer;
    if (afkTimer <= 0) {
      return;
    }

    if (afkTimer < 30000) {
      console.warn("Afk timer is probably very low");
    }

    this.boundResetAfkTimer = this._resetAfkTimer.bind(this);
    document.addEventListener("keydown", this.boundResetAfkTimer);
    document.addEventListener("mousedown", this.boundResetAfkTimer);
    document.addEventListener("touchstart", this.boundResetAfkTimer);

    this._resetAfkTimer();
  }

  _initFirstAdDelay() {
    const delay = this.config.firstAdDelay;
    if (delay > 0) {
      this.startTime = Date.now();
      this.config.firstAdDelay = delay;
    }
  }

  _enableFirstAdDelay(delay = this.config.firstAdDelay) {
    this.startTime = Date.now();
    this.config.firstAdDelay = delay;
  }

  _showAd(adOptions) {
    if (!this.config.enabled) {
      return;
    }

    if (this.config.test) {
      this.showFakeAd(); // assume this method exists
    }

    this.onShowAdListeners.forEach((listener) => {
      listener.call(window, adOptions);
    });

    if (this.config.autoAdSuccessful) {
      this.adSuccessful(adOptions);
    }
  }

  /**
   * Check if an ad can be shown based on all conditions and timers.
   * @param {Object} adOptions - Contains adType and other options.
   * @returns {boolean}
   */
  _canAdBeShown(adOptions) {
    if (!this.config.enabled) {
      return false;
    }

    const now = Date.now();
    const adType = adOptions.adType;
    const firstAdDelay = this.config.firstAdDelay;

    // ----- First ad delay checks -----
    if (firstAdDelay > 0) {
      const elapsed = now - this.startTime;

      if (elapsed < firstAdDelay) {
        const remaining = ((firstAdDelay - elapsed) / 1000).toFixed(1);
        inlogicLog(
          `${remaining} seconds remaining to show first ad from start`,
        );
        return false;
      }

      // Extra restriction for gameplay-interrupting ads
      if (
        adType === AD_TYPES.GAMEPLAY_INTERRUPTING &&
        elapsed < this.config.gameplayAdTimer
      ) {
        const remaining = (
          (this.config.gameplayAdTimer - elapsed) /
          1000
        ).toFixed(1);
        inlogicLog(
          `${remaining} seconds remaining to show first gameplay interrupting ad`,
        );
        return false;
      }
    }

    // ----- Cooldown checks -----
    const cooldownTimer = this.config.cooldownTimer;
    if (cooldownTimer > 0) {
      const timeSinceLastAd = now - this.lastAdTime;
      const isGameplayAd =
        adType === AD_TYPES.GAMEPLAY ||
        adType === AD_TYPES.GAMEPLAY_INTERRUPTING;

      if (isGameplayAd) {
        // Gameplay ad specific cooldown / level checks
        const level = this.config.gameplayAdsLevel;

        if (level === GAMEPLAY_ADS_LEVELS.NONE) {
          inlogicLog("All gameplay ads are disabled (Level: NONE)");
          return false;
        }

        if (
          level === GAMEPLAY_ADS_LEVELS.NON_INTERRUPTING &&
          adType === AD_TYPES.GAMEPLAY_INTERRUPTING
        ) {
          inlogicLog(
            "Interrupting gameplay ads are disabled (Level: NON_INTERRUPTING)",
          );
          return false;
        }

        // Determine the cooldown to apply
        let requiredCooldown = this.config.gameplayAdTimer;
        if (
          adType === AD_TYPES.GAMEPLAY &&
          adsConfig.regularCooldownGameplayAds === true
        ) {
          requiredCooldown = cooldownTimer;
        }

        if (timeSinceLastAd < requiredCooldown) {
          const remaining = (
            (requiredCooldown - timeSinceLastAd) /
            1000
          ).toFixed(1);
          inlogicLog(
            `${remaining} seconds remaining from AD Gameplay Cooldown`,
          );
          return false;
        }
      } else {
        // Non-gameplay ads use the general cooldown
        if (timeSinceLastAd < cooldownTimer) {
          const remaining = ((cooldownTimer - timeSinceLastAd) / 1000).toFixed(
            1,
          );
          inlogicLog(`${remaining} seconds remaining from AD Cooldown`);
          return false;
        }
      }
    }

    // ----- Custom interstitial conditions -----
    for (const condition of this.interstitialAdConditions) {
      const { fn, adTypes } = condition;
      if (adTypes == null || adTypes.includes(adType)) {
        if (!fn()) {
          inlogicLog("Interstitial ad blocked by custom condition");
          return false;
        }
      }
    }

    return true;
  }

  // ---------- AFK Ad Helpers ----------

  _retryAfkAd() {
    inlogicLog("Attempting AFK ad...");
    if (document.visibilityState === "visible") {
      this.triggerAdPoint({ adType: AD_TYPES.AFK });
    }
    this.afkTimeoutId = setTimeout(() => this._retryAfkAd(), 5000);
  }

  _resetAfkTimer() {
    clearTimeout(this.afkTimeoutId);
    this.afkTimeoutId = setTimeout(
      () => this._retryAfkAd(),
      this.config.afkTimer,
    );
  }

  // ---------- Cleanup (optional) ----------
  destroy() {
    if (this.boundResetAfkTimer) {
      document.removeEventListener("keydown", this.boundResetAfkTimer);
      document.removeEventListener("mousedown", this.boundResetAfkTimer);
      document.removeEventListener("touchstart", this.boundResetAfkTimer);
      this.boundResetAfkTimer = null;
    }
    if (this.afkTimeoutId) {
      clearTimeout(this.afkTimeoutId);
      this.afkTimeoutId = null;
    }
  }
}

// Registration and export (kept as original)
src.register("inlogic.AdHelper", AdHelper);
src.expose({ AdHelper });

export { AdHelper };
