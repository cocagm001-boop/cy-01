const helper = globalThis.helper || (globalThis.helper = {});
helper.VERSION ??= "1.0.0";

const log = (...args) => {};
const error = (...args) => {
  console.error(">PLATFORM ERROR<", ...args);
};

helper.game = new Helper(gameConfig);

src.register("platform.services", {
  helper,
});
src.register("platform.helpers", { log, error });
src.register("helper", helper);
src.expose({ helper, log, error });

export { helper, log, error };
