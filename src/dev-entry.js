import Phaser from "phaser";

globalThis.Phaser = Phaser;

const loadGame = async () => {
  const { default: RexSliderPlugin } = await import(
    "phaser3-rex-plugins/plugins/slider-plugin.js"
  );

  globalThis.RexSliderPlugin = RexSliderPlugin;

  await import("./core/src.js");
  await import("./core/screenfull.js");
  await import("./inlogic/inlogicConfig.js");
  await import("./inlogic/adHelper.js");
  await import("./inlogic/inlogicHelper.js");
  await import("./inlogic/inlRewardAds.js");
  await import("./inlogic/inlUtilities.js");
  await import("./inlogic/inlAdsense.js");
  await import("./inlogic/inlEvents.js");
  await import("./inlogic/inlogicRuntime.js");
  await import("./shared/domHelpers.js");
  await import("./shared/audioManager.js");
  await import("./shared/tweenHelpers.js");
  await import("./shared/gameData.js");
  await import("./shared/gameSettings.js");
  await import("./shared/languages.js");
  await import("./ui/gameImage.js");
  await import("./ui/gameText.js");
  await import("./ui/decoratedGameText.js");
  await import("./ui/gameButton.js");
  await import("./ui/gameContainer.js");
  await import("./features/gameplay/yarnBall.js");
  await import("./features/gameplay/containerGrid.js");
  await import("./features/gameplay/containerGame.js");
  await import("./features/results/containerGameOver.js");
  await import("./features/modals/containerKeepPlaying.js");
  await import("./features/modals/containerOutOfSpace.js");
  await import("./features/powerups/containerPowerUps.js");
  await import("./features/settings/containerSettings.js");
  await import("./features/settings/volumeSettings.js");
  await import("./features/hud/containerTopUI.js");
  await import("./features/results/containerWellDone.js");
  await import("./scenes/sceneGame.js");
  await import("./scenes/scenePreload.js");
  await import("./game.js");
};

loadGame();
