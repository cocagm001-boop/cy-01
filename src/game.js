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
  const resizeGame = () => {
    const parent = game.canvas.parentElement || document.getElementById("game");
    const parentBounds = parent?.getBoundingClientRect();
    const viewportWidth = Math.max(
      1,
      parentBounds?.width || window.visualViewport?.width || window.innerWidth,
    );
    const viewportHeight = Math.max(
      1,
      parentBounds?.height ||
        window.visualViewport?.height ||
        window.innerHeight,
    );
    const baseScale = Math.min(
      viewportWidth / DEFAULT_WIDTH,
      viewportHeight / DEFAULT_HEIGHT,
    );
    const maxHeight = game.device.os.desktop
      ? MAX_HEIGHT
      : Math.max(MAX_HEIGHT, viewportHeight / baseScale);
    const gameWidth = Math.min(viewportWidth / baseScale, MAX_WIDTH);
    const gameHeight = Math.min(viewportHeight / baseScale, maxHeight);
    const canvasWidth = gameWidth * baseScale;
    const canvasHeight = gameHeight * baseScale;

    game.scale.resize(gameWidth, gameHeight);
    game.canvas.style.width = `${canvasWidth}px`;
    game.canvas.style.height = `${canvasHeight}px`;
    game.canvas.style.marginTop = `${(viewportHeight - canvasHeight) / 2}px`;
    game.canvas.style.marginLeft = `${(viewportWidth - canvasWidth) / 2}px`;
  };
  game = new Phaser.Game(config);
  game.canvas.id = "gameCanvas";
  const b = navigator.userAgent || navigator.vendor || window.opera;
  if (b.match(/iPad/i) || b.match(/iPhone/i) || b.match(/iPod/i))
    RUNNING_ON_IOS = !0;
  const handleResize = () => {
    resizeGame();
    setTimeout(() => {
      resizeGame();
    }, 250);
  };
  window.addEventListener("resize", handleResize);
  window.addEventListener("orientationchange", handleResize);
  window.visualViewport?.addEventListener("resize", handleResize);
  window.visualViewport?.addEventListener("scroll", handleResize);
  resizeGame();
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
