// Refactored InlRewardAds class with clearer variable names and cleaner logic.

class InlRewardAds {
  constructor({ active, test }) {
    this.active = active;
    this.test = test;
    this.lastRewAdTime = null;
    this.onShowRewardAdListeners = [];

    if (this.test && this.active) {
      showToast("TEST REW ADS ALLOWED");
    }
  }

  setActive(active) {
    this.active = active;
    // Preserve the original external config update
    rewAdsConfig.active = active;
  }

  markRewardAdTriggered() {
    this.lastRewAdTime = Date.now();
  }

  showRewardedAd(onSuccess, onFail, context) {
    const cooldownPassed = inlHelper.utilities.hasCooldownPassed(
      AD_TYPES.REWARDED,
    );
    if (!cooldownPassed) {
      console.warn("Cooldown for REW ADS has not yet passed !!!");
    }

    this.markRewardAdTriggered();

    if (this.test) {
      // Use the test fake ad provided by the module (defined on inlHelper.rewardAds)
      inlHelper.rewardAds.showFakeRewAd(
        () => {
          this._applyRewardedAdCooldownSmart();
          onSuccess?.call(context);
        },
        () => {
          onFail?.call(context);
        },
        context,
      );
    } else {
      const onRealSuccess = () => {
        this._applyRewardedAdCooldownSmart();
        onSuccess?.call(context);
        if (inlHelper.utilities.isPhaser3()) {
          inlHelper.utilities.resetPhaserInput();
        }
      };
      const onRealFail = () => {
        onFail?.call(context);
        if (inlHelper.utilities.isPhaser3()) {
          inlHelper.utilities.resetPhaserInput();
        }
      };

      // Notify all registered listeners (e.g., third‑party ad SDKs)
      this.onShowRewardAdListeners.forEach((listener) => {
        listener.call(window, onRealSuccess, onRealFail, context);
      });
    }
  }

  _applyRewardedAdCooldownSmart(minDesiredCooldown = 60000) {
    const cooldownTimer = adsConfig.cooldownTimer;

    // Ensure we do not request more cooldown than the configured timer
    if (minDesiredCooldown > cooldownTimer) {
      minDesiredCooldown = cooldownTimer;
    }

    if (!cooldownTimer || cooldownTimer <= 0) {
      inlogicLog(
        "Rewarded ad success – cooldownTimer is 0, skipping cooldown logic.",
      );
      return;
    }

    const now = Date.now();
    const lastAdTime = inlHelper.ads.lastAdTime || 0;
    const remainingCooldown = cooldownTimer - (now - lastAdTime);

    if (remainingCooldown < minDesiredCooldown) {
      // Adjust the last ad time to make the remaining cooldown exactly minDesiredCooldown
      const customLastAdTime = now - (cooldownTimer - minDesiredCooldown);
      inlHelper.ads.adSuccessful({
        adType: AD_TYPES.REWARDED,
        customLastAdTime,
      });
      inlogicLog(
        `Rewarded ad success – cooldown adjusted. New cooldown remaining: ${minDesiredCooldown}ms`,
      );
    } else {
      inlogicLog(
        `Rewarded ad success – no adjustment needed. Remaining cooldown: ${remainingCooldown}ms, which is >= ${minDesiredCooldown}ms`,
      );
    }
  }
}

src.register("inlogic.InlRewardAds", InlRewardAds);
src.expose({ InlRewardAds });

export { InlRewardAds };
