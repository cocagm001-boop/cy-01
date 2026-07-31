let playingTweens = [];
const StopAllTweens = () => {
  for (let a = 0; a < playingTweens.length; a++)
    1 > playingTweens[a].progress && playingTweens[a].stop();
  playingTweens = [];
};
const FloatingTextTween = (a, b, e, f, h, n, r, t = !0) => {
  let w;
  w = t
    ? new GameText(a, b, e + (30 + 20 * Math.random()), f, h, n, r, !1)
    : new GameText(a, b, e - (30 + 20 * Math.random()), f, h, n, r, !1);
  playingTweens.push(
    a.add.tween({
      onComplete: () => {
        w.destroy();
      },
      targets: w,
      alpha: 0.25,
      scale: 0.6,
      x: b + 10 * Math.random() - 5,
      y: e,
      duration: 750,
    }),
  );
};
const HighlightTween = (
  a,
  b,
  e = 1e3,
  f = 2,
  h = 0,
  n = null,
  r = null,
  t = "Linear",
) => {
  let w = 1;
  w = Array.isArray(b) ? b[0].scaleX : b.scaleX;
  a = a.tweens
    .createTimeline({
      onComplete: () => {
        n && n.call(r);
      },
    })
    .add({ delay: h, targets: b, scale: w * f, duration: e / 2, ease: t })
    .add({ targets: b, scale: w, duration: e / 2, ease: t });
  a.play();
  playingTweens.push(a);
  return a;
};
const MoveToTween = (
  a,
  b,
  e,
  f = 1e3,
  h = 0,
  n = 1,
  r = 1,
  t = null,
  w = null,
  x = 0,
  aa = "Linear",
) => {
  a = (Array.isArray(a) ? a[0].scene : a.scene).tweens
    .createTimeline({
      onComplete: () => {
        t && t.call(w);
      },
    })
    .add({
      targets: a,
      x: b,
      y: e,
      alpha: n,
      angle: h,
      duration: f,
      scale: r,
      delay: x,
      ease: aa,
    });
  a.play();
  playingTweens.push(a);
  return a;
};
const AlphaTween = (a, b, e, f = 1e3, h = null, n = null, r = !0, t = !1) => {
  a = a.tweens
    .createTimeline({
      onComplete: () => {
        t && (Array.isArray(b) ? b.forEach((w) => w.destroy()) : b.destroy());
        h && h.call(n);
      },
    })
    .add({ targets: b, alpha: e, duration: f });
  r && a.play();
  playingTweens.push(a);
  return a;
};
const BlinkRedTween = (a, b, e = 200) => {
  a.tweens.addCounter({
    from: 0,
    to: 1,
    duration: e,
    onUpdate: (f) => {
      f = f.getValue();
      b.setTint(0.5 > f ? 16711680 : 16777215);
    },
    onComplete: () => b.clearTint(),
  });
};
const ButtonShakeTween = (a, b, e, f, h, n) => {
  a = a.tweens
    .createTimeline({
      onComplete: () => {
        b.angle = 0;
      },
      loop: n,
    })
    .add({ delay: h, targets: b, angle: -e, duration: (f / 5) * 2 })
    .add({ targets: b, angle: e, duration: (f / 5) * 2 })
    .add({ targets: b, angle: 0, duration: f / 5 });
  a.play();
  playingTweens.push(a);
  return a;
};
const AnimateColor = (a, b, e = 100) => {
  let f;
  if (a instanceof Phaser.GameObjects.Text) f = a.style.color;
  else if (a instanceof Phaser.GameObjects.Rectangle)
    ((f = Phaser.Display.Color.IntegerToColor(a.fillColor).rgba),
      (f = Phaser.Display.Color.ComponentToHex(a.fillColor).padStart(6, "0")),
      (f = `#${f}`));
  else if (a === a.scene.cameras.main) {
    const r = a.backgroundColor;
    f = Phaser.Display.Color.IntegerToColor(r).rgba;
    f = Phaser.Display.Color.ComponentToHex(r).padStart(6, "0");
    f = `#${f}`;
  } else {
    console.warn("Unsupported target for animateColor");
    return;
  }
  const h = Phaser.Display.Color.HexStringToColor(f),
    n = Phaser.Display.Color.HexStringToColor(b);
  return a.scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: e,
    onUpdate: (r) => {
      let t = r.getValue();
      r = Phaser.Math.Linear(h.red, n.red, t);
      const w = Phaser.Math.Linear(h.green, n.green, t);
      t = Phaser.Math.Linear(h.blue, n.blue, t);
      const x = Phaser.Display.Color.GetColor(r, w, t);
      a instanceof Phaser.GameObjects.Text
        ? a.setColor(Phaser.Display.Color.RGBToString(r, w, t, 0, "#"))
        : a instanceof Phaser.GameObjects.Rectangle
          ? (a.fillColor = x)
      : a === a.scene.cameras.main && a.setBackgroundColor(x);
    },
  });
};
Object.defineProperty(BigInt.prototype, "toJSON", {
  configurable: true,
  value() {
    return this.toString();
  },
});

src.register("shared.tweenHelpers", {
  StopAllTweens,
  FloatingTextTween,
  HighlightTween,
  MoveToTween,
  AlphaTween,
  BlinkRedTween,
  ButtonShakeTween,
  AnimateColor,
});
src.expose({
  StopAllTweens,
  FloatingTextTween,
  HighlightTween,
  MoveToTween,
  AlphaTween,
  BlinkRedTween,
  ButtonShakeTween,
  AnimateColor,
});

export {
  StopAllTweens,
  FloatingTextTween,
  HighlightTween,
  MoveToTween,
  AlphaTween,
  BlinkRedTween,
  ButtonShakeTween,
  AnimateColor,
};
