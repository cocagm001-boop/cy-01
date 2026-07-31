/**
 * A simple wrapper for Phaser.GameObjects.Image that automatically adds the image to the scene.
 * This implementation uses a fixed texture key "spritesheet" and allows specifying a frame.
 *
 * @extends Phaser.GameObjects.Image
 */
class GameImage extends Phaser.GameObjects.Image {
  /**
   * @param {Phaser.Scene} scene - The scene this image belongs to.
   * @param {number} [x=0] - The x position of the image.
   * @param {number} [y=0] - The y position of the image.
   * @param {string} [frame=''] - The frame name or index from the spritesheet.
   * @param {number} [scale=1] - The initial scale of the image.
   */
  constructor(scene, x = 0, y = 0, frame = "", scale = 1) {
    // Texture key is hardcoded to "spritesheet" – frame is passed as the 5th argument.
    super(scene, x, y, "spritesheet", frame);

    this.scene = scene;
    scene.add.existing(this);

    this.setScale(scale);
  }
}

// Registration with the global `src` object (assumed to exist)
src.register("ui.GameImage", GameImage);
src.expose({ GameImage });

export { GameImage };
