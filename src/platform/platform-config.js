const gameConfig = {
  version: "X.X.X",
  title: "GAME_TITLE",
  saveKey: "inl_game",
  removeGameInit: false,
  inlLogoAllowed: true,
  cheatVersion: false,
  debugVersion: false,
};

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
    } else if (!Number.isNaN(Number(value)) && value.trim() !== "") {
      value = Number(value);
    }

    params[key] = value;
  }

  return params;
};

const urlParams = getUrlParams();

const urlParamMappings = [
  { param: "cheats", target: gameConfig, key: "cheatVersion" },
  { param: "marketing_allowed", target: gameConfig, key: "inlLogoAllowed" },
  { param: "debug_version", target: gameConfig, key: "debugVersion" },
];

urlParamMappings.forEach(({ param, target, key }) => {
  const value = urlParams[param];
  if (value != null) {
    target[key] = value;
  }
});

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
