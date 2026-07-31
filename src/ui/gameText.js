class GameText extends Phaser.GameObjects.Text {
  constructor(
    a,
    b = 0,
    e = 0,
    f = "HELLO",
    h = 50,
    n = 24,
    r = "#ffffff",
    t = !0,
  ) {
    t
      ? super(a, b, e, STR(f), {
          fontFamily: "GameFont",
          fontSize: n,
          align: "center",
          color: r,
        })
      : super(a, b, e, f, {
          fontFamily: "GameFont",
          fontSize: n,
          align: "center",
          color: r,
        });
    a.add.existing(this);
    this.scene = a;
    this.defaultX = b;
    this.defaultY = e;
    this.textWidth = h;
    this.textMaxFontSize = n;
    this.originalText = f;
    (this.translatableText = t) && a.ACTIVE_GAME_TEXTS.push(this);
    this.setOrigin(0.5, 0.5);
    updateTextToWidth(this, this.textWidth, this.textMaxFontSize);
  }
  setNewText(a) {
    this.setText(a);
    updateTextToWidth(this, this.textWidth, this.textMaxFontSize);
  }
  updateLanguage() {
    this.setNewText(STR(this.originalText));
  }
}

src.register("ui.GameText", GameText);
src.expose({ GameText });

export { GameText };
