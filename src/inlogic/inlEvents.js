class InlEvents {
  constructor() {
    this.events = {
      AD_IMPRESSION: "ad_impression",
      AD_REWARDED_STARTED: "ad_reward_started",
      AD_REWARDED_COMPLETED: "ad_reward_completed",
      AD_REWARDED_DISMISSED: "ad_reward_dismissed",
      TUTORIAL_STARTED: "tutorial_started",
      TUTORIAL_COMPLETED: "tutorial_completed",
      LEVEL_COMPLETED: "level_completed",
      FIRST_LOADING_STARTED: "load_start1",
      FIRST_LOADING_COMPLETED: "load_completed1",
      AD_INTERSTITIAL_MILESTONE: "ad_int_watch",
      AD_REWARDED_MILESTONE: "ad_rew_watch",
    };
    this.mileStones = [3, 5, 10];
    this.enabled = !1;
    this.getEventHeader = null;
    this._rewardedCount = this._interstitialCount = 0;
  }
  enable(a) {
    this.tagId = null == a ? gameConfig.title : a;
    ("GAME_TITLE" != gameConfig.title && "X.X.X" != gameConfig.version) ||
      console.alert("Title or Version not set");
    this.enabled = !0;
    this.initProcessors();
    this.processor =
      1 == eventsConfig.local
        ? this.eventProcessors.local
        : this.eventProcessors.remote;
    console.warn("EVENTS PROCESSOR: ", this.processor);
    this.processor.init();
  }
  getEvent(a, b) {
    let e = this.getEventHeader ? this.getEventHeader(b) : {};
    e && 0 < Object.keys(e).length && (b = { ...b, ...e });
    return {
      event: "inl_" + a,
      category: "game_event",
      game_id: this.tagId,
      game_version: gameConfig.version,
      ...b,
    };
  }
  initProcessors() {
    this.eventProcessors = {
      local: {
        type: "local",
        init: () => {
          console.warn("LOCAL EVENTS PROCESSOR INITIALIZED");
        },
        trackEvent(a, b) {
          a = {
            cmnd: "inl-api-game-event-v2",
            inlogicEvent: inlHelper.eventsManager.getEvent(a, b),
          };
          window.parent.postMessage(a, "*");
          console.warn("Game Event Sent: ", a);
        },
      },
      remote: {
        type: "remote",
        init: () => {
          if (!1 !== inlHelper.eventsManager.enabled && !window.gtmLoaded) {
            window.gtmLoaded = !0;
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
            const a = document.createElement("script");
            a.async = !0;
            a.src =
              "https://www.googletagmanager.com/gtm.js?id=" +
              encodeURIComponent("GTM-PNBGVGK");
            a.onerror = () => {
              inlogicError(
                "Failed to load GTM for Container ID:",
                "GTM-PNBGVGK",
              );
            };
            document.head.appendChild(a);
            inlogicLog("GTM initialized with ID:", "GTM-PNBGVGK");
          }
        },
        trackEvent(a, b) {
          b = inlHelper.eventsManager.getEvent(a, b);
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ ...b });
          inlogicLog("Game Event Pushed to dataLayer:", "inl_" + a, b);
        },
      },
    };
  }
  trackEvent(a, b) {
    0 != inlHelper.eventsManager.enabled &&
      (a === this.events.AD_IMPRESSION && b?.interstitial
        ? (this._interstitialCount++,
          this.mileStones.includes(this._interstitialCount) &&
            this.processor.trackEvent(
              this.events.AD_INTERSTITIAL_MILESTONE +
                "_" +
                this._interstitialCount,
            ))
        : a === this.events.AD_REWARDED_COMPLETED &&
          (this._rewardedCount++,
          this.mileStones.includes(this._rewardedCount) &&
            this.processor.trackEvent(
              this.events.AD_REWARDED_MILESTONE + "_" + this._rewardedCount,
            )),
      this.processor.trackEvent(a, b));
  }
}
inlHelper.utilities = new InlUtilities();
inlHelper.ads = new AdHelper(adsConfig);
inlHelper.rewardAds = new InlRewardAds(rewAdsConfig);
inlHelper.game = new InlogicHelper(gameConfig);
inlHelper.adsense = new InlAdsense();
inlHelper.eventsManager = new InlEvents();

src.register("inlogic.InlEvents", InlEvents);
src.expose({ InlEvents });

export { InlEvents };
