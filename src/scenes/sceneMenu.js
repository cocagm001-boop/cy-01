class SceneMenu extends Phaser.Scene {
  constructor() {
    super({ key: "SceneMenu" });
    this.playAdInProgress = false;
  }

  create() {
    this.ACTIVE_GAME_TEXTS = [];

    this.cameras.main.setBackgroundColor("#3063C7");

    this.showSplash();
    this._createTapToPlayUI();
    // this.showHomeMenuAd();

    this.scale.on("resize", this.resize, this);
    this.events.once("shutdown", () => {
      this.scale.off("resize", this.resize, this);
      this.stopLogoTweens();
    });
    this.scale.refresh();
  }

  // --------------------------------------------------------------------------
  // Display the background + animated grid + logo
  // --------------------------------------------------------------------------
  showSplash() {
    this.imgBackground = this.add.sprite(0, 0, "home_atlas", "home_background");

    this.createAnimatedGrid();
    this.createSplashLogo();
    this.layoutSplash(this.cameras.main.width, this.cameras.main.height);
  }

  createSplashLogo() {
    this.logoContainer = this.add.container(0, 0).setDepth(2);

    this.preloadLogo = this.add
      .image(0, 0, "home_atlas", this.getSplashLogoFrame())
      .setOrigin(0.5);

    this.logoContainer.add(this.preloadLogo);

    this.logoTweens = [];

    this.animateContent();
  }

  onGameHide() {
    // Pause tweens safely when app goes to background
    if (this.tweens) {
      this.tweens.pauseAll();
    }
  }

  onGameShow() {
    // Resume and clear out accumulated delta lag when returning
    if (this.tweens) {
      this.tweens.resumeAll();
    }
  }

  animateContent() {
    if (!this.preloadLogo) return;

    // Stop old tweens in case the animation is called again.
    this.stopLogoTweens();

    this.preloadLogo.setPosition(0, -340).setScale(1).setAngle(0).setAlpha(1);

    // Drop the logo into its normal local position.
    const dropTween = this.tweens.add({
      targets: this.preloadLogo,
      y: 0,
      duration: 800,
      delay: 250,
      ease: "Back.Out",
      onComplete: () => {
        this.playLogoLandingAnimation();
      },
    });

    this.logoTweens.push(dropTween);
  }

  playLogoLandingAnimation() {
    if (!this.preloadLogo) return;

    const squashTween = this.tweens.add({
      targets: this.preloadLogo,
      scaleX: 1.08,
      scaleY: 0.92,
      duration: 100,
      ease: "Linear",
      yoyo: true,
      onComplete: () => {},
    });

    this.logoTweens.push(squashTween);
  }

  stopLogoTweens() {
    if (this.preloadLogo) {
      this.tweens.killTweensOf(this.preloadLogo);
    }

    this.logoTweens = [];
  }

  getSplashLogoFrame() {
    // const forcedLanguage = helper?.game?.getForcedLanguage?.();
    // const urlLanguage = getUrlParameterByName("lang");
    // const browserLanguage = navigator.userLanguage || navigator.language || "";
    // const language = forcedLanguage || urlLanguage || browserLanguage;
    const sdkLang = PlatformService.getLanguage() || "";

    return sdkLang.toLowerCase().startsWith("ru")
      ? "text_logo_ru"
      : "text_logo_en";
  }

  createAnimatedGrid() {
    const spacing = 180;

    this.gridContainer = this.add.container(0, 0);

    for (let i = -15; i < 35; i++) {
      for (let j = -15; j < 35; j++) {
        const frame = (i + j) % 2 === 0 ? "thread_spool" : "wool_spool";
        const xOffset = j % 2 === 0 ? 0 : spacing / 2;

        const icon = this.add.image(
          i * spacing + xOffset,
          j * spacing,
          "home_atlas",
          frame,
        );

        icon.setAlpha(0.3);
        this.gridContainer.add(icon);
      }
    }

    this.tweens.add({
      targets: this.gridContainer,
      x: -spacing * 2,
      y: spacing * 2,
      duration: 20000,
      ease: "Linear",
      repeat: -1,
    });
  }

  layoutSplash(width, height) {
    if (!this.imgBackground) return;

    const isLandscape = width > height;
    this.imgBackground.setPosition(width / 2, height / 2);

    if (isLandscape) {
      this.imgBackground.setAngle(0);
      this.imgBackground.setScale(
        Math.max(
          width / this.imgBackground.width,
          height / this.imgBackground.height,
        ),
      );
    } else {
      this.imgBackground.setAngle(90);
      this.imgBackground.setScale(
        Math.max(
          width / this.imgBackground.height,
          height / this.imgBackground.width,
        ),
      );
    }

    if (this.logoContainer && this.preloadLogo) {
      const logoY = Math.max(86, Math.min(height * 0.18, 140));
      this.logoContainer.setPosition(width / 2, logoY);
    }
  }

  // --------------------------------------------------------------------------
  // Create "Tap to Play" UI
  // --------------------------------------------------------------------------
  _createTapToPlayUI() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    const anchorY = this.getCenterAnchorY(height);

    this.imgTapWindow = new GameButton(
      this,
      width / 2,
      anchorY,
      "home-hud-play-button",
      () => {
        this.navigateToGameplay();
      },
      this,
      "navigation_up",
      1.1,
      {
        textureKey: "game-hud-sprite",
      },
    );
    this.imgTapWindow
      .addText("TAP_TO_PLAY", 52, "#fdfdfd", 0, 2)
      .setStroke("#12801d", 8);

    this.layoutUI(width, height);
  }

  showHomeMenuAd() {
    PlatformGame.showInterstitialAd({
      placement: "preload_home_menu",
      pauseGame: false,
    });
  }

  navigateToGameplay() {
    if (this.playAdInProgress) return;
    this.playAdInProgress = true;
    this.imgTapWindow?.lock();

    const startGameplay = () => {
      if (!this.playAdInProgress) return;
      this.playAdInProgress = false;
      this.imgTapWindow?.unlock();
      this.startGameplayScene();
    };

    startGameplay();
    // PlatformGame.showInterstitialAd({
    //   placement: "preload_play",
    //   pauseGame: false,
    //   onClosed: startGameplay,
    //   onFailed: startGameplay,
    // });
  }

  startGameplayScene() {
    if (new window.AudioContext().state === "running") {
      playSound(this, "loading_entry");
    }
    helper.game.onEnteredGame();
    this.scene.start("SceneGame");
  }

  layoutUI(width, height) {
    const anchorY = this.getCenterAnchorY(height);

    if (this.imgTapWindow) {
      const scaleFactor = Math.min(width / 550, 1);

      this.imgTapWindow.setPosition(width / 2, anchorY).setScale(scaleFactor);
    }
  }

  getCenterAnchorY(height) {
    return height / 2 + Math.min(330, 0.32 * height);
  }

  resize(gameSize) {
    const { width, height } = gameSize;
    this.cameras.resize(width, height);

    this.layoutSplash(width, height);
    this.layoutUI(width, height);
  }
}

src.register("scenes.SceneMenu", SceneMenu);
src.expose({ SceneMenu });

export { SceneMenu };
