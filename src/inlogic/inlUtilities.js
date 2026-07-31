class InlUtilities {
  constructor() {}
  hasCooldownPassed(a) {
    if (null == a) throw Error("Choose AD_TYPE when checking cooldown!");
    let b = Date.now(),
      e = inlHelper.ads.config,
      f = b - inlHelper.ads.startTime,
      h = b - (inlHelper.ads.lastAdTime || 0);
    if (a === AD_TYPES.REWARDED)
      return (
        (a = b - inlHelper.rewardAds.lastRewAdTime),
        a <= rewAdsConfig.cooldown
          ? ((a = ((rewAdsConfig.cooldown - a) / 1e3).toFixed(1)),
            inlogicLog(`${a} s do dal\u0161ej rew ad`),
            !1)
          : !0
      );
    b = e.firstAdDelay;
    if (0 < b) {
      if (f < b)
        return (
          (a = ((b - f) / 1e3).toFixed(1)),
          inlogicLog(`${a} s do prvej reklamy od \u0161tartu`),
          !1
        );
      b = e.gameplayAdTimer;
      if (a === AD_TYPES.GAMEPLAY_INTERRUPTING && f < b)
        return (
          (a = ((b - f) / 1e3).toFixed(1)),
          inlogicLog(`${a} s do prvej preru\u0161uj\u00facej gameplay reklamy`),
          !1
        );
    }
    f = e.cooldownTimer;
    b = e.gameplayAdTimer;
    e = e.regularCooldownGameplayAds;
    a === AD_TYPES.GAMEPLAY_INTERRUPTING
      ? (f = b)
      : a !== AD_TYPES.GAMEPLAY || e || (f = b);
    if (!f || 0 >= f)
      return (
        inlogicLog(
          `\u017diadny cooldown pre "${a}", m\u00f4\u017ee\u0161 to hodi\u0165 hne\u010f`,
        ),
        !0
      );
    if (h < f)
      return (
        (h = ((f - h) / 1e3).toFixed(1)),
        inlogicLog(
          `${h} s zost\u00e1va z ${
            a === AD_TYPES.GAMEPLAY || a === AD_TYPES.GAMEPLAY_INTERRUPTING
              ? "Gameplay CD"
              : "Ad CD"
          }`,
        ),
        !1
      );
    inlogicLog(
      `Cooldown pre "${a}" vypr\u0161al, m\u00f4\u017ee\u0161 uk\u00e1za\u0165 reklamu`,
    );
    return !0;
  }
  isPhaser3() {
    if ("undefined" != typeof Phaser && Phaser.VERSION.startsWith("3")) {
      if ("undefined" == typeof game) {
        for (let a = 0; 5 > a; a++) console.error("no 'GAME' object found");
        return !1;
      }
      return !0;
    }
    return !1;
  }
  resetPhaserInput() {
    game.scene.scenes.forEach((a) => {
      (a = a.input && a.input.manager) &&
        Array.isArray(a.pointers) &&
        a.pointers.forEach((b) => {
          "function" === typeof b.reset
            ? b.reset()
            : ((b.active = !1),
              (b.isDown = !1),
              (b.justDown = !1),
              (b.justUp = !1));
        });
    });
  }
}

src.register("inlogic.InlUtilities", InlUtilities);
src.expose({ InlUtilities });

export { InlUtilities };
