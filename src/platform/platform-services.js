const inlHelper = globalThis.inlHelper || (globalThis.inlHelper = {});
inlHelper.VERSION ??= "1.0.0";

const inlogicLog = (...args) => {};
const inlogicError = (...args) => {
  console.error(">PLATFORM ERROR<", ...args);
};

inlHelper.game = new InlogicHelper(gameConfig);

src.register("platform.services", {
  inlHelper,
});
src.register("platform.helpers", { inlogicLog, inlogicError });
src.register("inlogic.inlHelper", inlHelper);
src.expose({ inlHelper, inlogicLog, inlogicError });

export { inlHelper, inlogicLog, inlogicError };
