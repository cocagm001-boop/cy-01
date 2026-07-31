let RUNNING_ON_IOS = !1;
let game = null;
const config = {
  type: Phaser.WEBGL,
  parent: "game",
  width: DEFAULT_WIDTH,
  height: DEFAULT_HEIGHT,
  render: { antialias: !0, pixelArt: !1, roundPixels: !0 },
  scale: {
    mode: Phaser.Scale.NONE,
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
  },
  fps: { target: 60, forceSetTimeOut: !1, smoothStep: !1 },
  id: "gameCanvas",
  backgroundColor: "#515099",
  plugins: {
    global: [{ key: "rexsliderplugin", plugin: RexSliderPlugin, start: !0 }],
  },
  scene: [ScenePreload, SceneGame],
};
const phaserInit = () => {
  const a = () => {
    const e = window.innerWidth,
      f = window.innerHeight,
      h = DEFAULT_WIDTH,
      n = DEFAULT_HEIGHT,
      r = Math.min(e / h, f / n),
      t = Math.min(e / r, MAX_WIDTH),
      w = Math.min(f / r, MAX_HEIGHT),
      x = DEFAULT_WIDTH / DEFAULT_HEIGHT,
      aa = MAX_WIDTH / DEFAULT_HEIGHT,
      z = DEFAULT_WIDTH / MAX_HEIGHT;
    let y = 1;
    "SMOOTH" === SCALE_MODE &&
      (y =
        h / n < e / f
          ? -((t / w - x) / (aa - x)) / (1 / 0) + 1
          : -((t / w - x) / (z - x)) / (1 / 0) + 1);
    Number.isNaN(y) && (y = 1);
    if (window.innerHeight > window.innerWidth) {
      if (!game.device.os.desktop) {
        LOG("leaveIncorrectOrientation()");
        hideDiv("wrongRotation");
        showDiv("gameCanvas");
        if (SceneGame && SceneGame.instance) SceneGame.instance.onGameResume();
        resumeMusic();
      }
    } else if (!game.device.os.desktop) {
      LOG("enterIncorrectOrientation()");
      showDiv("wrongRotation");
      hideDiv("gameCanvas");
      if (SceneGame && SceneGame.instance) SceneGame.instance.onGamePause();
      pauseMusic();
    }
    game.scale.resize(t * y, w * y);
    game.canvas.style.width = t * r + "px";
    game.canvas.style.height = w * r + "px";
    game.canvas.style.marginTop = (f - w * r) / 2 + "px";
    game.canvas.style.marginLeft = (e - t * r) / 2 + "px";
  };
  game = new Phaser.Game(config);
  game.canvas.id = "gameCanvas";
  const b = navigator.userAgent || navigator.vendor || window.opera;
  if (b.match(/iPad/i) || b.match(/iPhone/i) || b.match(/iPod/i))
    RUNNING_ON_IOS = !0;
  window.addEventListener("resize", () => {
    a();
    setTimeout(() => {
      a();
    }, 250);
  });
  a();
  document.documentElement.style.overflow = "hidden";
  document.body.scroll = "no";
  inlHelper.game.onGameInitialized();
};
inlHelper.game.gameInit = phaserInit;
window.addEventListener("load", () => {
  !1 === gameConfig.removeGameInit && inlHelper.game.gameInit();
});
window.addEventListener("contextmenu", (a) => {
  a.preventDefault();
});
window.onscroll = () => {
  window.scrollTo(0, 0);
};
const getGameUrlParameterByName = (a, b = window.location.href) => {
  a = a.replace(/[\[\]]/g, "\\$&");
  return (a = new RegExp("[?&]" + a + "(=([^&#]*)|&|#|$)").exec(b))
    ? a[2]
      ? decodeURIComponent(a[2].replace(/\+/g, " "))
      : ""
    : null;
};
const gameDistributionID = "85f93a07837245258c0b08d0003e169e";
adsenseConfig.channelId = "9680668604";
adsConfig.firstAdDelay = 3e4;
adsConfig.cooldownTimer = 9e4;
adsConfig.test = !1;
adsenseConfig.placeholderAds = !1;
rewAdsConfig.test = inlHelper.rewardAds.test = !1;
inlHelper.ads.setTriggerPointsEnabled(!0);
inlHelper.ads.setEnabled(!0);
inlHelper.rewardAds.setActive(!1);
inlHelper.game.onSplashLoadedListeners.push(() =>
  inlHelper.ads.triggerAdPoint(AD_TYPES.PREROLL),
);
inlHelper.game.onGameLoadedListeners.push(() =>
  inlHelper.ads.triggerAdPoint(AD_TYPES.GAME_LOADED),
);
inlHelper.game.onEnteredGameListeners.push(() => {});
inlHelper.rewardAds.setActive(!0);
eventsConfig.local = document.referrer.includes("www.game-club24.com");
inlHelper.adsense.enable();
inlHelper.eventsManager.enable();

src.register("game.bootstrap", { config, phaserInit });
src.expose({
  config,
  phaserInit,
  getGameUrlParameterByName,
  gameDistributionID,
});
src.exposeAccessors({
  RUNNING_ON_IOS: {
    configurable: true,
    get: () => RUNNING_ON_IOS,
    set: (value) => {
      RUNNING_ON_IOS = value;
    },
  },
  game: {
    configurable: true,
    get: () => game,
    set: (value) => {
      game = value;
    },
  },
});

export {
  RUNNING_ON_IOS,
  game,
  config,
  phaserInit,
  getGameUrlParameterByName,
  gameDistributionID,
};
