class InlUtilities {
  constructor() {}

  /**
   * Check whether the cooldown for a specific ad type has passed.
   * @param {string} adType - One of AD_TYPES.*
   * @returns {boolean} true if allowed to show an ad
   */
  hasCooldownPassed(adType) {
    if (adType == null) {
      throw new Error("Choose AD_TYPE when checking cooldown!");
    }

    // ---- Rewarded ad – uses its own separate config ----
    if (adType === AD_TYPES.REWARDED) {
      const msSinceLastRewAd = Date.now() - inlHelper.rewardAds.lastRewAdTime;
      if (msSinceLastRewAd <= rewAdsConfig.cooldown) {
        const secondsLeft = (
          (rewAdsConfig.cooldown - msSinceLastRewAd) /
          1000
        ).toFixed(1);
        inlogicLog(`${secondsLeft} s do ďalšej rew ad`);
        return false;
      }
      return true;
    }

    // ---- Other ad types – use the main ads config ----
    const now = Date.now();
    const { startTime, lastAdTime = 0, config } = inlHelper.ads;
    const {
      firstAdDelay = 0,
      gameplayAdTimer = 0,
      cooldownTimer = 0,
      regularCooldownGameplayAds,
    } = config;

    const timeSinceStart = now - startTime;
    const timeSinceLastAd = now - lastAdTime;

    // First ad delay – applies to all ad types except rewarded
    if (firstAdDelay > 0) {
      if (timeSinceStart < firstAdDelay) {
        const secondsLeft = ((firstAdDelay - timeSinceStart) / 1000).toFixed(1);
        inlogicLog(`${secondsLeft} s do prvej reklamy od štartu`);
        return false;
      }

      // Extra initial protection for gameplay interrupting ads
      if (adType === AD_TYPES.GAMEPLAY_INTERRUPTING && gameplayAdTimer > 0) {
        if (timeSinceStart < gameplayAdTimer) {
          const secondsLeft = (
            (gameplayAdTimer - timeSinceStart) /
            1000
          ).toFixed(1);
          inlogicLog(`${secondsLeft} s do prvej prerušujúcej gameplay reklamy`);
          return false;
        }
      }
    }

    // Determine the effective cooldown duration
    let effectiveCooldown = cooldownTimer;
    if (adType === AD_TYPES.GAMEPLAY_INTERRUPTING) {
      effectiveCooldown = gameplayAdTimer;
    } else if (adType === AD_TYPES.GAMEPLAY) {
      if (!regularCooldownGameplayAds) {
        effectiveCooldown = gameplayAdTimer;
      }
    }

    // No cooldown – allow immediately
    if (!effectiveCooldown || effectiveCooldown <= 0) {
      inlogicLog(`Žiadny cooldown pre "${adType}", môžeš to hodiť hneď`);
      return true;
    }

    // Check remaining cooldown
    if (timeSinceLastAd < effectiveCooldown) {
      const secondsLeft = (
        (effectiveCooldown - timeSinceLastAd) /
        1000
      ).toFixed(1);
      const cooldownLabel =
        adType === AD_TYPES.GAMEPLAY ||
        adType === AD_TYPES.GAMEPLAY_INTERRUPTING
          ? "Gameplay CD"
          : "Ad CD";
      inlogicLog(`${secondsLeft} s zostáva z ${cooldownLabel}`);
      return false;
    }

    inlogicLog(`Cooldown pre "${adType}" vypršal, môžeš ukázať reklamu`);
    return true;
  }

  /**
   * Detect if the runtime is Phaser 3 with a global `game` object.
   */
  isPhaser3() {
    if (typeof Phaser === "undefined" || !Phaser.VERSION.startsWith("3")) {
      return false;
    }
    if (typeof game === "undefined") {
      for (let i = 0; i < 5; i++) {
        console.error("no 'GAME' object found");
      }
      return false;
    }
    return true;
  }

  /**
   * Reset all active input pointers across every Phaser scene.
   */
  resetPhaserInput() {
    game.scene.scenes.forEach((scene) => {
      const inputManager = scene.input && scene.input.manager;
      if (!inputManager || !Array.isArray(inputManager.pointers)) return;

      inputManager.pointers.forEach((pointer) => {
        if (typeof pointer.reset === "function") {
          pointer.reset();
        } else {
          pointer.active = false;
          pointer.isDown = false;
          pointer.justDown = false;
          pointer.justUp = false;
        }
      });
    });
  }
}

src.register("inlogic.InlUtilities", InlUtilities);
src.expose({ InlUtilities });

export { InlUtilities };
