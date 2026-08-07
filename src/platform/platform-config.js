const gameConfig = {
  version: "X.X.X",
  title: "GAME_TITLE",
  saveKey: "crazy_yarn",
  removeGameInit: false,
  cheatVersion: false,
  debugVersion: false,
};

const getUrlParams = () => {
  const params = {};
  return params;
};

const urlParams = getUrlParams();

src.register("platform.config", {
  gameConfig,
  getUrlParams,
  urlParams,
});

src.expose({
  gameConfig,
  getUrlParams,
  urlParams,
});

export { gameConfig, getUrlParams, urlParams };
