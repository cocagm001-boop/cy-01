class AdHelper {
  constructor(a) {
    this.config = a;
    this.lastAdTime = null;
    this.enabled = a.enabled;
    this.enableTriggerPoints = a.enableTriggerPoints;
    this.onShowAdListeners = [];
    this.onShowAdSuccessfullListener = [];
    this.interstitialAdConditions = [];
    this.config.test &&
      this.enabled &&
      showToast("TEST INTERSTITIAL ADS ALLOWED");
    0 < this.config.afkTimer &&
      (3e4 > this.config.afkTimer &&
        console.warn("Afk timer is probably very low"),
      this._initAfkAd());
    0 < this.config.firstAdDelay && this._enableFirstAdDelay();
  }
  setEnabled(a) {
    this.enabled = a;
    this.config.enabled = a;
  }
  setTriggerPointsEnabled(a) {
    this.enableTriggerPoints = a;
    this.config.enableTriggerPoints = a;
  }
  addInterstitialAdCondition(a, b = null) {
    null == b || Array.isArray(b) || (b = [b]);
    this.interstitialAdConditions.push({ fn: a, adTypes: b });
  }
  _enableFirstAdDelay(a = this.config.firstAdDelay) {
    this.startTime = Date.now();
    this.config.firstAdDelay = a;
  }
  triggerAdPoint(a) {
    this.enableTriggerPoints &&
      ((a = "string" === typeof a ? { adType: a } : a || {}),
      a.adType || (a.adType = "default"),
      inlogicLog("Trigger point. Type: " + a.adType),
      this._canAdBeShown(a) && this._showAd(a));
  }
  triggerCustomAdPoint(a) {
    null == a && (a = {});
    null == a.adType && (a.adType = "default");
    inlogicLog("Custom Trigger point. Type: " + a.adType);
    this._showAd(a);
  }
  _showAd(a) {
    0 != this.config.enabled &&
      (this.config.test && this.showFakeAd(),
      this.onShowAdListeners.forEach((b) => {
        b.call(window, a);
      }),
      this.config.autoAdSuccessful && this.adSuccessful(a));
  }
  adSuccessful(a) {
    inlogicLog("Ad succesfuly watched");
    this.lastAdTime = Date.now();
    null != a &&
      null != a.customLastAdTime &&
      (this.lastAdTime = a.customLastAdTime);
    this.onShowAdSuccessfullListener.forEach((b) => {
      b.call(window, a);
    });
    inlHelper.utilities.isPhaser3() && inlHelper.utilities.resetPhaserInput();
  }
  _canAdBeShown(a) {
    if (!this.enabled) return !1;
    let b = Date.now();
    let e;
    if (0 < this.config.firstAdDelay) {
      e = b - this.startTime;
      if (e < this.config.firstAdDelay)
        return (
          (a = ((this.config.firstAdDelay - e) / 1e3).toFixed(1)),
          inlogicLog(`${a} seconds remaining to show first ad from start`),
          !1
        );
      if (
        a.adType == AD_TYPES.GAMEPLAY_INTERRUPTING &&
        e < this.config.gameplayAdTimer
      )
        return (
          (a = ((this.config.gameplayAdTimer - e) / 1e3).toFixed(1)),
          inlogicLog(
            `${a} seconds remaining to show first gameplay interrupting ad `,
          ),
          !1
        );
    }
    if (0 < this.config.cooldownTimer) {
      b -= this.lastAdTime;
      e = a.adType;
      const f = this.config.gameplayAdsLevel;
      if (e === AD_TYPES.GAMEPLAY || e === AD_TYPES.GAMEPLAY_INTERRUPTING) {
        let h = this.config.gameplayAdTimer;
        e === AD_TYPES.GAMEPLAY &&
          !0 === adsConfig.regularCooldownGameplayAds &&
          (h = this.config.cooldownTimer);
        if (f === GAMEPLAY_ADS_LEVELS.NONE)
          return (
            inlogicLog("All gameplay ads are disabled (Level: NONE)"),
            !1
          );
        if (
          f === GAMEPLAY_ADS_LEVELS.NON_INTERRUPTING &&
          e === AD_TYPES.GAMEPLAY_INTERRUPTING
        )
          return (
            inlogicLog(
              "Interrupting gameplay ads are disabled (Level: NON_INTERRUPTING)",
            ),
            !1
          );
        if (b < h)
          return (
            (a = ((h - b) / 1e3).toFixed(1)),
            inlogicLog(`${a} seconds remaining from AD Gameplay Cooldown`),
            !1
          );
      } else if (b < this.config.cooldownTimer)
        return (
          (a = ((this.config.cooldownTimer - b) / 1e3).toFixed(1)),
          inlogicLog(`${a} seconds remaining from AD Cooldown`),
          !1
        );
    }
    for (const f of this.interstitialAdConditions)
      if ((null == f.adTypes || f.adTypes.includes(a.adType)) && !f.fn())
        return (inlogicLog("Interstitial ad blocked by custom condition"), !1);
    return !0;
  }
  _retryAfkAd() {
    inlogicLog("Attempting AFK ad...");
    "visible" == document.visibilityState &&
      this.triggerAdPoint({ adType: AD_TYPES.AFK });
    this.afkTimer = setTimeout(() => this._retryAfkAd(), 5e3);
  }
  _resetAfkTimer() {
    clearTimeout(this.afkTimer);
    this.afkTimer = setTimeout(() => this._retryAfkAd(), this.config.afkTimer);
  }
  _initAfkAd() {
    this.afkTimer = Date.now();
    this.boundResetAfkTimer = this._resetAfkTimer.bind(this);
    document.addEventListener("keydown", this.boundResetAfkTimer);
    document.addEventListener("mousedown", this.boundResetAfkTimer);
    document.addEventListener("touchstart", this.boundResetAfkTimer);
    this._resetAfkTimer();
  }
}

src.register("inlogic.AdHelper", AdHelper);
src.expose({ AdHelper });

export { AdHelper };
