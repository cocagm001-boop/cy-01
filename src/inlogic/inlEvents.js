const inlHelper = globalThis.inlHelper || (globalThis.inlHelper = {});
inlHelper.VERSION ??= "1.0.0";

// --- Initialization & Exports ---

inlHelper.utilities = new InlUtilities();
inlHelper.ads = new AdHelper(adsConfig);
inlHelper.rewardAds = new InlRewardAds(rewAdsConfig);
inlHelper.game = new InlogicHelper(gameConfig);
