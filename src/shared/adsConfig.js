const ADS_CONFIG = {
  default: {
    interstitialIntervalMs: 60 * 1000,
  },
  yandex: {
    interstitialIntervalMs: 60 * 1000,
  },
  gamepix: {
    interstitialIntervalMs: 3 * 60 * 1000,
    interstitialPlacements: ["game_over_close"],
  },
};

function getAdsConfig(platformName) {
  return Object.hasOwn(ADS_CONFIG, platformName)
    ? ADS_CONFIG[platformName]
    : ADS_CONFIG.default;
}

export { ADS_CONFIG, getAdsConfig };
