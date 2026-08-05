import Phaser from "phaser";

globalThis.Phaser = Phaser;

const loadGame = async () => {
  await import("./core/src.js");
  await import("./platform/platform-config.js");
  await import("./platform/game-platform-helper.js");
  await import("./platform/platform-services.js");
  await import("./sdk/PlatformService.js");
  await import("./shared/domHelpers.js");
  await import("./shared/audioManager.js");
  await import("./shared/tweenHelpers.js");
  await import("./shared/gameData.js");
  await import("./shared/gameSettings.js");
  await import("./shared/languages.js");
  const { initializeGameSdkIntegration } =
    await import("./sdk/gameSdkIntegration.js");
  await initializeGameSdkIntegration();
  await import("./ui/gameImage.js");
  await import("./ui/gameText.js");
  await import("./ui/decoratedGameText.js");
  await import("./ui/gameButton.js");
  await import("./ui/gameContainer.js");
  await import("./features/hud/containerBalanceUI.js");
  await import("./features/gameplay/yarnBall.js");
  await import("./features/gameplay/containerGrid.js");
  await import("./features/gameplay/containerGame.js");
  await import("./features/results/containerGameOver.js");
  await import("./features/modals/containerKeepPlaying.js");
  await import("./features/modals/containerOutOfSpace.js");
  await import("./features/powerups/containerPowerUps.js");
  await import("./features/settings/containerSettings.js");
  await import("./features/settings/volumeSettings.js");
  await import("./features/shop/containerShop.js");
  await import("./features/hud/containerTopUI.js");
  await import("./features/results/containerWellDone.js");
  await import("./scenes/sceneGame.js");
  await import("./scenes/sceneMenu.js");
  await import("./scenes/scenePreload.js");
  await import("./game.js");
};

loadGame().catch((error) => {
  console.error("Game bootstrap failed", error);
});
