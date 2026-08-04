import { PlatformError } from "./IPlatformSdk.js";

const NATIVE_PROTOCOL_VERSION = 1;
const ACK_TIMEOUT_MS = 3000;
const VALID_CAPABILITIES = [
  "analytics",
  "banner",
  "interstitial",
  "leaderboard",
  "payments",
  "rewarded",
  "storage",
];
const VALID_MESSAGE_TYPES = [
  "command",
  "event",
  "ack",
  "ad.event",
  "error",
  "bridge.ready",
];

class NativeBridge {
  constructor(targetPlatform) {
    this.targetPlatform = targetPlatform;
    this.pending = new Map();
    this.listeners = new Set();
    this.sequence = 0;
    this.readyReceived = false;
    this.advertisedCapabilities = new Set();
    this.receiveBound = (event) => {
      this.receive(event.detail);
    };
    window.addEventListener("nativebridge", this.receiveBound);
  }

  static isAvailable(platform) {
    if (platform === "android") return NativeBridge.getAndroidTransport() !== null;
    if (platform === "ios") return NativeBridge.getIOSTransport() !== null;
    return (
      NativeBridge.getAndroidTransport() !== null ||
      NativeBridge.getIOSTransport() !== null
    );
  }

  static get platform() {
    if (NativeBridge.getAndroidTransport()) return "android";
    if (NativeBridge.getIOSTransport()) return "ios";
    return null;
  }

  get capabilities() {
    return this.advertisedCapabilities;
  }

  supports(capability) {
    return !this.readyReceived || this.advertisedCapabilities.has(capability);
  }

  request(type, action, data = {}, timeoutMs = ACK_TIMEOUT_MS) {
    const id = this.nextId();
    const message = {
      version: NATIVE_PROTOCOL_VERSION,
      id,
      type,
      action,
      data,
      timestamp: Date.now(),
    };

    const response = new Promise((resolve, reject) => {
      if (!NativeBridge.isAvailable(this.targetPlatform)) {
        reject(new PlatformError("unsupported", "Native bridge is unavailable"));
        return;
      }

      const timer = window.setTimeout(() => {
        this.pending.delete(id);
        reject(new PlatformError("timeout", `Native timeout: ${action}`));
      }, timeoutMs);

      this.pending.set(id, { action, resolve, reject, timer });

      window.setTimeout(() => {
        if (!this.pending.has(id)) return;
        try {
          this.post(JSON.stringify(message));
        } catch (error) {
          window.clearTimeout(timer);
          this.pending.delete(id);
          reject(
            error instanceof PlatformError
              ? error
              : new PlatformError("internal_error", String(error)),
          );
        }
      }, 0);
    });

    return { id, response };
  }

  onMessage(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  dispose() {
    window.removeEventListener("nativebridge", this.receiveBound);
    this.pending.forEach((request) => {
      window.clearTimeout(request.timer);
      request.reject(new PlatformError("disposed", "Native bridge was disposed"));
    });
    this.pending.clear();
    this.listeners.clear();
  }

  receive(rawMessage) {
    const message = this.parseMessage(rawMessage);
    if (!message) return;

    if (message.type === "bridge.ready") {
      this.readyReceived = true;
      const capabilities = message.data?.capabilities;
      this.advertisedCapabilities = new Set(
        Array.isArray(capabilities)
          ? capabilities.filter((value) => VALID_CAPABILITIES.includes(value))
          : [],
      );
    }

    if ((message.type === "ack" || message.type === "error") && message.id) {
      const request = this.pending.get(message.id);
      if (request && request.action === message.action) {
        window.clearTimeout(request.timer);
        this.pending.delete(message.id);
        if (message.type === "ack") {
          request.resolve(message);
        } else {
          request.reject(
            new PlatformError(
              message.data?.code || "internal_error",
              message.data?.message || "Native request failed",
              message,
            ),
          );
        }
      }
    }

    this.listeners.forEach((listener) => {
      try {
        listener(message);
      } catch (error) {
        console.warn("Native bridge listener failed", error);
      }
    });
  }

  parseMessage(rawMessage) {
    let value = rawMessage;
    if (typeof value === "string") {
      try {
        value = JSON.parse(value);
      } catch {
        return null;
      }
    }

    if (!value || typeof value !== "object") return null;
    const message = value;
    if (
      message.version !== NATIVE_PROTOCOL_VERSION ||
      typeof message.type !== "string" ||
      typeof message.action !== "string" ||
      (message.id !== undefined &&
        (typeof message.id !== "string" ||
          message.id.length < 1 ||
          message.id.length > 128)) ||
      (message.data !== undefined &&
        (!message.data || typeof message.data !== "object" || Array.isArray(message.data)))
    ) {
      return null;
    }

    return VALID_MESSAGE_TYPES.includes(message.type) ? message : null;
  }

  post(json) {
    const android =
      this.targetPlatform !== "ios" ? NativeBridge.getAndroidTransport() : null;
    if (android) {
      android.postMessage(json);
      return;
    }

    const ios =
      this.targetPlatform !== "android" ? NativeBridge.getIOSTransport() : null;
    if (ios) {
      ios.postMessage(json);
      return;
    }

    throw new PlatformError("unsupported", "Native bridge is unavailable");
  }

  nextId() {
    this.sequence += 1;
    return `game-${Date.now()}-${this.sequence}`;
  }

  static getAndroidTransport() {
    const bridge = window.AndroidBridge;
    return bridge && typeof bridge.postMessage === "function" ? bridge : null;
  }

  static getIOSTransport() {
    const handler = window.webkit?.messageHandlers?.NativeBridge;
    return handler && typeof handler.postMessage === "function" ? handler : null;
  }
}

export { NATIVE_PROTOCOL_VERSION, NativeBridge };
