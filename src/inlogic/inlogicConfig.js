// Constants
const AD_TYPES = {
  PREROLL: "preroll",
  GAME_LOADED: "gameloaded",
  GAME_START: "gamestart",
  GAME_OVER: "gameover",
  GAMEPLAY: "gameplay",
  GAMEPLAY_INTERRUPTING: "gameplay_interrupting",
  AFK: "afk",
  REWARDED: "rewarded",
};

const GAMEPLAY_ADS_LEVELS = {
  NONE: "none",
  NON_INTERRUPTING: "non_interrupting",
  ALL: "all",
};

// Configuration objects
const adsConfig = {
  enabled: true,
  cooldownTimer: 90000, // 90s in ms
  firstAdDelay: 30000, // 30s
  gameplayAdTimer: 240000, // 4min
  afkTimer: 0,
  test: false,
  autoAdSuccessful: true,
  enableTriggerPoints: true,
  gameplayAdsLevel: GAMEPLAY_ADS_LEVELS.ALL,
  regularCooldownGameplayAds: true,
};

const gameConfig = {
  version: "X.X.X",
  title: "GAME_TITLE",
  saveKey: "inl_game",
  removeGameInit: false,
  fullscreenAllowed: true,
  inlLogoAllowed: true,
  cheatVersion: false,
  debugVersion: false,
};

const rewAdsConfig = {
  active: true,
  test: false,
  cooldown: 0,
};

const adsenseConfig = {
  channelId: null,
  placeholderAds: false,
  automaticListeners: true,
};

const eventsConfig = {
  customId: null,
  local: true,
};

// Utility: parse URL query parameters with type coercion
const getUrlParams = () => {
  const params = {};
  const pairs = window.location.search.substring(1).split("&");

  for (const pair of pairs) {
    if (!pair) continue;

    let [key, value] = pair.split("=").map(decodeURIComponent);

    if (value === "true") {
      value = true;
    } else if (value === "false") {
      value = false;
    } else if (!isNaN(value) && value.trim() !== "") {
      // Convert numeric strings (but not empty strings) to Number
      value = Number(value);
    }
    // If no '=' sign, value stays undefined

    params[key] = value;
  }
  return params;
};

// Grab URL parameters once
const urlParams = getUrlParams();

// Mapping of URL parameter → config override
const urlParamMappings = [
  { param: "cheats", target: gameConfig, key: "cheatVersion" },
  { param: "fullscreen_allowed", target: gameConfig, key: "fullscreenAllowed" },
  { param: "marketing_allowed", target: gameConfig, key: "inlLogoAllowed" },
  { param: "ads_enabled", target: adsConfig, key: "enabled" },
  { param: "rew_ads_enabled", target: rewAdsConfig, key: "active" },
  {
    param: "ads_cooldown",
    target: adsConfig,
    key: "cooldownTimer",
    transform: (v) => v * 1000,
  },
  {
    param: "gameplay_cooldown",
    target: adsConfig,
    key: "gameplayAdTimer",
    transform: (v) => v * 1000,
  },
  {
    param: "afk_cooldown",
    target: adsConfig,
    key: "afkTimer",
    transform: (v) => v * 1000,
  },
  {
    param: "start_cooldown",
    target: adsConfig,
    key: "firstAdDelay",
    transform: (v) => v * 1000,
  },
  { param: "test_ads", target: adsConfig, key: "test" },
  { param: "test_ads_rewarded", target: rewAdsConfig, key: "test" },
  { param: "debug_version", target: gameConfig, key: "debugVersion" },
];

// Apply overrides from URL parameters
urlParamMappings.forEach(({ param, target, key, transform }) => {
  const value = urlParams[param];
  if (value != null) {
    target[key] = transform ? transform(value) : value;
  }
});

// Register and expose with the framework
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
