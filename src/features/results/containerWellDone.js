const REWARD_LEVELS = 5;
class ContainerWellDone extends GameContainer {
  constructor(a, b = 0, e = 0) {
    super(a, b, e);
    a.add.existing(this);
    this.scene = a;
    this.initContainer();
  }
  initContainer() {
    this.textWellDone = new DecoratedGameText(
      this.scene,
      0,
      -150,
      "WELL_DONE",
      {
        strokeUp: "#ffd44d",
        strokeDown: "#d35f00",
        strokeBg: "#ffa300",
        strokeText: "#a05700",
        text: "#fdfdfd",
      },
    );
    this.barBg = new GameImage(this.scene, 0, -20, "loader1");
    this.barFg = new GameImage(this.scene, 0, -20, "loader2").setOrigin(0, 0.5);
    this.barFg.x = -this.barFg.width / 2;
    this.counterText = new GameText(
      this.scene,
      0,
      -22,
      "",
      200,
      40,
      "#fdfdfd",
      !1,
    ).setShadow(0, 3, "#0033a7", 2);
    this.barIcon = new GameImage(
      this.scene,
      this.barFg.width / 2,
      -20,
      "booster_1",
    );
    this.add([
      this.textWellDone,
      this.barBg,
      this.barFg,
      this.barIcon,
      this.counterText,
    ]);
  }
  updateBar() {
    this.currentReward =
      (Math.floor((CurrentLevel - 2) / REWARD_LEVELS) + 1) % 3;
    this.barIcon.setTexture(
      "spritesheet",
      "booster_" + Number(this.currentReward + 1),
    );
    this.currentBarWidth = ((CurrentLevel - 2) % REWARD_LEVELS) / REWARD_LEVELS;
    this.nextBarWidth = ((CurrentLevel - 1) % REWARD_LEVELS) / REWARD_LEVELS;
    0 === this.nextBarWidth && (this.nextBarWidth = 1);
    this.counterText.setNewText(
      this.currentBarWidth * REWARD_LEVELS + "/" + REWARD_LEVELS,
    );
    this.barFg.displayWidth = this.currentBarWidth * this.barFg.width;
  }
  barAnimation(a, b) {
    const e = this.nextBarWidth * this.barFg.width;
    this.scene.time.delayedCall(250, () => {
      this.counterText.setNewText(
        this.nextBarWidth * REWARD_LEVELS + "/" + REWARD_LEVELS,
      );
    });
    this.scene.tweens.add({
      targets: this.barFg,
      displayWidth: e,
      duration: 500,
      ease: "Power2",
      onComplete: () => {
        1 === this.nextBarWidth
          ? ((this.scene.rewardPowerUp = this.currentReward),
            this.scene.tweens.add({
              targets: this.barIcon,
              scale: 1.5,
              duration: 200,
              ease: "Power2",
              yoyo: !0,
              onComplete: () => {
                this.scene.time.delayedCall(500, () => {
                  a.call(b);
                });
              },
            }))
          : this.scene.time.delayedCall(500, () => {
              a.call(b);
            });
      },
    });
  }
}

src.register("features.results.REWARD_LEVELS", REWARD_LEVELS);
src.register("features.results.ContainerWellDone", ContainerWellDone);
src.expose({ REWARD_LEVELS, ContainerWellDone });

export { REWARD_LEVELS, ContainerWellDone };
