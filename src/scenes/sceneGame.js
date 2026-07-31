const GAME_GRID_OFFSET = 120;
let GAME_COLUMN_OFFSET = 120;
class SceneGame extends Phaser.Scene {
  constructor() {
    super({ key: "SceneGame" });
    SceneGame.instance = this;
  }
  create() {
    this.PAUSED = !1;
    inlHelper.game.pauseGame = this.onGamePauseAD;
    inlHelper.game.resumeGame = this.onGameResumeAD;
    inlHelper.game.setInput = (b) => {
      game.input.enabled = b;
    };
    inlHelper.game.setMute = (b) => {
      SceneGame.instance.sound.mute = b;
      PLAYING_MUSIC && PLAYING_MUSIC.setMute(b);
    };
    inlHelper.game.isTutorialDone = () => {
      return CurrentLevel > TUTORIAL_LEVEL_GAMEPLAY;
    };
    this.game.events.addListener(
      Phaser.Core.Events.FOCUS,
      this.onGameResume,
      this,
    );
    this.game.events.addListener(
      Phaser.Core.Events.VISIBLE,
      this.onGameResume,
      this,
    );
    this.game.events.addListener(
      Phaser.Core.Events.HIDDEN,
      this.onGamePause,
      this,
    );
    this.game.events.addListener(
      Phaser.Core.Events.BLUR,
      this.onGamePause,
      this,
    );
    this.ACTIVE_GAME_TEXTS = [];
    this.gamePaused = !1;
    this.anims.create({
      key: "string_anim",
      frames: [
        { key: "spritesheet", frame: "string1" },
        { key: "spritesheet", frame: "string2" },
        { key: "spritesheet", frame: "string3" },
        { key: "spritesheet", frame: "string2" },
      ],
      frameRate: 12,
      repeat: -1,
    });
    let a = this.cache.json.get("yarn-palette");
    this.containerGame = new ContainerGame(this, a);
    this.containerPowerUps = new ContainerPowerUps(this);
    this.containerTopUI = new ContainerTopUI(this);
    this.darkOverlay = this.add
      .rectangle(0, 0, MAX_WIDTH, MAX_HEIGHT, "0x00000C", 0.9)
      .setInteractive()
      .setOrigin(0)
      .setAlpha(0);
    this.containerGameOver = new ContainerGameOver(this).setVisible(!1);
    this.containerOutOfSpace = new ContainerOutOfSpace(this).setVisible(!1);
    this.containerWellDone = new ContainerWellDone(this).setVisible(!1);
    this.containerKeepPlaying = new ContainerKeepPlaying(this).setVisible(!1);
    this.textLevelStart = new DecoratedGameText(
      this,
      0,
      0,
      "LEVEL 1",
      {
        strokeUp: "#5a72ff",
        strokeDown: "#00009b",
        strokeBg: "#2e5bff",
        strokeText: "#0f0c89",
        text: "#fdfdfd",
      },
      !1,
    ).setAlpha(0);
    this.rewardPowerUp = this.rewardNewCoins = -1;
    this.tabPickAny = new GameImage(this, 0, 0, "select_tab", 0.86).setAlpha(0);
    this.textPickAny = new GameText(this, 0, 0, "PICK_ANY", 375, 32, "#fdfdfd")
      .setShadow(2, 2, "#000", 2)
      .setAlpha(0);
    this.containerSettings = new ContainerSettings(this).setVisible(!1);
    this.coins = [];
    for (a = 0; 12 > a; a++)
      this.coins.push(new GameImage(this, 0, 0, "coin").setVisible(!1));
    this.powerUps = [];
    this.powerUps.push(new GameImage(this, 0, 0, "booster_1").setVisible(!1));
    this.powerUps.push(new GameImage(this, 0, 0, "booster_2").setVisible(!1));
    this.powerUps.push(new GameImage(this, 0, 0, "booster_3").setVisible(!1));
    this.scale.on("resize", this.resize, this);
    this.scale.refresh();
    this.levelsData = this.cache.json.get("levels");
    playMusic(this, "music");
    this.loadLevel(!0);
  }
  setSettingsVisibility(a) {
    this.tweenDarkOverlay(a);
    a
      ? ((this.gamePaused = !0),
        this.containerSettings.showContainer(),
        this.containerGame.pauseYarnSounds())
      : ((this.gamePaused = !1), this.containerSettings.hideContainer());
  }
  setGameOverVisibility(a) {
    a
      ? this.containerGameOver.showContainer()
      : this.containerGameOver.hideContainer();
  }
  tweenDarkOverlay(a) {
    this.darkOverlayTween?.stop();
    this.darkOverlayTween = AlphaTween(this, this.darkOverlay, a ? 1 : 0, 245);
  }
  updateLanguage() {
    for (let a = this.ACTIVE_GAME_TEXTS.length - 1; 0 <= a; a--)
      "undefined" === typeof this.ACTIVE_GAME_TEXTS[a].scene
        ? (this.ACTIVE_GAME_TEXTS[a].destroy(),
          (this.ACTIVE_GAME_TEXTS[a] = null),
          this.ACTIVE_GAME_TEXTS.splice(
            this.ACTIVE_GAME_TEXTS.indexOf(this.ACTIVE_GAME_TEXTS[a]),
            1,
          ))
        : this.ACTIVE_GAME_TEXTS[a].translatableText &&
          this.ACTIVE_GAME_TEXTS[a].updateLanguage();
    this.containerTopUI.updateLevelNumber();
    this.updatePowerups();
    inlHelper.rewardAds.active ||
      this.containerKeepPlaying.buttonPlayOn.texts[0].setText(
        STR("PLAY_ON") + " " + REVIVE_PRICE,
      );
  }
  scrollGameToGrid() {
    this.containerGame.isPickAnyActive = !1;
    const a = this.scale.height / 2 - GAME_GRID_OFFSET;
    this.containerGame.scrolledDown = !1;
    this.tweens.add({
      targets: this.containerGame,
      y: a,
      duration: 500,
      ease: "Cubic.easeInOut",
    });
    AlphaTween(this, [this.textPickAny, this.tabPickAny], 0, 250);
    this.tweens.add({
      targets: this.containerPowerUps,
      y: MAX_HEIGHT + 15,
      duration: 500,
      ease: "Cubic.easeInOut",
      onComplete: () => {
        this.containerPowerUps.setInteractivity(!0);
      },
    });
  }
  scrollGameToColumns(a) {
    let b = 0;
    this.containerGame.spawnColumns.forEach((f) => {
      f.length > b && (b = f.length);
    });
    GAME_COLUMN_OFFSET = 120 + 85 * Math.max(1, b - 2);
    const e = this.scale.height / 2 - GAME_COLUMN_OFFSET;
    this.containerGame.scrolledDown = !0;
    this.tweens.add({
      targets: this.containerGame,
      y: e,
      duration: 500,
      ease: "Cubic.easeInOut",
      onComplete: () => {
        AlphaTween(this, [this.textPickAny, this.tabPickAny], 1, 250);
        a.call(this.containerGame);
      },
    });
    this.containerPowerUps.setInteractivity(!1);
    this.tweens.add({
      targets: this.containerPowerUps,
      y: MAX_HEIGHT + 150,
      duration: 500,
      ease: "Cubic.easeInOut",
    });
  }
  updateCoins() {
    this.containerTopUI.updateCoins();
    this.containerKeepPlaying.updateCoins();
    this.updatePowerups();
    inlHelper.game.setScore(Coins);
  }
  updatePowerups() {
    this.containerPowerUps.updateNumbers();
  }
  rewardSequence(a, b) {
    if (-1 !== a) {
      const e = a - Coins,
        f = Math.min(Math.ceil(e / 8), 12),
        h = Math.floor(e / f);
      for (let n = 0; n < f; n++) {
        const r = this.coins[n];
        r.setPosition(this.cameras.main.centerX, this.cameras.main.centerY);
        r.setVisible(!0);
        r.setScale(0.5);
        this.tweens.add({
          targets: [r],
          x: this.containerTopUI.iconCoins.getWorldTransformMatrix().tx,
          y: this.containerTopUI.iconCoins.getWorldTransformMatrix().ty,
          duration: 400,
          delay: 40 * n,
          ease: "Quad.In",
          onComplete: () => {
            r.setVisible(!1);
            n === f - 1
              ? ((Coins = a), GameData.Save(), this.onGameStart())
              : (Coins += h);
            playSound(this, "currency_count_in");
            this.updateCoins();
          },
        });
      }
    }
    -1 !== b &&
      (this.powerUps[b].setPosition(
        this.cameras.main.centerX,
        this.cameras.main.centerY,
      ),
      this.powerUps[b].setVisible(!0),
      this.powerUps[b].setScale(1),
      this.tweens.add({
        targets: this.powerUps[b],
        x: this.containerPowerUps.powerUps[b].getWorldTransformMatrix().tx,
        y: this.containerPowerUps.powerUps[b].getWorldTransformMatrix().ty,
        duration: 500,
        delay: 50,
        ease: "Quad.In",
        onComplete: () => {
          this.powerUps[b].setVisible(!1);
          PowerUps[b]++;
          this.updatePowerups();
          GameData.Save();
        },
      }));
  }
  revive() {
    this.revived++;
    this.gamePaused = !1;
    this.containerGame.reviveGameplay();
    this.containerKeepPlaying.hideContainer();
    this.tweenDarkOverlay(!1);
  }
  loadLevel(a = !1) {
    let b = CurrentLevel - 1;
    const e = this.levelsData.length;
    b >= e && (b = 499 < e ? 499 + ((b - 499) % (e - 499)) : b % e);
    const f = this.levelsData[b];
    f || console.error(`Critical: Level data missing at index ${b}.`);
    a
      ? (this.containerGame.loadLevel(f),
        this.containerTopUI.updateLevelNumber(),
        this.startGameAnimation())
      : this.containerGameOver.hideContainer(() => {
          this.containerGame.loadLevel(f);
          this.containerTopUI.updateLevelNumber();
          this.startGameAnimation();
        }, this);
  }
  startGameAnimation() {
    this.textLevelStart.setText(STR("LEVEL") + CurrentLevel);
    this.tweenDarkOverlay(!0);
    AlphaTween(
      this,
      this.textLevelStart,
      1,
      250,
      () => {
        this.time.delayedCall(500, () => {
          this.tweenDarkOverlay(!1);
          AlphaTween(
            this,
            this.textLevelStart,
            0,
            250,
            () => {
              if (-1 !== this.rewardNewCoins || -1 !== this.rewardPowerUp)
                this.rewardSequence(this.rewardNewCoins, this.rewardPowerUp);
              else this.onGameStart();
            },
            this,
          );
        });
      },
      this,
    );
  }
  onGameStart() {
    this.gamePaused = !1;
    this.revived = 0;
    this.rewardPowerUp = this.rewardNewCoins = -1;
    1 === CurrentLevel &&
      ((this.containerGame.TUTORIAL_STEP = 1),
      this.containerGame.tutorialStep(this.containerGame.TUTORIAL_STEP));
    inlHelper.game.setLevel(CurrentLevel);
    inlHelper.game.onGameStart(!1);
  }
  gameOver(a) {
    this.gamePaused = !0;
    this.containerGame.pauseYarnSounds();
    this.containerGame.hideYarnStrings();
    inlHelper.game.onGameOver(a ? GAMEOVER_BY_WIN : GAMEOVER_BY_LOSE);
    this.scrollGameToGrid();
    this.tweenDarkOverlay(!0);
    a
      ? (playSound(this, "result_win"),
        CurrentLevel++,
        GameData.Save(),
        this.containerWellDone.updateBar(),
        this.containerWellDone.showContainer(() => {
          this.containerWellDone.barAnimation(() => {
            this.containerWellDone.hideContainer(() => {
              this.containerGameOver.updateGameOver(a);
              this.setGameOverVisibility(!0);
            });
          }, this);
        }, this))
      : (playSound(this, "result_lose"),
        this.containerOutOfSpace.showContainer(() => {
          this.time.delayedCall(500, () => {
            this.containerOutOfSpace.hideContainer(() => {
              3 > this.revived
                ? (this.containerKeepPlaying.showContainer(),
                  this.containerKeepPlaying.textNoThanks.setInteractive(),
                  this.containerKeepPlaying.buttonPlayOn.unlock())
                : (this.containerGameOver.updateGameOver(!1),
                  this.setGameOverVisibility(!0));
            });
          });
        }, this));
  }
  updateSoundVolume() {
    this.containerGame?.updateYarnVolume();
  }
  resize(a) {
    this.containerGame.scrolledDown
      ? this.containerGame.setPosition(
          a.width / 2,
          a.height / 2 - GAME_COLUMN_OFFSET,
        )
      : this.containerGame.setPosition(
          a.width / 2,
          a.height / 2 - GAME_GRID_OFFSET,
        );
    this.containerGame.setScale(Math.min(a.width / 578, 0.95));
    this.containerTopUI.setPosition(a.width / 2, 0);
    this.containerTopUI.resize(a);
    this.containerPowerUps.setPosition(a.width / 2, a.height + 15);
    this.containerPowerUps.resize(a);
    this.containerSettings.setBaseScale(Math.min(a.width / 550, 1));
    this.containerSettings.setPosition(a.width / 2, a.height / 2);
    this.containerSettings.defaultY = a.height / 2;
    this.containerGameOver.setPosition(a.width / 2, a.height / 2);
    this.containerGameOver.resize(a);
    this.containerGameOver.defaultY = a.height / 2;
    this.containerOutOfSpace.setPosition(a.width / 2, a.height / 2);
    this.containerWellDone.setPosition(a.width / 2, a.height / 2);
    this.containerKeepPlaying.setPosition(a.width / 2, a.height / 2);
    this.containerKeepPlaying.resize(a);
    this.textLevelStart.setPosition(a.width / 2, a.height / 2);
    this.textPickAny.setPosition(a.width / 2, a.height / 2 - 356);
    this.tabPickAny.setPosition(a.width / 2, a.height / 2 - 350);
  }
  resumeGameplay() {
    this.tweens.resumeAll();
    this.time.timeScale = 1;
  }
  pauseGameplay() {
    this.tweens.pauseAll();
    this.time.timeScale = 0;
  }
  onGameResume() {
    setTimeout(() => {
      LOG("SceneGame.onGameResume");
      SceneGame.instance.PAUSED &&
        ((SceneGame.instance.PAUSED = !1),
        SceneGame.instance.resumeGameplay(),
        resumeMusic(),
        resumeAudioContext());
    }, 250);
  }
  onGamePause() {
    LOG("SceneGame.onGamePause");
    SceneGame.instance.PAUSED ||
      (this.containerGameOver.visible ||
        this.containerKeepPlaying.visible ||
        this.containerOutOfSpace.visible ||
        this.containerWellDone.visible ||
        this.containerSettings.visible ||
        this.setSettingsVisibility(!0),
      (SceneGame.instance.PAUSED = !0),
      SceneGame.instance.pauseGameplay(),
      pauseMusic());
  }
  onGamePauseAD() {
    LOG("SceneGame.onGamePauseAD");
    SceneGame.instance.PAUSED = !0;
    SceneGame.instance.pauseGameplay();
    pauseMusic();
  }
  onGameResumeAD() {
    setTimeout(() => {
      LOG("SceneGame.onGameResumeAD");
      SceneGame.instance.PAUSED = !1;
      SceneGame.instance.resumeGameplay();
      resumeMusic();
      resumeAudioContext();
    }, 250);
  }
}

src.register("scenes.SceneGame", SceneGame);
src.expose({ GAME_GRID_OFFSET, SceneGame });
src.exposeAccessors({
  GAME_COLUMN_OFFSET: {
    configurable: true,
    get: () => GAME_COLUMN_OFFSET,
    set: (value) => {
      GAME_COLUMN_OFFSET = value;
    },
  },
});

export { GAME_GRID_OFFSET, GAME_COLUMN_OFFSET, SceneGame };
