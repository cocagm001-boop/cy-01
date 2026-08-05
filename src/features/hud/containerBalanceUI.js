class ContainerBalanceUI extends Phaser.GameObjects.Container {
  static COIN_PULSE_DURATION = 90;
  static COIN_PULSE_SCALE = 0.65;
  static COIN_BASE_SCALE = 0.5;

  constructor(scene, x = 0, y = 0, onClick = () => {}, showAddIcon = true) {
    super(scene, x, y);
    this.scene = scene;
    scene.add.existing(this);

    this.buttonCoins = new GameButton(
      this.scene,
      0,
      0,
      "game-hud-header-label-wrap",
      onClick,
      this,
      "navigation_up",
      1.03,
      { textureKey: "game-hud-sprite" },
    );
    this.textCoins = this.buttonCoins.addText(
      Coins,
      38,
      "#dddddd",
      -20,
      2,
      false,
      0.62,
    );
    this.iconCoins = this.buttonCoins.addIcon(
      "game-hud-coin-icon",
      ContainerBalanceUI.COIN_BASE_SCALE,
      54,
      0,
      "game-hud-sprite",
    );
    this.buttonCoins
      .addIcon("game-hud-coin-button", 0.4, 66, 10, "game-hud-sprite")
      .setAlpha(showAddIcon ? 1 : 0);
    this.buttonCoins
      .addIcon("game-scene-header-coins-plus", 0.4, 66, 10, "game-hud-sprite")
      .setAlpha(showAddIcon ? 1 : 0);

    this.add(this.buttonCoins);
  }

  updateCoins({ pulse = true } = {}) {
    this.textCoins.setText(Coins);

    if (!pulse) {
      return;
    }

    if (this.coinPulseTween) {
      this.coinPulseTween.stop();
      this.coinPulseTween = null;
    }

    this.iconCoins.setScale(ContainerBalanceUI.COIN_BASE_SCALE);
    this.coinPulseTween = this.scene.tweens.add({
      targets: this.iconCoins,
      scale: ContainerBalanceUI.COIN_PULSE_SCALE,
      duration: ContainerBalanceUI.COIN_PULSE_DURATION,
      yoyo: true,
      ease: "Quad.easeOut",
    });
  }

  setBaseScale(scale) {
    this.buttonCoins.setBaseScale(scale);
    return this;
  }
}

src.register("features.hud.ContainerBalanceUI", ContainerBalanceUI);
src.expose({ ContainerBalanceUI });

export { ContainerBalanceUI };
