const { inlHelper } = globalThis;

const inlogicLog = (...args) => {};
const inlogicError = (...args) => {
  console.error(">INL ERROR<", ...args);
};
inlogicLog(`Module initialized! v${inlHelper.VERSION}`);

// Utility to apply multiple inline styles
const setStyles = (element, styles) => Object.assign(element.style, styles);

// Block all events (used during the initial overlay protection period)
const blockAllEvents = (event) => {
  event.preventDefault();
  event.stopPropagation();
};

// Pause the game and mute audio, with fallback warnings
const pauseAndMute = () => {
  if (inlHelper.game.pauseGame == null) {
    showToast("PAUSE GAME UNDEFINED !!!");
  } else {
    inlHelper.game.pauseGame();
  }
  if (inlHelper.game.setMute == null) {
    showToast("SET MUTE UNDEFINED !!!");
  } else {
    inlHelper.game.setMute(true);
  }
};

// Resume the game and unmute audio
const resumeAndUnmute = () => {
  if (inlHelper.game.resumeGame) inlHelper.game.resumeGame();
  if (inlHelper.game.setMute) inlHelper.game.setMute(false);
};

// Remove an element safely if it is still in the DOM
const removeIfPresent = (element) => {
  if (element && element.parentNode) {
    element.parentNode.removeChild(element);
  }
};

// Create a full‑screen overlay that blocks clicks for the first 350ms
const createBaseOverlay = (id) => {
  const overlay = document.createElement("div");
  overlay.id = id;
  setStyles(overlay, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "100vw",
    height: "100vh",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: "1000",
    pointerEvents: "none",
  });
  // Prevent any interaction during the protection time
  overlay.addEventListener("click", blockAllEvents, true);
  overlay.addEventListener("mouseup", blockAllEvents, true);
  overlay.addEventListener("touchend", blockAllEvents, true);
  overlay.addEventListener("pointerup", blockAllEvents, true);
  return overlay;
};

// Create the white inner box common to all ads
const createAdInnerContainer = () => {
  const container = document.createElement("div");
  setStyles(container, {
    width: "50vw",
    height: "50vh",
    backgroundColor: "#fff",
    borderRadius: "10px",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    position: "relative",
  });
  return container;
};

// After a delay, remove event blockers and allow pointer events
const enableOverlayInteractions = (overlay, delay = 350) => {
  setTimeout(() => {
    overlay.removeEventListener("click", blockAllEvents, true);
    overlay.removeEventListener("mouseup", blockAllEvents, true);
    overlay.removeEventListener("touchend", blockAllEvents, true);
    overlay.removeEventListener("pointerup", blockAllEvents, true);
    overlay.style.pointerEvents = "auto";
  }, delay);
};

// Toast notification
const showToast = (message, duration = 3000) => {
  if (document.body) {
    const toast = document.createElement("div");
    toast.textContent = message;
    setStyles(toast, {
      position: "fixed",
      left: "50%",
      transform: "translateX(-50%)",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      color: "white",
      padding: "10px 20px",
      borderRadius: "5px",
      fontSize: "20px",
      boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.3)",
      zIndex: "1000",
      opacity: "0",
      transition: "opacity 0.5s ease-in-out, bottom 0.5s ease-in-out",
    });
    const existingToasts = document.querySelectorAll(".toast-message");
    toast.style.bottom = `${20 + 50 * existingToasts.length}px`;
    toast.classList.add("toast-message");
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.opacity = "1";
    });

    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => {
        removeIfPresent(toast);
      }, 500);
    }, duration);
  }
};

// ---- FAKE AD (interstitial) ----
inlHelper.ads.showFakeAd = (
  message = '"This is a test inlogic ad. Closing in 5 seconds..."',
) => {
  const existingOverlay = document.getElementById("adOverlay");
  if (existingOverlay) removeIfPresent(existingOverlay);

  let dismissed = false;
  let canDismiss = false;

  const overlay = createBaseOverlay("adOverlay");
  const adContainer = createAdInnerContainer();

  const titleEl = document.createElement("div");
  titleEl.textContent = "INLOGIC FAKE AD";
  setStyles(titleEl, {
    fontSize: "28px",
    fontWeight: "600",
    color: "#333",
    marginBottom: "10px",
  });

  const descEl = document.createElement("p");
  descEl.textContent = message;
  setStyles(descEl, {
    fontSize: "20px",
    color: "#555",
    textAlign: "center",
    marginBottom: "20px",
  });

  const dismissBtn = document.createElement("button");
  dismissBtn.textContent = "Dismiss";
  setStyles(dismissBtn, {
    backgroundColor: "#e74c3c",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    padding: "10px 20px",
    fontSize: "16px",
    cursor: "pointer",
  });
  dismissBtn.disabled = true;

  const dismissAd = () => {
    if (dismissed) return;
    dismissed = true;
    resumeAndUnmute();
    removeIfPresent(overlay);
  };

  dismissBtn.addEventListener("click", () => {
    if (canDismiss && !dismissed) dismissAd();
  });

  adContainer.appendChild(titleEl);
  adContainer.appendChild(descEl);
  adContainer.appendChild(dismissBtn);
  overlay.appendChild(adContainer);
  document.body.appendChild(overlay);

  pauseAndMute();

  // Auto-dismiss after 5 seconds
  setTimeout(() => {
    dismissAd();
  }, 5000);

  enableOverlayInteractions(overlay, 350);
  setTimeout(() => {
    dismissBtn.disabled = false;
    canDismiss = true;
  }, 350);
};

// ---- REWARDED AD ----
inlHelper.rewardAds.showFakeRewAd = (onSuccess, onFail, context) => {
  const existingOverlay = document.getElementById("rewardAdOverlay");
  if (existingOverlay) removeIfPresent(existingOverlay);

  let dismissed = false;
  let canDismiss = false;

  const overlay = createBaseOverlay("rewardAdOverlay");
  const adContainer = createAdInnerContainer();

  const titleEl = document.createElement("div");
  titleEl.textContent = "INLOGIC REWARDED AD";
  setStyles(titleEl, {
    fontSize: "28px",
    fontWeight: "600",
    color: "#333",
    marginBottom: "10px",
  });

  const descEl = document.createElement("p");
  descEl.textContent = "Watch this ad to earn a reward!";
  setStyles(descEl, {
    fontSize: "20px",
    color: "#555",
    textAlign: "center",
    marginBottom: "20px",
  });

  const buttonContainer = document.createElement("div");
  setStyles(buttonContainer, {
    display: "flex",
    gap: "20px",
  });

  const successBtn = document.createElement("button");
  successBtn.textContent = "SUCCESSFUL";
  setStyles(successBtn, {
    backgroundColor: "#4CAF50",
    color: "#fff",
    border: "none",
    padding: "10px 20px",
    fontSize: "18px",
    cursor: "pointer",
    borderRadius: "5px",
  });
  successBtn.disabled = true;

  const failBtn = document.createElement("button");
  failBtn.textContent = "FAILED";
  setStyles(failBtn, {
    backgroundColor: "#f44336",
    color: "#fff",
    border: "none",
    padding: "10px 20px",
    fontSize: "18px",
    cursor: "pointer",
    borderRadius: "5px",
  });
  failBtn.disabled = true;

  const handleAdResult = (callback) => {
    if (dismissed) return;
    dismissed = true;
    if (typeof callback === "function") {
      callback.call(context);
    }
    resumeAndUnmute();
    removeIfPresent(overlay);
  };

  successBtn.addEventListener("click", () => {
    if (canDismiss && !dismissed) handleAdResult(onSuccess);
  });
  failBtn.addEventListener("click", () => {
    if (canDismiss && !dismissed) handleAdResult(onFail);
  });

  buttonContainer.appendChild(successBtn);
  buttonContainer.appendChild(failBtn);
  adContainer.appendChild(titleEl);
  adContainer.appendChild(descEl);
  adContainer.appendChild(buttonContainer);
  overlay.appendChild(adContainer);
  document.body.appendChild(overlay);

  pauseAndMute();

  enableOverlayInteractions(overlay, 350);
  setTimeout(() => {
    successBtn.disabled = false;
    failBtn.disabled = false;
    canDismiss = true;
  }, 350);
};

src.register("inlogic.inlHelper", inlHelper);
src.register("inlogic.helpers", { inlogicLog, inlogicError, showToast });
src.expose({ inlogicLog, inlogicError, showToast });

export { inlHelper, inlogicLog, inlogicError, showToast };
