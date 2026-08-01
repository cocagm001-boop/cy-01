const SHOP_POPUP_ATLAS = "popup-sprite";
const SHOP_HUD_ATLAS = "game-hud-sprite";

class ContainerShop extends GameContainer {
  constructor(scene, x = 0, y = 0) {
    super(scene, x, y);
    scene.add.existing(this);
    this.scene = scene;
    this.initContainer();
  }

  initContainer() {
    this.background = new GameImage(
      this.scene,
      0,
      0,
      "solt-popup-bg",
      1,
      SHOP_POPUP_ATLAS,
    );

    this.header = new GameImage(
      this.scene,
      0,
      -221,
      "shop-popup-header-orange",
      0.86,
      SHOP_POPUP_ATLAS,
    );
    this.title = new GameText(
      this.scene,
      0,
      -225,
      "SHOP",
      260,
      46,
      "#ffffff",
      true,
    ).setShadow(2, 3, "#9b4b17", 3);

    this.buttonClose = new GameButton(
      this.scene,
      173,
      -237,
      "shop-close-button-red",
      () => this.scene.setShopVisibility(false),
      this,
      "navigation_back",
      1.05,
      {
        textureKey: SHOP_POPUP_ATLAS,
        pressedFrame: "shop-close-button-red-pressed",
      },
    );
    this.buttonClose.addIcon("close-button-icon", 0.72, 0, 0, SHOP_POPUP_ATLAS);

    this.balanceWrap = new GameImage(
      this.scene,
      0,
      -145,
      "game-hud-coin-button",
      0.82,
      SHOP_HUD_ATLAS,
    );
    this.balanceIcon = new GameImage(
      this.scene,
      -76,
      -147,
      "game-hud-coin-icon-80x87",
      0.46,
      SHOP_HUD_ATLAS,
    );
    this.balanceText = new GameText(
      this.scene,
      26,
      -151,
      Coins,
      150,
      38,
      "#2a2a5f",
      false,
    );

    this.offerAd = this.createOffer({
      x: -96,
      y: 35,
      image: "shop-ad-img",
      amount: "+50",
      buttonText: "WATCH",
      buttonIcon: "shop-ad-button-icon",
    });

    this.offerFree = this.createOffer({
      x: 96,
      y: 35,
      image: "shop-free-offer-img",
      amount: "+25",
      buttonText: "CLAIM",
      buttonIcon: "shop-price-coin",
    });

    this.add([
      this.background,
      this.header,
      this.title,
      this.buttonClose,
      this.balanceWrap,
      this.balanceIcon,
      this.balanceText,
      this.offerAd,
      this.offerFree,
    ]);
  }

  createOffer({ x, y, image, amount, buttonText, buttonIcon }) {
    const offer = this.scene.add.container(x, y);

    const bg = new GameImage(
      this.scene,
      0,
      0,
      "shop-product-bg-367x499",
      0.48,
      SHOP_POPUP_ATLAS,
    );
    const productImage = new GameImage(
      this.scene,
      0,
      -58,
      image,
      0.47,
      SHOP_POPUP_ATLAS,
    );
    const amountText = new GameText(
      this.scene,
      0,
      28,
      amount,
      120,
      36,
      "#7a3a11",
      false,
    );
    const actionButton = new GameButton(
      this.scene,
      0,
      105,
      "green-button-171x69",
      () => playSound(this.scene, "incorrect_button"),
      this,
      null,
      1.03,
      {
        textureKey: SHOP_POPUP_ATLAS,
        pressedFrame: "green-button-171x69-pressed",
      },
    );
    actionButton.addIcon(buttonIcon, 0.55, -43, -1, SHOP_POPUP_ATLAS);
    actionButton.addText(buttonText, 25, "#ffffff", 25, -1, true, 0.52);

    offer.add([bg, productImage, amountText, actionButton]);
    return offer;
  }

  updateCoins() {
    this.balanceText.setText(Coins);
  }

  showContainer(onComplete, context) {
    this.updateCoins();
    super.showContainer(onComplete, context);
  }
}

src.register("features.shop.ContainerShop", ContainerShop);
src.expose({ ContainerShop });

export { ContainerShop };
