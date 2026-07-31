class GameContainer extends Phaser.GameObjects.Container {
  constructor(a, b = 0, e = 0) {
    super(a, b, e);
    this.defaultX = b;
    this.defaultY = e;
    this.scene = a;
    this.baseScale = 1;
    a.add.existing(this);
  }
  showContainer(a, b) {
    1 > this.showingTween?.progress ||
      (this.hidingTween?.stop(),
      (this.hidingTween = null),
      this.setAlpha(0),
      this.setScale(0.5 * this.baseScale),
      this.setVisible(!0),
      (this.showingTween = this.scene.add.tween({
        targets: this,
        alpha: 1,
        scale: this.baseScale,
        duration: 250,
        ease: "Back.Out",
        onComplete: () => {
          a && a.call(b);
        },
      })));
  }
  hideContainer(a, b) {
    1 > this.hidingTween?.progress ||
      (this.showingTween?.stop(),
      (this.showingTween = null),
      this.setAlpha(1),
      this.setScale(this.baseScale),
      (this.hidingTween = this.scene.add.tween({
        onComplete: () => {
          this.setVisible(!1);
          a && a.call(b);
        },
        targets: this,
        alpha: 0,
        scale: 0.5 * this.baseScale,
        duration: 250,
        ease: "Back.In",
      })));
  }
  setBaseScale(a) {
    this.baseScale = a;
    this.setScale(a);
    return this;
  }
}

src.register("ui.GameContainer", GameContainer);
src.expose({ GameContainer });

export { GameContainer };
