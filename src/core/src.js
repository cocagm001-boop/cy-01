const src =
  globalThis.src ||
  (globalThis.src = {
    registry: {},
    events: new EventTarget(),

    register(path, value) {
      this.registry[path] = value;

      const parts = path.split(".");
      let target = this;
      for (let i = 0; i < parts.length - 1; i++) {
        target = target[parts[i]] || (target[parts[i]] = {});
      }
      target[parts[parts.length - 1]] = value;

      return value;
    },

    get(path) {
      return this.registry[path];
    },

    set(path, value) {
      return this.register(path, value);
    },

    on(type, listener) {
      this.events.addEventListener(type, listener);
      return () => this.off(type, listener);
    },

    off(type, listener) {
      this.events.removeEventListener(type, listener);
    },

    emit(type, detail) {
      this.events.dispatchEvent(new CustomEvent(type, { detail }));
    },

    expose(values) {
      Object.assign(globalThis, values);
      return values;
    },

    exposeAccessors(accessors) {
      Object.defineProperties(globalThis, accessors);
      return accessors;
    },
  });

if (!src.expose) {
  src.expose = (values) => {
    Object.assign(globalThis, values);
    return values;
  };
}

if (!src.exposeAccessors) {
  src.exposeAccessors = (accessors) => {
    Object.defineProperties(globalThis, accessors);
    return accessors;
  };
}

export { src };
export default src;
