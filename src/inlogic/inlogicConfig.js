const AD_TYPES = {
    PREROLL: "preroll",
    GAME_LOADED: "gameloaded",
    GAME_START: "gamestart",
    GAME_OVER: "gameover",
    GAMEPLAY: "gameplay",
    GAMEPLAY_INTERRUPTING: "gameplay_interrupting",
    AFK: "afk",
    REWARDED: "rewarded",
  },
  GAMEPLAY_ADS_LEVELS = {
    NONE: "none",
    NON_INTERRUPTING: "non_interrupting",
    ALL: "all",
  },
  adsConfig = {
    enabled: !0,
    cooldownTimer: 9e4,
    firstAdDelay: 3e4,
    gameplayAdTimer: 24e4,
    afkTimer: 0,
    test: !1,
    autoAdSuccessful: !0,
    enableTriggerPoints: !0,
    gameplayAdsLevel: GAMEPLAY_ADS_LEVELS.ALL,
    regularCooldownGameplayAds: !0,
  },
  gameConfig = {
    version: "X.X.X",
    title: "GAME_TITLE",
    saveKey: "inl_game",
    removeGameInit: !1,
    fullscreenAllowed: !0,
    inlLogoAllowed: !0,
    cheatVersion: !1,
    debugVersion: !1,
  },
  rewAdsConfig = { active: !0, test: !1, cooldown: 0 },
  adsenseConfig = {
    channelId: null,
    placeholderAds: !1,
    automaticListeners: !0,
  },
  eventsConfig = { customId: null, local: !0 };
const getUrlParams = () => {
  const a = {},
    b = window.location.search.substring(1).split("&");
  for (const e of b)
    if (e) {
      let [f, h] = e.split("=").map(decodeURIComponent);
      "true" === h
        ? (h = !0)
        : "false" === h
          ? (h = !1)
          : isNaN(h) || "" === h.trim() || (h = Number(h));
      a[f] = h;
  }
  return a;
};
let urlParams = getUrlParams();
null != urlParams.cheats && (gameConfig.cheatVersion = urlParams.cheats);
null != urlParams.fullscreen_allowed &&
  (gameConfig.fullscreenAllowed = urlParams.fullscreen_allowed);
null != urlParams.marketing_allowed &&
  (gameConfig.inlLogoAllowed = urlParams.marketing_allowed);
null != urlParams.ads_enabled && (adsConfig.enabled = urlParams.ads_enabled);
null != urlParams.rew_ads_enabled &&
  (rewAdsConfig.active = urlParams.rew_ads_enabled);
null != urlParams.ads_cooldown &&
  (adsConfig.cooldownTimer = 1e3 * urlParams.ads_cooldown);
null != urlParams.gameplay_cooldown &&
  (adsConfig.gameplayAdTimer = 1e3 * urlParams.gameplay_cooldown);
null != urlParams.afk_cooldown &&
  (adsConfig.afkTimer = 1e3 * urlParams.afk_cooldown);
null != urlParams.start_cooldown &&
  (adsConfig.firstAdDelay = 1e3 * urlParams.start_cooldown);
null != urlParams.test_ads && (adsConfig.test = urlParams.test_ads);
null != urlParams.test_ads_rewarded &&
  (rewAdsConfig.test = urlParams.test_ads_rewarded);
null != urlParams.debug_version &&
  (gameConfig.debugVersion = urlParams.debug_version);

src.register("inlogic.config", {
  AD_TYPES,
  GAMEPLAY_ADS_LEVELS,
  adsConfig,
  gameConfig,
  rewAdsConfig,
  adsenseConfig,
  eventsConfig,
  getUrlParams,
  urlParams,
});
src.expose({
  AD_TYPES,
  GAMEPLAY_ADS_LEVELS,
  adsConfig,
  gameConfig,
  rewAdsConfig,
  adsenseConfig,
  eventsConfig,
  getUrlParams,
  urlParams,
});

export {
  AD_TYPES,
  GAMEPLAY_ADS_LEVELS,
  adsConfig,
  gameConfig,
  rewAdsConfig,
  adsenseConfig,
  eventsConfig,
  getUrlParams,
  urlParams,
};
