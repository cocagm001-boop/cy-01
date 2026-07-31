class GameImage extends Phaser.GameObjects.Image {
  constructor(a, b = 0, e = 0, f = "", h = 1) {
    super(a, b, e, "spritesheet", f);
    a.add.existing(this);
    this.scene = a;
    this.setScale(h);
  }
}

src.register("ui.GameImage", GameImage);
src.expose({ GameImage });

export { GameImage };
