const { inlHelper } = globalThis;

const inlogicLog = (...a) => {};
const inlogicError = (...a) => {
  console.error(">INL ERROR<", ...a);
};
inlogicLog(`Module initialized! v${inlHelper.VERSION}`);
const showToast = (a, b = 3e3) => {
  if (null != document.body) {
    const e = document.createElement("div");
    e.textContent = a;
    e.style.position = "fixed";
    e.style.left = "50%";
    e.style.transform = "translateX(-50%)";
    e.style.backgroundColor = "rgba(0, 0, 0, 0.8)";
    e.style.color = "white";
    e.style.padding = "10px 20px";
    e.style.borderRadius = "5px";
    e.style.fontSize = "20px";
    e.style.boxShadow = "0px 4px 6px rgba(0, 0, 0, 0.3)";
    e.style.zIndex = "1000";
    e.style.opacity = "0";
    e.style.transition = "opacity 0.5s ease-in-out, bottom 0.5s ease-in-out";
    a = 20 + 50 * document.querySelectorAll(".toast-message").length;
    e.style.bottom = `${a}px`;
    e.classList.add("toast-message");
    document.body.appendChild(e);
    setTimeout(() => {
      e.style.opacity = "1";
    }, 10);
    setTimeout(() => {
      e.style.opacity = "0";
      setTimeout(() => {
        document.body.removeChild(e);
      }, 500);
    }, b);
  }
};
inlHelper.ads.showFakeAd = (
  a = '"This is a test inlogic ad. Closing in 5 seconds..."',
) => {
  const b = (aa) => {
    aa.preventDefault();
    aa.stopPropagation();
  };
  const e = () => {
    h ||
      ((h = !0),
      inlHelper.game.resumeGame && inlHelper.game.resumeGame(),
      inlHelper.game.setMute && inlHelper.game.setMute(!1),
      document.body.contains(r) && document.body.removeChild(r));
  };
  let f = document.getElementById("adOverlay");
  f && f.parentNode && f.parentNode.removeChild(f);
  let h = !1,
    n = !1;
  const r = document.createElement("div");
  r.id = "adOverlay";
  r.style.position = "fixed";
  r.style.top = "0";
  r.style.left = "0";
  r.style.width = "100vw";
  r.style.height = "100vh";
  r.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
  r.style.display = "flex";
  r.style.justifyContent = "center";
  r.style.alignItems = "center";
  r.style.zIndex = "1000";
  r.style.pointerEvents = "none";
  r.addEventListener("click", b, !0);
  r.addEventListener("mouseup", b, !0);
  r.addEventListener("touchend", b, !0);
  r.addEventListener("pointerup", b, !0);
  f = document.createElement("div");
  f.id = "fakeAd";
  f.style.width = "50vw";
  f.style.height = "50vh";
  f.style.backgroundColor = "#fff";
  f.style.borderRadius = "10px";
  f.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.3)";
  f.style.display = "flex";
  f.style.flexDirection = "column";
  f.style.justifyContent = "center";
  f.style.alignItems = "center";
  f.style.padding = "20px";
  f.style.position = "relative";
  const t = document.createElement("div");
  t.textContent = "INLOGIC FAKE AD";
  t.style.fontSize = "28px";
  t.style.fontWeight = "600";
  t.style.color = "#333";
  t.style.marginBottom = "10px";
  const w = document.createElement("p");
  w.textContent = a;
  w.style.fontSize = "20px";
  w.style.color = "#555";
  w.style.textAlign = "center";
  w.style.marginBottom = "20px";
  const x = document.createElement("button");
  x.textContent = "Dismiss";
  x.style.backgroundColor = "#e74c3c";
  x.style.color = "#fff";
  x.style.border = "none";
  x.style.borderRadius = "5px";
  x.style.padding = "10px 20px";
  x.style.fontSize = "16px";
  x.style.cursor = "pointer";
  x.disabled = !0;
  null == inlHelper.game.pauseGame
    ? showToast("PAUSE GAME UNDEFINED !!!")
    : inlHelper.game.pauseGame();
  null == inlHelper.game.setMute
    ? showToast("SET MUTE UNDEFINED !!!")
    : inlHelper.game.setMute(!0);
  x.addEventListener("click", () => {
    n && !h && e();
  });
  f.appendChild(t);
  f.appendChild(w);
  f.appendChild(x);
  r.appendChild(f);
  document.body.appendChild(r);
  setTimeout(() => {
    e();
  }, 5e3);
  setTimeout(() => {
    r.removeEventListener("click", b, !0);
    r.removeEventListener("mouseup", b, !0);
    r.removeEventListener("touchend", b, !0);
    r.removeEventListener("pointerup", b, !0);
    r.style.pointerEvents = "auto";
    x.disabled = !1;
    n = !0;
  }, 350);
};
inlHelper.rewardAds.showFakeRewAd = (a, b, e) => {
  const f = (ba) => {
    ba.preventDefault();
    ba.stopPropagation();
  };
  let h = document.getElementById("rewardAdOverlay");
  h && h.parentNode && h.parentNode.removeChild(h);
  const n = document.createElement("div");
  n.id = "rewardAdOverlay";
  n.style.position = "fixed";
  n.style.top = "0";
  n.style.left = "0";
  n.style.width = "100vw";
  n.style.height = "100vh";
  n.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
  n.style.display = "flex";
  n.style.justifyContent = "center";
  n.style.alignItems = "center";
  n.style.zIndex = "1000";
  n.style.pointerEvents = "none";
  let r = !1,
    t = !1;
  n.addEventListener("click", f, !0);
  n.addEventListener("mouseup", f, !0);
  n.addEventListener("touchend", f, !0);
  n.addEventListener("pointerup", f, !0);
  h = document.createElement("div");
  h.id = "fakeRewardedAd";
  h.style.width = "50vw";
  h.style.height = "50vh";
  h.style.backgroundColor = "#fff";
  h.style.borderRadius = "10px";
  h.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.3)";
  h.style.display = "flex";
  h.style.flexDirection = "column";
  h.style.justifyContent = "center";
  h.style.alignItems = "center";
  h.style.padding = "20px";
  h.style.position = "relative";
  const w = document.createElement("div");
  w.textContent = "INLOGIC REWARDED AD";
  w.style.fontSize = "28px";
  w.style.fontWeight = "600";
  w.style.color = "#333";
  w.style.marginBottom = "10px";
  const x = document.createElement("p");
  x.textContent = "Watch this ad to earn a reward!";
  x.style.fontSize = "20px";
  x.style.color = "#555";
  x.style.textAlign = "center";
  x.style.marginBottom = "20px";
  const aa = document.createElement("div");
  aa.style.display = "flex";
  aa.style.gap = "20px";
  const z = document.createElement("button");
  z.textContent = "SUCCESSFUL";
  z.style.backgroundColor = "#4CAF50";
  z.style.color = "#fff";
  z.style.border = "none";
  z.style.padding = "10px 20px";
  z.style.fontSize = "18px";
  z.style.cursor = "pointer";
  z.style.borderRadius = "5px";
  z.disabled = !0;
  const y = document.createElement("button");
  y.textContent = "FAILED";
  y.style.backgroundColor = "#f44336";
  y.style.color = "#fff";
  y.style.border = "none";
  y.style.padding = "10px 20px";
  y.style.fontSize = "18px";
  y.style.cursor = "pointer";
  y.style.borderRadius = "5px";
  y.disabled = !0;
  aa.appendChild(z);
  aa.appendChild(y);
  h.appendChild(w);
  h.appendChild(x);
  h.appendChild(aa);
  n.appendChild(h);
  document.body.appendChild(n);
  null == inlHelper.game.pauseGame
    ? showToast("PAUSE GAME UNDEFINED !!!")
    : inlHelper.game.pauseGame();
  null == inlHelper.game.setMute
    ? showToast("SET MUTE UNDEFINED !!!")
    : inlHelper.game.setMute(!0);
  z.addEventListener("click", () => {
    t &&
      !r &&
      ((r = !0),
      "function" === typeof a &&
        (a.call(e),
        inlHelper.game.resumeGame && inlHelper.game.resumeGame(),
        inlHelper.game.setMute && inlHelper.game.setMute(!1)),
      document.body.contains(n) && document.body.removeChild(n));
  });
  y.addEventListener("click", () => {
    t &&
      !r &&
      ((r = !0),
      "function" === typeof b &&
        (b.call(e),
        inlHelper.game.resumeGame && inlHelper.game.resumeGame(),
        inlHelper.game.setMute && inlHelper.game.setMute(!1)),
      document.body.contains(n) && document.body.removeChild(n));
  });
  setTimeout(() => {
    n.removeEventListener("click", f, !0);
    n.removeEventListener("mouseup", f, !0);
    n.removeEventListener("touchend", f, !0);
    n.removeEventListener("pointerup", f, !0);
    n.style.pointerEvents = "auto";
    z.disabled = !1;
    y.disabled = !1;
    t = !0;
  }, 350);
};

src.register("inlogic.inlHelper", inlHelper);
src.register("inlogic.helpers", { inlogicLog, inlogicError, showToast });
src.expose({ inlogicLog, inlogicError, showToast });

export { inlHelper, inlogicLog, inlogicError, showToast };
