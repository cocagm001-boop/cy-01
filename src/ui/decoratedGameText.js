class DecoratedGameText extends Phaser.GameObjects.Container {
  constructor(a, b, e, f, h, n = !0) {
    super(a, b, e);
    this.scene = a;
    a.add.existing(this);
    n && ((this.translatableText = !0), a.ACTIVE_GAME_TEXTS.push(this));
    this.textStrokeUp = new GameText(
      this.scene,
      0,
      -2,
      f,
      440,
      54,
      h.strokeUp,
      n,
    ).setStroke(h.strokeUp, 15);
    this.textStrokeDown = new GameText(
      this.scene,
      0,
      3,
      f,
      440,
      54,
      h.strokeDown,
      n,
    ).setStroke(h.strokeDown, 15);
    this.textStrokeBg = new GameText(
      this.scene,
      0,
      0,
      f,
      440,
      54,
      h.strokeBg,
      n,
    ).setStroke(h.strokeBg, 15);
    this.text = new GameText(this.scene, 0, 0, f, 440, 54, h.text, n).setStroke(
      h.strokeText,
      5,
    );
    this.add([
      this.textStrokeUp,
      this.textStrokeDown,
      this.textStrokeBg,
      this.text,
    ]);
  }
  setText(a) {
    this.textStrokeUp.setNewText(a);
    this.textStrokeDown.setNewText(a);
    this.textStrokeBg.setNewText(a);
    this.text.setNewText(a);
    this.updateLanguage();
  }
  updateLanguage() {
    setTimeout(() => {
      this.textStrokeUp.setFontSize(this.textStrokeBg.style.fontSize);
      this.textStrokeDown.setFontSize(this.textStrokeBg.style.fontSize);
      this.text.setFontSize(this.textStrokeBg.style.fontSize);
    }, 250);
  }
}

src.register("ui.DecoratedGameText", DecoratedGameText);
src.expose({ DecoratedGameText });

export { DecoratedGameText };
