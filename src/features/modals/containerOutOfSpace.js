class ContainerOutOfSpace extends GameContainer {
  constructor(a, b = 0, e = 0) {
    super(a, b, e);
    a.add.existing(this);
    this.scene = a;
    this.initContainer();
  }
  initContainer() {
    this.textOutOfSpace = new DecoratedGameText(
      this.scene,
      0,
      -150,
      "OUT_OF_SPACE",
      {
        strokeUp: "#DD1F00",
        strokeDown: "#720000",
        strokeBg: "#BC0000",
        strokeText: "#751e00",
        text: "#fdfdfd",
      },
    );
    this.add([this.textOutOfSpace]);
  }
}

src.register("features.modals.ContainerOutOfSpace", ContainerOutOfSpace);
src.expose({ ContainerOutOfSpace });

export { ContainerOutOfSpace };
