/*!
 * screenfull
 * v5.2.0 - 2021-11-03
 * (c) Sindre Sorhus; MIT License
 */

const documentRef =
  typeof window !== "undefined" && window.document ? window.document : {};

const methodMap = [
  [
    "requestFullscreen",
    "exitFullscreen",
    "fullscreenElement",
    "fullscreenEnabled",
    "fullscreenchange",
    "fullscreenerror",
  ],
  [
    "webkitRequestFullscreen",
    "webkitExitFullscreen",
    "webkitFullscreenElement",
    "webkitFullscreenEnabled",
    "webkitfullscreenchange",
    "webkitfullscreenerror",
  ],
  [
    "webkitRequestFullScreen",
    "webkitCancelFullScreen",
    "webkitCurrentFullScreenElement",
    "webkitCancelFullScreen",
    "webkitfullscreenchange",
    "webkitfullscreenerror",
  ],
  [
    "mozRequestFullScreen",
    "mozCancelFullScreen",
    "mozFullScreenElement",
    "mozFullScreenEnabled",
    "mozfullscreenchange",
    "mozfullscreenerror",
  ],
  [
    "msRequestFullscreen",
    "msExitFullscreen",
    "msFullscreenElement",
    "msFullscreenEnabled",
    "MSFullscreenChange",
    "MSFullscreenError",
  ],
];

const nativeAPI = (() => {
  for (const methods of methodMap) {
    if (methods?.[1] in documentRef) {
      return methods.reduce((api, method, index) => {
        api[methodMap[0][index]] = method;
        return api;
      }, {});
    }
  }

  return false;
})();

const eventNameMap = nativeAPI
  ? {
      change: nativeAPI.fullscreenchange,
      error: nativeAPI.fullscreenerror,
    }
  : {};

const screenfull = nativeAPI
  ? {
      request(element = documentRef.documentElement, options) {
        return new Promise((resolve, reject) => {
          const onFullScreenEntered = () => {
            this.off("change", onFullScreenEntered);
            resolve();
          };

          this.on("change", onFullScreenEntered);

          const returnPromise = element[nativeAPI.requestFullscreen](options);
          returnPromise instanceof Promise &&
            returnPromise.then(onFullScreenEntered).catch(reject);
        });
      },

      exit() {
        return new Promise((resolve, reject) => {
          if (!this.isFullscreen) {
            resolve();
            return;
          }

          const onFullScreenExit = () => {
            this.off("change", onFullScreenExit);
            resolve();
          };

          this.on("change", onFullScreenExit);

          const returnPromise = documentRef[nativeAPI.exitFullscreen]();
          returnPromise instanceof Promise &&
            returnPromise.then(onFullScreenExit).catch(reject);
        });
      },

      toggle(element, options) {
        return this.isFullscreen
          ? this.exit()
          : this.request(element, options);
      },

      onchange(listener) {
        this.on("change", listener);
      },

      onerror(listener) {
        this.on("error", listener);
      },

      on(event, listener) {
        const eventName = eventNameMap[event];
        eventName && documentRef.addEventListener(eventName, listener, false);
      },

      off(event, listener) {
        const eventName = eventNameMap[event];
        eventName && documentRef.removeEventListener(eventName, listener, false);
      },

      raw: nativeAPI,
    }
  : { isEnabled: false };

if (nativeAPI) {
  Object.defineProperties(screenfull, {
    isFullscreen: {
      get: () => Boolean(documentRef[nativeAPI.fullscreenElement]),
    },
    element: {
      enumerable: true,
      get: () => documentRef[nativeAPI.fullscreenElement],
    },
    isEnabled: {
      enumerable: true,
      get: () => Boolean(documentRef[nativeAPI.fullscreenEnabled]),
    },
  });
}

const inlHelper =
  globalThis.inlHelper ||
  (globalThis.inlHelper = {
    VERSION: "2.0.8",
    ads: null,
    game: null,
    rewardAds: null,
    utilities: null,
    adsense: null,
    eventsManager: null,
  });

globalThis.screenfull = screenfull;

src.register("core.screenfull", screenfull);
src.expose({ screenfull, inlHelper });

export { screenfull, inlHelper };
export default screenfull;
