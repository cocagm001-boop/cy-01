class PlatformError extends Error {
  constructor(code, message, response) {
    super(message);
    Object.setPrototypeOf(this, PlatformError.prototype);
    this.name = "PlatformError";
    this.code = code;
    this.response = response;
  }
}

export { PlatformError };
