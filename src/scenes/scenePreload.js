var ScenePreload = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function () {
    Phaser.Scene.call(this, { key: "ScenePreload", active: !0 });
  },
  preload: function () {
    this.cameras.main.setBackgroundColor("#000000");
    gameConfig.inlLogoAllowed
      ? (this.load.audio("inlogic_logo", [
          "assets/audio/inlogic_logo.ogg",
          "assets/audio/inlogic_logo.mp3",
        ]),
        this.load.image("logo_inlogic", "assets/splash/logo_inlogic.png"),
        this.load.once("complete", () => {
          this.logoSequence();
        }),
        this.load.start())
      : this.startSplashLoading();
  },
  logoSequence: function () {
    this.logo = this.add
      .image(
        this.cameras.main.centerX,
        this.cameras.main.centerY,
        "logo_inlogic",
      )
      .setAlpha(0);
    this.time.delayedCall(150, () => {
      "running" === new window.AudioContext().state &&
        playSound(this, "inlogic_logo");
    });
    this.tweens.add({
      targets: this.logo,
      alpha: 1,
      duration: 750,
      ease: "Sine.easeOut",
    });
    this.tweens.add({
      targets: this.logo,
      alpha: 0,
      delay: 1250,
      duration: 750,
      ease: "Sine.easeIn",
      onComplete: () => {
        this.logo.destroy();
        this.startSplashLoading();
      },
    });
  },
  startSplashLoading: function () {
    this.load.image("tap_window", "assets/splash/tap_window.png");
    this.load.image("splash_horizontal", "assets/splash/splash_horizontal.png");
    this.load.image("splash_vertical", "assets/splash/splash_vertical.png");
    this.load.image("splash_logo", "assets/splash/splash_logo.png");
    this.load.image("loading", "assets/splash/loading.png");
    this.load.image("loading1", "assets/splash/loading1.png");
    this.load.once("complete", () => {
      inlHelper.game.onSplashLoaded();
      this.showSplash();
      this.loadAllAssets();
    });
    this.load.start();
  },
  showSplash: function () {
    this.imgSplash = this.add.image(0, 0, "splash_vertical");
    this.imgSplashLogo = this.add.image(0, 0, "splash_logo");
    this.layoutSplash(this.cameras.main.width, this.cameras.main.height);
  },
  layoutSplash: function (a, b) {
    if (this.imgSplash) {
      var e = a > b;
      this.imgSplash.setTexture(e ? "splash_horizontal" : "splash_vertical");
      this.imgSplash.setPosition(a / 2, b / 2);
      this.imgSplash.setScale(
        Math.max(a / this.imgSplash.width, b / this.imgSplash.height),
      );
      this.imgSplashLogo &&
        (e
          ? (this.imgSplashLogo.setScale(
              Math.min(
                (0.35 * a) / this.imgSplashLogo.width,
                (0.5 * b) / this.imgSplashLogo.height,
              ),
            ),
            this.imgSplashLogo.setPosition(0.26 * a, b / 2))
          : ((e = 0.5 * b),
            (b = this.getBottomAnchorY(b)),
            this.imgSplashLogo.setScale(
              Math.min(
                (0.7 * a) / this.imgSplashLogo.width,
                (0.7 * (b - e)) / this.imgSplashLogo.height,
              ),
            ),
            this.imgSplashLogo.setPosition(a / 2, (e + b) / 2)));
    }
  },
  loadAllAssets: function () {
    this.loadProgress = 0;
    this.barBg = this.add.image(0, 0, "loading");
    this.barFill = this.add.image(0, 0, "loading1");
    this.barMask = this.add.graphics();
    this.barFill.setMask(this.barMask.createGeometryMask());
    this.barMask.setVisible(!1);
    this.layoutUI(this.cameras.main.width, this.cameras.main.height);
    this.load.xml("lang_strings", "assets/dat/m.xml");
    this.load.atlas(
      "spritesheet",
      "assets/spritesheets/spritesheet.webp",
      "assets/spritesheets/spritesheet.json",
    );
    this.load.json("levels", "assets/levels/levels.json");
    this.load.json("yarn-palette", "assets/levels/yarn-palette.json");
    this.load.audio("booster_buy", [
      "assets/audio/booster_buy.ogg",
      "assets/audio/booster_buy.mp3",
    ]);
    this.load.audio("currency_count_in", [
      "assets/audio/currency_count_in.ogg",
      "assets/audio/currency_count_in.mp3",
    ]);
    this.load.audio("cylinder_locked", [
      "assets/audio/cylinder_locked.ogg",
      "assets/audio/cylinder_locked.mp3",
    ]);
    this.load.audio("incorrect_button", [
      "assets/audio/incorrect_button.ogg",
      "assets/audio/incorrect_button.mp3",
    ]);
    this.load.audio("loading_entry", [
      "assets/audio/loading_entry.ogg",
      "assets/audio/loading_entry.mp3",
    ]);
    this.load.audio("loop_decount", [
      "assets/audio/loop_decount.ogg",
      "assets/audio/loop_decount.mp3",
    ]);
    this.load.audio("loop_despawn", [
      "assets/audio/loop_despawn.ogg",
      "assets/audio/loop_despawn.mp3",
    ]);
    this.load.audio("loop_select", [
      "assets/audio/loop_select.ogg",
      "assets/audio/loop_select.mp3",
    ]);
    this.load.audio("music", "assets/audio/music.mp3");
    this.load.audio("navigation_back", [
      "assets/audio/navigation_back.ogg",
      "assets/audio/navigation_back.mp3",
    ]);
    this.load.audio("navigation_up", [
      "assets/audio/navigation_up.ogg",
      "assets/audio/navigation_up.mp3",
    ]);
    this.load.audio("result_lose", [
      "assets/audio/result_lose.ogg",
      "assets/audio/result_lose.mp3",
    ]);
    this.load.audio("result_win", [
      "assets/audio/result_win.ogg",
      "assets/audio/result_win.mp3",
    ]);
    this.load.audio("reward", [
      "assets/audio/reward.ogg",
      "assets/audio/reward.mp3",
    ]);
    this.load.plugin("rexsliderplugin", "../src/Libs/rexSliderPlugin.js", !0);
    this.load.bitmapFont(
      "gameFontBitmap",
      "assets/gameFont.png",
      "assets/gameFont.xml",
    );
    this.load.on(
      "progress",
      function (a) {
        this.loadProgress = a;
        this.updateMask(a);
      },
      this,
    );
    this.load.on(
      "complete",
      function () {
        languages = new Languages(this.game);
        loadLanguageSettings();
        GameData.Load();
        this._create();
        inlHelper.game.onGameLoaded();
      },
      this,
    );
    this.load.on("fileprogress", function (a) {});
    this.load.start();
  },
  updateMask: function (a) {
    this.barMask.clear();
    this.barMask.fillStyle(16777215);
    const b = this.barFill.displayWidth,
      e = this.barFill.displayHeight;
    this.barMask.fillRect(
      this.barFill.x - b / 2,
      this.barFill.y - e / 2,
      b * a,
      e,
    );
  },
  _create: function () {
    this.time.delayedCall(500, () => {
      this.barBg && this.barBg.setVisible(!1);
      this.barFill && this.barFill.setVisible(!1);
      this.tapText = this.make
        .text({
          x: 0,
          y: 0,
          text: STR("TAP_TO_PLAY"),
          style: { font: "50px GameFont", fill: "#ffffff" },
        })
        .setOrigin(0.5)
        .setDepth(1);
      updateTextToWidth(this.tapText, 400, 60);
      this.imgTapWindow = this.add.image(0, 0, "tap_window");
      this.startButton = this.add.rectangle(
        0,
        0,
        2 * MAX_WIDTH,
        2 * MAX_HEIGHT,
      );
      this.startButton
        .on("pointerdown", () => {
          "running" == new window.AudioContext().state &&
            playSound(this, "loading_entry");
          inlHelper.game.onEnteredGame();
          this.scene.start("SceneGame");
        })
        .setInteractive();
      this.layoutUI(this.cameras.main.width, this.cameras.main.height);
    });
  },
  layoutUI: function (a, b) {
    const e = this.getBottomAnchorY(b);
    var f = Math.min(a / 600, 1);
    this.barBg &&
      this.barFill &&
      (this.barBg.setPosition(a / 2, e).setScale(f),
      this.barFill.setPosition(a / 2, e).setScale(f),
      this.updateMask(this.loadProgress || 0));
    this.tapText &&
      ((f = Math.min(a / 800, 1)),
      this.tapText.setPosition(a / 2, e).setScale(f),
      this.imgTapWindow && this.imgTapWindow.setPosition(a / 2, e).setScale(f));
    this.startButton && this.startButton.setPosition(a / 2, b / 2);
  },
  getBottomAnchorY: function (a) {
    return a - Math.min(200, 0.2 * a);
  },
  create: function () {
    this.scale.on("resize", this.resize, this);
    this.events.once("shutdown", () => {
      this.scale.off("resize", this.resize, this);
    });
    this.scale.refresh();
  },
  resize: function (a) {
    var b = a.width;
    a = a.height;
    this.cameras.resize(b, a);
    this.logo?.setPosition(b / 2, a / 2);
    this.layoutSplash(b, a);
    this.layoutUI(b, a);
  },
});

src.register("scenes.ScenePreload", ScenePreload);
