const inlHelper = globalThis.inlHelper || (globalThis.inlHelper = {});
inlHelper.VERSION ??= "1.0.0";

export class InlEvents {
  // Static freeze prevents accidental modifications to event types
  static EVENTS = Object.freeze({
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
  });

  // Private fields protect internal counter state
  #interstitialCount = 0;
  #rewardedCount = 0;

  constructor({
    milestones = [3, 5, 10],
    gtmContainerId = "GTM-PNBGVGK",
  } = {}) {
    this.events = InlEvents.EVENTS;
    this.milestones = new Set(milestones); // O(1) lookup
    this.gtmContainerId = gtmContainerId;

    this.enabled = false;
    this.tagId = null;
    this.getEventHeader = null;
    this.processor = null;
    this.eventProcessors = null;
  }

  enable(tagId) {
    this.tagId = tagId ?? gameConfig?.title;

    if (gameConfig?.title === "GAME_TITLE" || gameConfig?.version === "X.X.X") {
      console.warn("Title or Version not set properly in gameConfig.");
    }

    this.enabled = true;
    this._initProcessors();

    const isLocal = Number(eventsConfig?.local) === 1;
    this.processor = isLocal
      ? this.eventProcessors.local
      : this.eventProcessors.remote;

    console.warn("EVENTS PROCESSOR:", this.processor.type);
    this.processor.init();
  }

  getEvent(eventName, payload = {}) {
    const extraHeader = this.getEventHeader?.(payload) ?? {};

    return {
      event: `inl_${eventName}`,
      category: "game_event",
      game_id: this.tagId,
      game_version: gameConfig?.version,
      ...payload,
      ...extraHeader, // Extra header overrides payload if keys collide
    };
  }

  trackEvent(eventName, payload = {}) {
    if (!this.enabled || !this.processor) return;

    // Check milestones for Interstitial Ads
    if (eventName === this.events.AD_IMPRESSION && payload.interstitial) {
      this.#interstitialCount++;
      this._checkAndTrackMilestone(
        this.#interstitialCount,
        this.events.AD_INTERSTITIAL_MILESTONE,
      );
    }
    // Check milestones for Rewarded Ads
    else if (eventName === this.events.AD_REWARDED_COMPLETED) {
      this.#rewardedCount++;
      this._checkAndTrackMilestone(
        this.#rewardedCount,
        this.events.AD_REWARDED_MILESTONE,
      );
    }

    this.processor.trackEvent(eventName, payload);
  }

  // --- Private / Internal Helpers ---

  _checkAndTrackMilestone(count, milestonePrefix) {
    if (this.milestones.has(count)) {
      this.processor.trackEvent(`${milestonePrefix}_${count}`);
    }
  }

  _initProcessors() {
    this.eventProcessors = {
      local: {
        type: "local",
        init: () => {
          console.warn("LOCAL EVENTS PROCESSOR INITIALIZED");
        },
        trackEvent: (eventName, payload) => {
          const eventData = {
            cmnd: "inl-api-game-event-v2",
            inlogicEvent: this.getEvent(eventName, payload),
          };
          window.parent.postMessage(eventData, "*");
          console.warn("Game Event Sent:", eventData);
        },
      },
      remote: {
        type: "remote",
        init: () => {
          if (!this.enabled || window.gtmLoaded) return;

          window.gtmLoaded = true;
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

          const script = document.createElement("script");
          script.async = true;
          script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(this.gtmContainerId)}`;

          script.onerror = () => {
            inlogicError?.(
              "Failed to load GTM for Container ID:",
              this.gtmContainerId,
            );
          };

          document.head.appendChild(script);
          inlogicLog?.("GTM initialized with ID:", this.gtmContainerId);
        },
        trackEvent: (eventName, payload) => {
          const formattedEvent = this.getEvent(eventName, payload);
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push(formattedEvent);
          inlogicLog?.(
            "Game Event Pushed to dataLayer:",
            `inl_${eventName}`,
            formattedEvent,
          );
        },
      },
    };
  }
}

// --- Initialization & Exports ---

inlHelper.utilities = new InlUtilities();
inlHelper.ads = new AdHelper(adsConfig);
inlHelper.rewardAds = new InlRewardAds(rewAdsConfig);
inlHelper.game = new InlogicHelper(gameConfig);
inlHelper.adsense = new InlAdsense();
inlHelper.eventsManager = new InlEvents();

src.register("inlogic.InlEvents", InlEvents);
src.expose({ InlEvents });
