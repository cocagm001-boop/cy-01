const POWERUP_PRICE_1 = 40;
const POWERUP_PRICE_2 = 65;
const POWERUP_PRICE_3 = 90;

// Configuration for each power‑up
const powerUpConfigs = [
  {
    index: 0,
    x: -120,
    iconKey: "booster_1",
    iconOffX: -2,
    iconOffY: -4,
    price: POWERUP_PRICE_1,
    action: (scene) => scene.containerGame.powerupIncreaseLimit(),
    lockLevel: 0, // never locked
    hasLock: false,
  },
  {
    index: 1,
    x: 0,
    iconKey: "booster_3",
    iconOffX: 0,
    iconOffY: -4,
    price: POWERUP_PRICE_2,
    action: (scene) => scene.containerGame.powerupShuffleQueues(),
    lockLevel: 5, // unlocked from level 5
    hasLock: true,
  },
  {
    index: 2,
    x: 120,
    iconKey: "booster_2",
    iconOffX: 0,
    iconOffY: -6,
    price: POWERUP_PRICE_3,
    action: (scene) => scene.containerGame.powerupPickAny(),
    lockLevel: 10, // unlocked from level 10
    hasLock: true,
  },
];

class ContainerPowerUps extends Phaser.GameObjects.Container {
  constructor(scene) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.scene = scene;

    // Background
    this.background = new GameImage(
      this.scene,
      0,
      0,
      "bottom_bar",
      1,
      "game-hud-sprite",
    ).setOrigin(0.5, 1);

    // Create buttons
    this.powerUp1 = this._createPowerUpButton(powerUpConfigs[0]);
    this.powerUp2 = this._createPowerUpButton(powerUpConfigs[1]);
    this.powerUp3 = this._createPowerUpButton(powerUpConfigs[2]);

    this.powerUps = [this.powerUp1, this.powerUp2, this.powerUp3];
    this.add([this.background, ...this.powerUps]);

    this.updateNumbers();
  }

  // ─── factory method ──────────────────────────────────────────────────────────
  _createPowerUpButton(config) {
    const { index, x, iconKey, iconOffX, iconOffY, price, action, lockLevel } =
      config;

    // Callback shared for use and purchase
    const callback = () => {
      const hasPowerUp = PowerUps[index] > 0;
      if (hasPowerUp) {
        PowerUps[index]--;
        GameData.Save();
        this.scene.updatePowerups();
        action(this.scene);
        playSound(this.scene, "navigation_up");
      } else if (Coins >= price) {
        Coins -= price;
        GameData.Save();
        playSound(this.scene, "booster_buy");
        this.scene.updateCoins();
        action(this.scene);
      } else {
        playSound(this.scene, "incorrect_button");
        // The price text is the second text (index 1)
        BlinkRedTween(this.scene, button.texts[1], 250);
        this.scene.setShopVisibility(true);
      }
    };

    const button = new GameButton(
      this.scene,
      x,
      -75,
      "game-hud-booster-button",
      callback,
      this,
      "",
      1,
      {
        textureKey: "game-hud-sprite",
        pressedFrame: "game-hud-booster-button-pressed",
      },
    );

    // Icons (order matches original indices)
    // 0 – main booster icon
    button.addIcon(iconKey, 1, iconOffX, iconOffY, "game-hud-sprite");
    // 1 – number_boost (shows count)
    button.addIcon("number_boost", 0.65, 35, 30);
    // 2 – booster_btn_coins (coin icon for price)
    button.addIcon("booster_btn_coins", 1, 0, 37);
    // 3 – coin (small coin)
    button.addIcon("game-hud-coin-icon", 0.22, -13, 35, "game-hud-sprite");
    // 4 – lock (only if needed)
    if (config.hasLock) {
      button.addIcon("lock", 1, 0, 0);
    }

    // Texts
    // 0 – count of owned power‑ups (large)
    button.addText(PowerUps[index], 28, "#fdfdfd", 35, 28);
    // 1 – price (small, will be replaced with "LEVEL X" when locked)
    button.addText(price, 18, "#fdfdfd", 9, 37, false, 0.6);

    return button;
  }

  // ─── update display ──────────────────────────────────────────────────────────
  updateNumbers() {
    powerUpConfigs.forEach((cfg, i) => {
      const btn = this.powerUps[i];
      const count = PowerUps[i];
      const isLocked = CurrentLevel < cfg.lockLevel;

      // Count text
      btn.texts[0].setText(count);
      btn.texts[0].setVisible(count > 0);

      // Price text / lock message
      const priceText = btn.texts[1];
      if (isLocked) {
        priceText.setNewText(STR("LEVEL") + cfg.lockLevel);
        priceText.x = 0;
        btn.lock(true);
      } else {
        priceText.setNewText(cfg.price);
        priceText.x = 9;
        btn.unlock(true);
      }
      priceText.setVisible(count === 0);

      // Icons visibility
      // 0 – main icon always visible
      // 1 – number_boost (count indicator)
      btn.icons[1].setVisible(count > 0);
      // 2 – booster_btn_coins (price indicator)
      btn.icons[2].setVisible(count === 0);
      // 3 – small coin (price indicator)
      btn.icons[3].setVisible(count === 0);
      // 4 – lock (if present)
      if (cfg.hasLock) {
        btn.icons[4].setVisible(isLocked);
      }

      // Colour the price coin grey if not enough coins
      const textureKey =
        Coins >= cfg.price ? "booster_btn_coins" : "booster_btn_coins-g";
      btn.icons[2].setTexture("spritesheet", textureKey);

      // For lock state, the small coin visibility is handled above,
      // but for power‑up 2 and 3 we also adjust coin alpha based on level?
      // Actually the original had: powerUp2.icons[3].setAlpha(5 < CurrentLevel ? 1 : 0);
      // That is for the small coin icon (index 3) when unlocked (so it's visible only if level > lockLevel-1).
      // We'll replicate: for locked, we set alpha to 0? But we already set visibility based on count, so we need to combine.
      // In original: they set alpha for coin icon (index 3) based on level condition, but they also setVisible for index 3 based on count == 0.
      // We'll mimic: for powerUp2 and 3, when unlocked, the coin icon (index 3) is visible only if count == 0 and level condition true.
      // Actually they set alpha to 1 if level > 5, else 0. That means the coin icon is only shown if level > 5, regardless of count? But they also setVisible based on count==0.
      // So we need to combine: visible = (count == 0) && (CurrentLevel >= cfg.lockLevel). For powerUp1, lockLevel=0 so always visible if count==0.
      const coinVisible = count === 0 && CurrentLevel >= cfg.lockLevel;
      btn.icons[3].setVisible(coinVisible);
      // For powerUp2/3, the lock icon visibility overrides? Actually lock icon is separate.
    });
  }

  // ─── interactivity ──────────────────────────────────────────────────────────
  setInteractivity(enable) {
    this.powerUps.forEach((btn) => {
      enable ? btn.unlock() : btn.lock();
    });
  }

  // ─── resize ──────────────────────────────────────────────────────────────────
  resize({ width }) {
    this.background.scaleX = width / this.background.width;
  }
}

// Registration and exports (unchanged)
src.register("features.powerups.prices", {
  POWERUP_PRICE_1,
  POWERUP_PRICE_2,
  POWERUP_PRICE_3,
});
src.register("features.powerups.ContainerPowerUps", ContainerPowerUps);
src.expose({
  POWERUP_PRICE_1,
  POWERUP_PRICE_2,
  POWERUP_PRICE_3,
  ContainerPowerUps,
});

export { POWERUP_PRICE_1, POWERUP_PRICE_2, POWERUP_PRICE_3, ContainerPowerUps };
