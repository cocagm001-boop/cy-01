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
  backgroundColor: "#4563c3",
  scene: [ScenePreload, SceneMenu, SceneGame],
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
        showDiv("gameCanvas");
        if (SceneGame && SceneGame.instance) SceneGame.instance.onGameResume();
        resumeMusic();
      }
    } else if (!game.device.os.desktop) {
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
  helper.game.onGameInitialized();
};
helper.game.gameInit = phaserInit;

let gameInitRequested = false;
const requestGameInit = () => {
  if (gameInitRequested || gameConfig.removeGameInit !== false) return;

  gameInitRequested = true;
  helper.game.gameInit();
};

if (document.readyState === "complete") {
  requestGameInit();
} else {
  window.addEventListener("load", requestGameInit, { once: true });
}
window.addEventListener("contextmenu", (a) => {
  a.preventDefault();
});
window.onscroll = () => {
  window.scrollTo(0, 0);
};

helper.game.onEnteredGameListeners.push(() => {});

src.register("game.bootstrap", { config, phaserInit });
src.expose({
  config,
  phaserInit,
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

export { RUNNING_ON_IOS, game, config, phaserInit };
