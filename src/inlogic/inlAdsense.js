class InlAdsense {
  constructor() {
    this.enabled = !1;
  }
  enable() {
    this.enabled = !0;
    this.initAdsense();
    this.fullscreenAdVisible = this.loaded = adsConfig.autoAdSuccessful = !1;
  }
  initAdsense() {
    this.enabled &&
      (function () {
        if (!window.adsbygoogleLoaded) {
          this.loaded = window.adsbygoogleLoaded = !0;
          window.adsbygoogle = window.adsbygoogle || [];
          var a = document.createElement("script");
          a.async = !0;
          a.src =
            "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4405033009763302";
          a.crossOrigin = "anonymous";
          a.setAttribute("data-ad-frequency-hint", "1s");
          adsenseConfig.placeholderAds &&
            a.setAttribute("data-adbreak-test", "on");
          adsenseConfig.channelId &&
            a.setAttribute("data-ad-channel", adsenseConfig.channelId);
          var b = this;
          a.onload = function () {
            window.adBreak = window.adConfig = function (e) {
              window.adsbygoogle.push(e);
            };
            b._configureAdsense();
          };
          document.head.appendChild(a);
        }
      }.call(this),
      adsenseConfig.automaticListeners && this._setupAdListeners());
  }
  _configureAdsense() {
    "function" !== typeof window.adConfig
      ? (clearTimeout(this._adConfigRetryTimer),
        (this._adConfigRetryTimer = setTimeout(
          () => this._configureAdsense(),
          50,
        )))
      : (window.adConfig({ preloadAdBreaks: "on", sound: "on" }),
        inlogicLog("Adsense configured"));
  }
  _setupAdListeners() {
    inlHelper.ads.onShowAdListeners.push((a) => {
      this.showAdBreak(a);
    });
    inlHelper.rewardAds.onShowRewardAdListeners.push((a, b, e) => {
      this.showAdBreakRewarded(a, b, e);
    });
  }
  showAdBreak(a, b, e, f) {
    if (!this.fullscreenAdVisible && this.enabled) {
      var h = a.adType;
      switch (h) {
        case AD_TYPES.PREROLL:
          h = "preroll";
          break;
        case AD_TYPES.GAME_LOADED:
          h = "start";
          break;
        case AD_TYPES.GAME_OVER:
          h = "next";
          break;
        default:
          h = "browse";
      }
      this.fullscreenAdVisible = !0;
      "function" === typeof adBreak &&
        adBreak({
          type: h,
          adBreakDone: (n) => {
            this._onAdFinished(h, n.breakStatus);
            "viewed" === n.breakStatus && inlHelper.ads.adSuccessful(a);
            this.fullscreenAdVisible = !1;
            inlHelper.game.setPaused(!1);
            inlHelper.game.setMute(!1);
          },
          beforeAd: () => {
            inlHelper.game.setMute(!0);
            inlHelper.game.setPaused(!0);
          },
        });
    }
  }
  showAdBreakRewarded(a, b, e) {
    !this.fullscreenAdVisible &&
      this.enabled &&
      ((this.fullscreenAdVisible = !0),
      "function" === typeof adBreak &&
        adBreak({
          type: "reward",
          beforeReward: (f) => {
            "function" === typeof f && f();
          },
          beforeAd: () => {
            inlHelper.game.setPaused(!0);
            inlHelper.game.setMute(!0);
          },
          adDismissed: () => {
            "function" === typeof b && b.call(e);
          },
          adViewed: () => {
            "function" === typeof a && a.call(e);
          },
          afterAd: () => {
            inlHelper.game.setPaused(!1);
            inlHelper.game.setMute(!1);
          },
          adBreakDone: (f) => {
            this._onAdFinished("reward", f.breakStatus);
            "viewed" !== f.breakStatus &&
              "dismissed" !== f.breakStatus &&
              "function" === typeof b &&
              b.call(e);
            this.fullscreenAdVisible = !1;
          },
        }));
  }
  _onAdFinished(a, b) {
    console.warn(a, b);
    if ("reward" == a) {
      let e = "dismissed" == b;
      "viewed" == b &&
        "dismissed" !== b &&
        (inlHelper.eventsManager.trackEvent(
          inlHelper.eventsManager.events.AD_REWARDED_COMPLETED,
        ),
        inlHelper.eventsManager.trackEvent(
          inlHelper.eventsManager.events.AD_IMPRESSION,
        ));
      e &&
        (inlHelper.eventsManager.trackEvent(
          inlHelper.eventsManager.events.AD_REWARDED_DISMISSED,
          { reason: "dismissed" },
        ),
        inlHelper.eventsManager.trackEvent(
          inlHelper.eventsManager.events.AD_IMPRESSION,
        ));
    } else
      "viewed" == b &&
        inlHelper.eventsManager.trackEvent(
          inlHelper.eventsManager.events.AD_IMPRESSION,
          { interstitial: !0 },
        );
    inlogicLog("Ad finished", a, b);
  }
}

src.register("inlogic.InlAdsense", InlAdsense);
