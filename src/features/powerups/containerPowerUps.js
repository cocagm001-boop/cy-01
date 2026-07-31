const POWERUP_PRICE_1 = 40,
  POWERUP_PRICE_2 = 65,
  POWERUP_PRICE_3 = 90;
class ContainerPowerUps extends Phaser.GameObjects.Container {
  constructor(a) {
    super(a, 0, 0);
    a.add.existing(this);
    this.scene = a;
    this.background = new GameImage(this.scene, 0, 0, "bar").setOrigin(0.5, 1);
    this.powerUp1 = new GameButton(
      this.scene,
      -120,
      -75,
      "booster_btn",
      () => {
        0 < PowerUps[0]
          ? (PowerUps[0]--,
            GameData.Save(),
            this.scene.updatePowerups(),
            this.scene.containerGame.powerupIncreaseLimit(),
            playSound(this.scene, "navigation_up"))
          : Coins >= POWERUP_PRICE_1
            ? ((Coins -= POWERUP_PRICE_1),
              GameData.Save(),
              playSound(this.scene, "booster_buy"),
              this.scene.updateCoins(),
              this.scene.containerGame.powerupIncreaseLimit())
            : (playSound(this.scene, "incorrect_button"),
              BlinkRedTween(this.scene, this.powerUp1.texts[1], 250));
      },
      this,
      "",
    );
    this.powerUp1.addIcon("booster_1", 1, -2, -4);
    this.powerUp1.addIcon("number_boost", 0.65, 35, 30);
    this.powerUp1.addIcon("booster_btn_coins", 1, 0, 37);
    this.powerUp1.addIcon("coin", 0.22, -13, 35);
    this.powerUp1.addText(PowerUps[0], 28, "#fdfdfd", 35, 28);
    this.powerUp1.addText(POWERUP_PRICE_1, 18, "#fdfdfd", 9, 37, !1, 0.6);
    this.powerUp2 = new GameButton(
      this.scene,
      0,
      -75,
      "booster_btn",
      () => {
        0 < PowerUps[1]
          ? (PowerUps[1]--,
            GameData.Save(),
            this.scene.updatePowerups(),
            this.scene.containerGame.powerupShuffleQueues(),
            playSound(this.scene, "navigation_up"))
          : Coins >= POWERUP_PRICE_2
            ? ((Coins -= POWERUP_PRICE_2),
              GameData.Save(),
              playSound(this.scene, "booster_buy"),
              this.scene.updateCoins(),
              this.scene.containerGame.powerupShuffleQueues())
            : (playSound(this.scene, "incorrect_button"),
              BlinkRedTween(this.scene, this.powerUp2.texts[1], 250));
      },
      this,
      "",
    );
    this.powerUp2.addIcon("booster_2", 1, 0, -4);
    this.powerUp2.addIcon("number_boost", 0.65, 35, 30);
    this.powerUp2.addIcon("booster_btn_coins", 1, 0, 37);
    this.powerUp2.addIcon("coin", 0.22, -13, 35);
    this.powerUp2.addIcon("lock", 1, 0, 0);
    this.powerUp2.addText(PowerUps[1], 28, "#fdfdfd", 35, 28);
    this.powerUp2.addText(POWERUP_PRICE_2, 18, "#fdfdfd", 9, 37, !1, 0.6);
    this.powerUp3 = new GameButton(
      this.scene,
      120,
      -75,
      "booster_btn",
      () => {
        0 < PowerUps[2]
          ? (PowerUps[2]--,
            GameData.Save(),
            this.scene.updatePowerups(),
            this.scene.containerGame.powerupPickAny(),
            playSound(this.scene, "navigation_up"))
          : Coins >= POWERUP_PRICE_3
            ? ((Coins -= POWERUP_PRICE_3),
              GameData.Save(),
              playSound(this.scene, "booster_buy"),
              this.scene.updateCoins(),
              this.scene.containerGame.powerupPickAny())
            : (playSound(this.scene, "incorrect_button"),
              BlinkRedTween(this.scene, this.powerUp3.texts[1], 250));
      },
      this,
      "",
    );
    this.powerUp3.addIcon("booster_3", 1, 0, -6);
    this.powerUp3.addIcon("number_boost", 0.65, 35, 30);
    this.powerUp3.addIcon("booster_btn_coins", 1, 0, 37);
    this.powerUp3.addIcon("coin", 0.22, -13, 35);
    this.powerUp3.addIcon("lock", 1, 0, 0);
    this.powerUp3.addText(PowerUps[2], 28, "#fdfdfd", 35, 28);
    this.powerUp3.addText(POWERUP_PRICE_3, 18, "#fdfdfd", 9, 37, !1, 0.6);
    this.powerUps = [this.powerUp1, this.powerUp2, this.powerUp3];
    this.add([this.background, ...this.powerUps]);
    this.updateNumbers();
  }
  updateNumbers() {
    this.powerUp2.icons[3].setAlpha(5 < CurrentLevel ? 1 : 0);
    this.powerUp2.icons[4].setVisible(5 >= CurrentLevel);
    5 >= CurrentLevel
      ? (this.powerUp2.lock(!0),
        this.powerUp2.texts[1].setNewText(STR("LEVEL") + 6),
        (this.powerUp2.texts[1].x = 0))
      : (this.powerUp2.unlock(!0),
        this.powerUp2.texts[1].setNewText(POWERUP_PRICE_2),
        (this.powerUp2.texts[1].x = 9));
    this.powerUp3.icons[3].setAlpha(10 < CurrentLevel ? 1 : 0);
    this.powerUp3.icons[4].setVisible(10 >= CurrentLevel);
    10 >= CurrentLevel
      ? (this.powerUp3.lock(!0),
        this.powerUp3.texts[1].setNewText(STR("LEVEL") + 11),
        (this.powerUp3.texts[1].x = 0))
      : (this.powerUp3.unlock(!0),
        this.powerUp3.texts[1].setNewText(POWERUP_PRICE_3),
        (this.powerUp3.texts[1].x = 9));
    this.powerUp1.texts[0].setText(PowerUps[0]);
    this.powerUp1.texts[0].setVisible(0 < PowerUps[0]);
    this.powerUp1.texts[1].setVisible(0 >= PowerUps[0]);
    this.powerUp1.icons[1].setVisible(0 < PowerUps[0]);
    this.powerUp1.icons[2].setVisible(0 >= PowerUps[0]);
    this.powerUp1.icons[3].setVisible(0 >= PowerUps[0]);
    this.powerUp1.icons[2].setTexture(
      "spritesheet",
      Coins >= POWERUP_PRICE_1 ? "booster_btn_coins" : "booster_btn_coins-g",
    );
    this.powerUp2.texts[0].setText(PowerUps[1]);
    this.powerUp2.texts[0].setVisible(0 < PowerUps[1]);
    this.powerUp2.texts[1].setVisible(0 >= PowerUps[1]);
    this.powerUp2.icons[1].setVisible(0 < PowerUps[1]);
    this.powerUp2.icons[2].setVisible(0 >= PowerUps[1]);
    this.powerUp2.icons[3].setVisible(0 >= PowerUps[1]);
    this.powerUp2.icons[2].setTexture(
      "spritesheet",
      Coins >= POWERUP_PRICE_2 ? "booster_btn_coins" : "booster_btn_coins-g",
    );
    this.powerUp3.texts[0].setText(PowerUps[2]);
    this.powerUp3.texts[0].setVisible(0 < PowerUps[2]);
    this.powerUp3.texts[1].setVisible(0 >= PowerUps[2]);
    this.powerUp3.icons[1].setVisible(0 < PowerUps[2]);
    this.powerUp3.icons[2].setVisible(0 >= PowerUps[2]);
    this.powerUp3.icons[3].setVisible(0 >= PowerUps[2]);
    this.powerUp3.icons[2].setTexture(
      "spritesheet",
      Coins >= POWERUP_PRICE_3 ? "booster_btn_coins" : "booster_btn_coins-g",
    );
  }
  setInteractivity(a) {
    a
      ? (this.powerUp1.unlock(), this.powerUp2.unlock(), this.powerUp3.unlock())
      : (this.powerUp1.lock(), this.powerUp2.lock(), this.powerUp3.lock());
  }
  resize(a) {
    this.background.scaleX = a.width / this.background.width;
  }
}

src.register("features.powerups.prices", { POWERUP_PRICE_1, POWERUP_PRICE_2, POWERUP_PRICE_3 });
src.register("features.powerups.ContainerPowerUps", ContainerPowerUps);
src.expose({ POWERUP_PRICE_1, POWERUP_PRICE_2, POWERUP_PRICE_3, ContainerPowerUps });

export { POWERUP_PRICE_1, POWERUP_PRICE_2, POWERUP_PRICE_3, ContainerPowerUps };
