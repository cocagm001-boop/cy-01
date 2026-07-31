class GameButton extends Phaser.GameObjects.Container {
  constructor(a, b = 0, e = 0, f, h, n, r = "navigation_up", t = 1.05) {
    super(a, b, e);
    a.add.existing(this);
    this.scene = a;
    this.hoverMultiplier = t;
    this.playSound = r;
    this.locked = !1;
    this.texts = [];
    this.icons = [];
    this.drawButton(b, e, f);
    this.setInteractivity(h, n);
  }
  drawButton(a, b, e) {
    this.x = a;
    this.y = b;
    this.background = new GameImage(this.scene, 0, 0, e);
    this.add(this.background);
  }
  setInteractivity(a, b) {
    this.baseScale = this.scale;
    this.pointerDown = !1;
    const e = (f, h = "Quad.easeOut", n = 100) => {
      this.scaleTween && this.scaleTween.stop();
      this.scaleTween = this.scene.tweens.add({
        targets: this,
        scale: f,
        duration: n,
        ease: h,
      });
    };
    this.background.on("pointerdown", () => {
      this.pointerDown = !0;
      this.locked
        ? playSound(this.scene, "incorrect_button")
        : (this.playSound && playSound(this.scene, this.playSound),
          e(0.9 * this.baseScale, "Quad.easeOut", 80));
    });
    this.background.on("pointerup", () => {
      !this.locked &&
        this.pointerDown &&
        (e(this.baseScale, "Back.easeOut", 150), a.call(b));
      this.pointerDown = !1;
    });
    this.background.on("pointerover", () => {
      this.locked || e(this.baseScale * this.hoverMultiplier);
    });
    this.background.on("pointerout", () => {
      this.pointerDown = !1;
      this.locked || e(this.baseScale);
    });
    this.background.setInteractive();
  }
  addText(a, b, e, f = 0, h = 0, n = !0, r = 0.65) {
    /\d/.test(a) && (n = !1);
    a = new GameText(
      this.scene,
      f,
      h - 2,
      a,
      this.background.width * r,
      b,
      e,
      n,
    );
    this.add(a);
    this.texts.push(a);
    return a;
  }
  addIcon(a, b = 1, e = 0, f = 0) {
    a = new GameImage(this.scene, e, f, a, b);
    this.add(a);
    this.icons.push(a);
    return a;
  }
  lock(a = !1) {
    this.locked = !0;
    if (a) {
      this.background.setTint("0x888888");
      for (a = 0; a < this.texts.length; a++) this.texts[a].setTint("0x888888");
      for (a = 0; a < this.icons.length; a++) this.icons[a].setTint("0x888888");
    }
  }
  unlock(a = !1) {
    this.locked = !1;
    if (a) {
      this.background.clearTint();
      for (a = 0; a < this.texts.length; a++) this.texts[a].clearTint();
      for (a = 0; a < this.icons.length; a++) this.icons[a].clearTint();
    }
  }
  setBaseScale(a) {
    this.baseScale = a;
    this.setScale(a);
    return this;
  }
  setHitArea(a, b = 0, e = 0) {
    this.background.input || this.background.setInteractive();
    this.background.input.hitArea = new Phaser.Geom.Circle(
      this.background.displayWidth / 2 + b,
      this.background.displayHeight / 2 + e,
      a,
    );
    this.background.input.hitAreaCallback = Phaser.Geom.Circle.Contains;
  }
}

src.register("ui.GameButton", GameButton);
src.expose({ GameButton });

export { GameButton };
