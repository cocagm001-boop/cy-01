import RexNinePatch from "phaser3-rex-plugins/plugins/ninepatch.js";
import { COINS_500_PRODUCT_ID } from "../../shared/gameSdkIntegration.js";
import { PlatformService } from "../../shared/platformService.js";

const SHOP_POPUP_ATLAS = "popup-sprite";
const SHOP_HUD_ATLAS = "game-hud-sprite";

const SHOP_ITEM_WIDTH = Math.round(236);
const SHOP_ITEM_HEIGHT = Math.round(320);

const SHOP_REWARD_WIDTH = Math.round(188);
const SHOP_REWARD_HEIGHT = Math.round(58);

const SHOP_TITLE_HEIGHT = 58;
const SHOP_HEADER_HEIGHT = 76;
const SHOP_ITEM_GAP = 24;
const SHOP_PORTRAIT_PADDING_X = 20;
const SHOP_LANDSCAPE_PADDING_X = 28;
const SHOP_PADDING_TOP = 18;
const SHOP_PADDING_BOTTOM = 20;
const SHOP_CLOSE_INSET = 4;

const SHOP_PRODUCT_Y = -94;
const SHOP_REWARD_Y = -10;
const SHOP_DETAIL_TEXT_Y = 52;
const SHOP_DETAIL_WRAP_Y = 72;
const SHOP_BUTTON_Y = 116;
const SHOP_ACTION_BUTTON_SCALE = 0.68;
const SHOP_ACTION_BUTTON_TWEEN_DURATION = 160;
const SHOP_ACTION_BUTTON_DOWN_DURATION = 120;
const SHOP_ACTION_BUTTON_UP_DURATION = 220;
const SHOP_SHINE_ROTATION_DURATION = 15000;
const DAILY_REWARD_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const DAILY_REWARD_COINS = 100;
const WATCH_REWARD_COINS = 100;
const PURCHASE_PRICE_PLACEHOLDER = "...";

class ContainerShop extends GameContainer {
  constructor(scene, x = 0, y = 0) {
    super(scene, x, y);

    scene.add.existing(this);

    this.scene = scene;
    this.offers = [];
    this.dailyTimerText = null;
    this.dailyRewardTimerEvent = null;
    this.dailyRewardButton = null;
    this.dailyRewardClaimInProgress = false;
    this.watchRewardInProgress = false;

    this.initContainer();
  }

  initContainer() {
    this.title = new GameText(
      this.scene,
      0,
      -252,
      "SHOP",
      260,
      46,
      "#ffffff",
      true,
    ).setStroke("#b85f00", 10);

    this.titleBackground = new GameImage(
      this.scene,
      -50,
      SHOP_REWARD_Y,
      "ribbon-header",
      0.8,
      "popup-sprite",
    );

    this.buttonClose = new GameButton(
      this.scene,
      50,
      50,
      "button-close-normal",
      () => this.scene.setShopVisibility(false),
      this,
      "navigation_back",
      1.05,
      {
        textureKey: "game-hud-sprite",
      },
    );
    // this.buttonClose.setOrigin(1, 0);

    this.offerFree = this.createDailyRewardOffer();
    this.offerAd = this.createWatchAdOffer();
    this.offers = [this.offerFree, this.offerAd];

    if (
      !["gamepix", "playgama", "crazygames"].includes(PlatformService.platformName)
    ) {
      this.offerCoins = this.createPurchaseOffer();
      this.offers.push(this.offerCoins);
    }

    this.add([
      this.titleBackground,
      this.title,
      this.buttonClose,
      ...this.offers,
    ]);

    this.applyLayout(false);
  }

  createDailyRewardOffer() {
    const offer = this.createOfferShell("shop-free-offer-img", 0.31);

    this.addRewardRibbon(offer, "x100");
    this.addDailyRewardDetails(offer);

    const actionButton = this.createActionButton(
      "CLAIM",
      () => this.claimDailyReward(),
      { translatable: true },
    );
    this.dailyRewardButton = actionButton;
    this.refreshDailyRewardButton();
    offer.add(actionButton);

    return offer;
  }

  createWatchAdOffer() {
    const offer = this.createOfferShell("shop-ad-img", 0.35);

    this.addRewardRibbon(offer, "x100");
    this.addDetailText(offer, "WATCH_AD_COINS");

    const actionButton = this.createActionButton(
      "SHOP_SELCT_OPTION",
      () => this.watchRewardedAd(),
      {
        translatable: true,
      },
    );
    this.watchRewardButton = actionButton;
    offer.add(actionButton);

    return offer;
  }

  createPurchaseOffer() {
    const offer = this.createOfferShell("shop-bunch-coin-2", 0.36);

    this.addRewardRibbon(offer, "x500");
    this.addBonusDetails(offer);

    const actionButton = this.createActionButton(
      PURCHASE_PRICE_PLACEHOLDER,
      () => this.purchaseCoins(),
      { fontSize: 25 },
    );
    this.purchaseButton = actionButton;
    this.purchasePriceText = actionButton.texts[0] || null;
    void this.refreshPurchasePrice();
    offer.add(actionButton);

    return offer;
  }

  createOfferShell(image, imageScale) {
    const offer = this.scene.add.container(0, 0);
    const background = new RexNinePatch(this.scene, {
      x: 0,
      y: 0,
      width: SHOP_ITEM_WIDTH,
      height: SHOP_ITEM_HEIGHT,
      key: SHOP_POPUP_ATLAS,
      baseFrame: "shop-item-container-small",
      columns: [50, undefined, 50],
      rows: [50, undefined, 50],
      preserveRatio: true,
      stretchMode: "scale",
    });

    this.scene.add.existing(background);

    const shine = this.createProductShine();

    const productImage = new GameImage(
      this.scene,
      0,
      SHOP_PRODUCT_Y,
      image,
      imageScale,
      SHOP_HUD_ATLAS,
    );

    offer.add([background, shine, productImage]);

    return offer;
  }

  createProductShine() {
    const shine = new GameImage(
      this.scene,
      0,
      SHOP_PRODUCT_Y,
      "shine_effect",
      1.55,
      SHOP_HUD_ATLAS,
    );

    shine.setAlpha(0.75);

    this.scene.tweens.add({
      targets: shine,
      angle: 360,
      duration: SHOP_SHINE_ROTATION_DURATION,
      repeat: -1,
      ease: "Linear",
    });

    return shine;
  }

  addRewardRibbon(offer, reward) {
    const rewardRibbon = new RexNinePatch(this.scene, {
      x: 0,
      y: 0,
      width: SHOP_REWARD_WIDTH + 55,
      height: SHOP_REWARD_HEIGHT,
      key: SHOP_POPUP_ATLAS,
      baseFrame: "ribbon-blue-shop-item-bg",
      columns: [20, undefined, 20],
      rows: [0, undefined, 0],
      preserveRatio: true,
      stretchMode: "scale",
    });
    rewardRibbon.setPosition(-13, SHOP_REWARD_Y + 5);

    const coinIcon = new GameImage(
      this.scene,
      -50,
      SHOP_REWARD_Y + 3,
      "game-hud-coin-icon",
      0.5,
      "game-hud-sprite",
    );

    const rewardText = new GameText(
      this.scene,
      0,
      SHOP_REWARD_Y,
      reward,
      SHOP_REWARD_WIDTH - 20,
      24,
      "#ffffff",
      false,
    )
      .setOrigin(0.5)
      .setStroke("#0a35b7", 3);

    offer.add([rewardRibbon, coinIcon, rewardText]);
  }

  addDailyRewardDetails(offer) {
    const detailText = new GameText(
      this.scene,
      0,
      42,
      "NEXT_REWARD_IN",
      SHOP_REWARD_WIDTH,
      14,
      "#9c4a16",
    ).setOrigin(0.5);

    const detailWrap = this.createHeaderLabelWrap(SHOP_DETAIL_WRAP_Y, 124, 35);
    const clockIcon = new GameImage(
      this.scene,
      -38,
      0,
      "clock-icon",
      0.95,
      SHOP_HUD_ATLAS,
    );
    const timerText = new GameText(
      this.scene,
      16,
      0,
      this.getDailyRewardTimerText(),
      92,
      18,
      "#864100",
      false,
    ).setOrigin(0.5);

    detailWrap.add([clockIcon, timerText]);

    offer.add([detailText, detailWrap]);
    offer.timerText = timerText;
    this.dailyTimerText = timerText;

    this.startDailyRewardTimer();
  }

  addDetailText(offer, text) {
    const detailText = new GameText(
      this.scene,
      0,
      SHOP_DETAIL_WRAP_Y - 5,
      text,
      SHOP_ITEM_WIDTH - 44,
      18,
      "#9c4a16",
    ).setOrigin(0.5);

    detailText.setLineSpacing(-1);
    offer.add(detailText);
  }

  addBonusDetails(offer) {
    const bonusWrap = this.createHeaderLabelWrap(
      SHOP_DETAIL_WRAP_Y - 10,
      164,
      45,
    );
    const coinIcon = new GameImage(
      this.scene,
      -52,
      0,
      "game-hud-coin-icon",
      0.42,
      SHOP_HUD_ATLAS,
    );
    const bonusText = new GameText(
      this.scene,
      20,
      0,
      "BONUS_25",
      104,
      18,
      "#b37d00",
    ).setOrigin(0.5);

    bonusWrap.add([coinIcon, bonusText]);
    offer.add(bonusWrap);
  }

  createHeaderLabelWrap(y, width, height) {
    const wrap = this.scene.add.container(0, y);
    wrap.setName("game-hud-header-label-wrap");

    const background = new RexNinePatch(this.scene, {
      x: 0,
      y: 0,
      width: width,
      height: height,
      key: SHOP_HUD_ATLAS,
      baseFrame: "game-hud-header-label-wrap",
      columns: [50, undefined, 50],
      rows: [20, undefined, 20],
      preserveRatio: true,
      stretchMode: "scale",
    });

    wrap.add(background);

    return wrap;
  }

  createActionButton(
    buttonText,
    onClick,
    {
      fontSize = 25,
      icon = null,
      textOffsetX = 0,
      textWidthRatio = 0.86,
      translatable = false,
    } = {},
  ) {
    const actionButton = new GameButton(
      this.scene,
      0,
      SHOP_BUTTON_Y,
      "green-button-171x69",
      () => {
        if (typeof onClick === "function") {
          onClick();
          return;
        }

        playSound(this.scene, "incorrect_button");
      },
      this,
      null,
      1.03,
      {
        textureKey: SHOP_POPUP_ATLAS,
        pressedFrame: "green-button-171x69-pressed",
        scaleTweenDuration: SHOP_ACTION_BUTTON_TWEEN_DURATION,
        pointerDownTweenDuration: SHOP_ACTION_BUTTON_DOWN_DURATION,
        pointerUpTweenDuration: SHOP_ACTION_BUTTON_UP_DURATION,
      },
    );

    actionButton.setBaseScale(SHOP_ACTION_BUTTON_SCALE);

    if (icon) {
      actionButton.addIcon(icon, 1.3, -48, 0, SHOP_HUD_ATLAS);
    }

    actionButton
      .addText(
        buttonText,
        fontSize,
        "#ffffff",
        textOffsetX,
        -1,
        translatable,
        textWidthRatio,
      )
      .setShadow(1, 2, "#23750b", 2);

    return actionButton;
  }

  // Add this helper method
  refreshCloseButton() {
    if (!this.buttonClose || !this.currentGameSize) return;

    const margin = 76; // pixels from the screen edge
    const { width, height } = this.currentGameSize;

    // World-space coordinates of the top-right corner
    const worldX = width / 2 - margin;
    const worldY = -height / 2 + margin;

    // Current container scale (could be 0.8, 1.0, or animating)
    const s = this.scale;

    // Convert world -> local by dividing by the scale
    this.buttonClose.setPosition(worldX / s, worldY / s);

    // Counter-scale so the button stays at 1x world size
    this.buttonClose.setScale(1 / s);
  }

  resize(gameSize) {
    const isLandscape = gameSize.width > gameSize.height;
    this.currentGameSize = gameSize;

    const scale = Math.min(
      gameSize.width / this.layoutSize.width,
      gameSize.height / this.layoutSize.height,
      1,
    );

    this.applyLayout(isLandscape);
    this.setBaseScale(scale);
    this.refreshCloseButton();
  }

  applyLayout(isLandscape) {
    const columns = isLandscape ? this.offers.length : 2;
    const paddingX = isLandscape
      ? SHOP_LANDSCAPE_PADDING_X
      : SHOP_PORTRAIT_PADDING_X;
    const rowCount = Math.ceil(this.offers.length / columns);
    const fullRowWidth =
      columns * SHOP_ITEM_WIDTH + Math.max(0, columns - 1) * SHOP_ITEM_GAP;
    const contentHeight =
      rowCount * SHOP_ITEM_HEIGHT + Math.max(0, rowCount - 1) * SHOP_ITEM_GAP;

    this.layoutSize = {
      width: fullRowWidth + paddingX * 2,
      height:
        SHOP_PADDING_TOP +
        SHOP_HEADER_HEIGHT +
        contentHeight +
        SHOP_PADDING_BOTTOM,
    };

    const top = -this.layoutSize.height / 2;
    const right = this.layoutSize.width / 2;
    const contentTop = top + SHOP_PADDING_TOP + SHOP_HEADER_HEIGHT;

    this.title.setPosition(0, top - 50);
    this.titleBackground.setPosition(0, top - 40);

    this.offers.forEach((offer, index) => {
      const row = Math.floor(index / columns);
      const column = index % columns;
      const itemsInRow = Math.min(columns, this.offers.length - row * columns);
      const rowWidth =
        itemsInRow * SHOP_ITEM_WIDTH +
        Math.max(0, itemsInRow - 1) * SHOP_ITEM_GAP;
      const rowLeft = -rowWidth / 2 + SHOP_ITEM_WIDTH / 2;

      offer.setPosition(
        rowLeft + column * (SHOP_ITEM_WIDTH + SHOP_ITEM_GAP),
        contentTop +
          SHOP_ITEM_HEIGHT / 2 +
          row * (SHOP_ITEM_HEIGHT + SHOP_ITEM_GAP),
      );
    });
  }

  claimDailyReward() {
    if (this.dailyRewardClaimInProgress || !this.isDailyRewardAvailable()) {
      playSound(this.scene, "incorrect_button");
      this.updateDailyRewardTimer();
      return;
    }

    this.dailyRewardClaimInProgress = true;
    DailyRewardNextAt = Date.now() + DAILY_REWARD_COOLDOWN_MS;
    GameData.Save();
    this.updateDailyRewardTimer();
    playSound(this.scene, "reward");

    this.scene.rewardCoins(
      DAILY_REWARD_COINS,
      () => {
        this.dailyRewardClaimInProgress = false;
        this.updateDailyRewardTimer();
      },
      this.offerFree,
    );
  }

  watchRewardedAd() {
    if (this.watchRewardInProgress) {
      return;
    }

    this.watchRewardInProgress = true;
    this.watchRewardButton?.lock();
    let rewardGranted = false;

    PlatformGame.showRewardedAd({
      placement: "shop_coins",
      onOpened: () => {
        SceneGame.instance.onGamePauseAD();
      },
      onRewarded: () => {
        rewardGranted = true;
      },
      onClosed: () => {
        SceneGame.instance.onGameResumeAD();
        if (rewardGranted) {
          playSound(this.scene, "reward");
          this.scene.rewardCoins(
            WATCH_REWARD_COINS,
            () => {
              this.watchRewardInProgress = false;
              this.watchRewardButton?.unlock();
            },
            this.offerAd,
          );
        } else if (this.watchRewardInProgress) {
          this.watchRewardInProgress = false;
          this.watchRewardButton?.unlock();
        }
      },
      onFailed: () => {
        SceneGame.instance.onGameResumeAD();
        this.watchRewardInProgress = false;
        this.watchRewardButton?.unlock();
        playSound(this.scene, "incorrect_button");
      },
    });
  }

  async purchaseCoins() {
    if (this.purchaseInProgress) {
      return;
    }

    this.purchaseInProgress = true;
    this.purchaseButton?.lock();

    try {
      await PlatformGame.purchaseCoins500("shop");
      this.updateCoins();

      playSound(this.scene, "reward");
      this.scene.rewardCoins(0, () => {}, this.offerCoins, true);
    } catch (error) {
      console.warn("coins_500 purchase failed", error);
      playSound(this.scene, "incorrect_button");
    } finally {
      this.purchaseInProgress = false;
      this.purchaseButton?.unlock();
    }
  }

  updateCoins() {
    this.updateDailyRewardTimer();
  }

  async refreshPurchasePrice() {
    try {
      const product = await PlatformService.getProduct(COINS_500_PRODUCT_ID);
      const price =
        typeof product?.price === "string" ? product.price.trim() : "";
      if (price) {
        this.purchasePriceText?.setNewText(price);
      }
    } catch (error) {
      console.warn(`${COINS_500_PRODUCT_ID} price load failed`, error);
    }
  }

  startDailyRewardTimer() {
    this.updateDailyRewardTimer();

    if (this.dailyRewardTimerEvent) {
      return;
    }

    this.dailyRewardTimerEvent = this.scene.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => this.updateDailyRewardTimer(),
    });
  }

  updateDailyRewardTimer() {
    if (!this.dailyTimerText) {
      return;
    }

    this.dailyTimerText.setNewText(this.getDailyRewardTimerText());
    this.refreshDailyRewardButton();
  }

  getDailyRewardTimerText() {
    const remainingMs = this.getDailyRewardRemainingMs();

    const totalSeconds = Math.floor(remainingMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [
      this.formatTimerPart(hours),
      this.formatTimerPart(minutes),
      this.formatTimerPart(seconds),
    ].join(":");
  }

  getDailyRewardRemainingMs() {
    return Math.max(0, DailyRewardNextAt - Date.now());
  }

  isDailyRewardAvailable() {
    return this.getDailyRewardRemainingMs() <= 0;
  }

  refreshDailyRewardButton() {
    if (!this.dailyRewardButton) {
      return;
    }

    if (this.isDailyRewardAvailable() && !this.dailyRewardClaimInProgress) {
      this.dailyRewardButton.unlock(true);
      return;
    }

    this.dailyRewardButton.lock(true);
  }

  formatTimerPart(value) {
    return String(value).padStart(2, "0");
  }

  showContainer(onComplete, context) {
    this.updateDailyRewardTimer();
    super.showContainer(onComplete, context);
  }

  destroy(fromScene) {
    if (this.dailyRewardTimerEvent) {
      this.dailyRewardTimerEvent.remove(false);
      this.dailyRewardTimerEvent = null;
    }

    super.destroy(fromScene);
  }
}

src.register("features.shop.ContainerShop", ContainerShop);

src.expose({
  ContainerShop,
});

export { ContainerShop };
