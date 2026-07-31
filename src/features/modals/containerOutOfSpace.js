// Constants for positioning and styling
const OUT_OF_SPACE_Y = -150;
const OUT_OF_SPACE_TEXT_STYLE = {
  strokeUp: "#DD1F00",
  strokeDown: "#720000",
  strokeBg: "#BC0000",
  strokeText: "#751e00",
  text: "#fdfdfd",
};

class ContainerOutOfSpace extends GameContainer {
  /**
   * @param {Phaser.Scene} scene - The scene this container belongs to.
   * @param {number} x - X position (default 0).
   * @param {number} y - Y position (default 0).
   */
  constructor(scene, x = 0, y = 0) {
    super(scene, x, y);
    this.scene = scene;
    scene.add.existing(this);
    this.initContainer();
  }

  initContainer() {
    this.textOutOfSpace = new DecoratedGameText(
      this.scene,
      0,
      OUT_OF_SPACE_Y,
      "OUT_OF_SPACE",
      OUT_OF_SPACE_TEXT_STYLE,
    );
    this.add([this.textOutOfSpace]);
  }
}

// Registration and export (unchanged)
src.register("features.modals.ContainerOutOfSpace", ContainerOutOfSpace);
src.expose({ ContainerOutOfSpace });

export { ContainerOutOfSpace };
