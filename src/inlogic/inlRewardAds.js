class InlRewardAds {
  constructor(a) {
    this.active = a.active;
    this.test = a.test;
    this.lastRewAdTime = null;
    this.onShowRewardAdListeners = [];
    this.test && this.active && showToast("TEST REW ADS ALLOWED");
  }
  setActive(a) {
    this.active = a;
    rewAdsConfig.active = a;
  }
  rewAdTriggered() {
    this.lastRewAdTime = Date.now();
  }
  showRewardedAd(a, b, e) {
    0 == inlHelper.utilities.hasCooldownPassed(AD_TYPES.REWARDED) &&
      console.warn("Cooldown for REW ADS has not yet passed !!!");
    this.rewAdTriggered();
    if (this.test)
      this.showFakeRewAd(
        () => {
          this._applyRewardedAdCooldownSmart();
          "function" === typeof a && a.call(e);
        },
        () => {
          "function" === typeof b && b.call(e);
        },
        e,
      );
    else {
      const f = () => {
          this._applyRewardedAdCooldownSmart();
          "function" === typeof a && a.call(e);
          inlHelper.utilities.isPhaser3() &&
            inlHelper.utilities.resetPhaserInput();
        },
        h = () => {
          "function" === typeof b && b.call(e);
          inlHelper.utilities.isPhaser3() &&
            inlHelper.utilities.resetPhaserInput();
        };
      this.onShowRewardAdListeners.forEach((n) => {
        n.call(window, f, h, e);
      });
    }
  }
  _applyRewardedAdCooldownSmart(a = 6e4) {
    const b = adsConfig.cooldownTimer;
    a > b && (a = b);
    if (!b || 0 >= b)
      inlogicLog(
        "Rewarded ad success \u2013 cooldownTimer is 0, skipping cooldown logic.",
      );
    else {
      const e = Date.now(),
        f = b - (e - (inlHelper.ads.lastAdTime || 0));
      f < a
        ? (inlHelper.ads.adSuccessful({
            adType: AD_TYPES.REWARDED,
            customLastAdTime: e - (b - a),
          }),
          inlogicLog(
            `Rewarded ad success \u2013 cooldown adjusted. New cooldown remaining: ${a}ms`,
          ))
        : inlogicLog(
            `Rewarded ad success \u2013 no adjustment needed. Remaining cooldown: ${f}ms, which is >= ${a}ms`,
          );
    }
  }
}

src.register("inlogic.InlRewardAds", InlRewardAds);
src.expose({ InlRewardAds });

export { InlRewardAds };
