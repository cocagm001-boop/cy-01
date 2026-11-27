import assert from "node:assert/strict";
import { test } from "node:test";
import "../src/core/src.js";
import { PlatformService } from "../src/shared/platformService.js";
import { GameSdkIntegration } from "../src/shared/gameSdkIntegration.js";

globalThis.GameContainer = class {};
// Only class definitions are loaded; these tests never construct Phaser UI.
globalThis.Phaser = {
  GameObjects: { RenderTexture: class {} },
  Utils: { Objects: {} },
};
const { ContainerGameOver } = await import(
  "../src/features/results/containerGameOver.js"
);
const { ContainerKeepPlaying } = await import(
  "../src/features/modals/containerKeepPlaying.js"
);

function setup(t, platform) {
  const descriptor = Object.getOwnPropertyDescriptor(PlatformService, "platformName");
  Object.defineProperty(PlatformService, "platformName", { get: () => platform });
  t.after(() => Object.defineProperty(PlatformService, "platformName", descriptor));
  t.mock.method(PlatformService, "isInterstitialAvailable", () => true);
  t.mock.method(PlatformService, "isRewardAdAvailable", () => true);
  let now = 0;
  t.mock.method(Date, "now", () => now);
  const interstitial = t.mock.method(PlatformService, "showInterstitial", (options) => {
    options.onOpened?.();
    options.onClosed?.();
    return Promise.resolve(true);
  });
  const rewarded = t.mock.method(PlatformService, "showRewarded", (options) => {
    options.onOpened?.();
    options.onRewarded?.();
    options.onClosed?.();
    return Promise.resolve(true);
  });
  const game = new GameSdkIntegration();
  // Flush deferred failures deterministically without browser globals or timers.
  const failures = [];
  t.mock.method(game, "deferAdFailure", (options, error) => {
    failures.push(() => options.onFailed?.(error));
  });
  return {
    game,
    interstitial,
    rewarded,
    at: (value) => { now = value; },
    flush: () => { failures.splice(0).forEach((callback) => callback()); },
  };
}

test("GamePix only requests an interstitial from Game Over No Thanks", (t) => {
  const { game, interstitial, flush } = setup(t, "gamepix");
  for (const placement of [
    "initial_loading", "preload_home_menu", "preload_play", "settings_close",
    "keep_playing_close", "other", undefined,
  ]) {
    const failed = t.mock.fn();
    assert.equal(game.showInterstitialAd({ placement, onFailed: failed }), false);
    assert.equal(failed.mock.callCount(), 0);
    flush();
    assert.equal(failed.mock.calls[0].arguments[0].code, "placement_disabled");
  }
  assert.equal(interstitial.mock.callCount(), 0);
  assert.equal(game.showInterstitialAd({ placement: "game_over_close" }), true);
  assert.equal(interstitial.mock.callCount(), 1);
});

for (const [platform, interval] of [
  ["gamepix", 180000], ["yandex", 60000], ["demo", 60000], ["unknown", 60000],
]) {
  test(`${platform} enforces its interval between opened interstitials`, (t) => {
    const { game, interstitial, at, flush } = setup(t, platform);
    const options = { placement: "game_over_close" };
    assert.equal(game.showInterstitialAd(options), true);
    at(interval - 1);
    const failed = t.mock.fn();
    assert.equal(game.showInterstitialAd({ ...options, onFailed: failed }), false);
    flush();
    assert.equal(failed.mock.calls[0].arguments[0].code, "ad_cooldown");
    assert.equal(interstitial.mock.callCount(), 1);
    at(interval);
    assert.equal(game.showInterstitialAd(options), true);
    assert.equal(interstitial.mock.callCount(), 2);
    assert.equal(game.showInterstitialAd(options), false);
  });
}

test("other platforms retain all interstitial placements", (t) => {
  const { game, interstitial, at } = setup(t, "yandex");
  const placements = [
    "initial_loading", "preload_home_menu", "preload_play", "settings_close",
    "keep_playing_close", "game_over_close",
  ];
  placements.forEach((placement, index) => {
    at(index * 60000);
    assert.equal(game.showInterstitialAd({ placement }), true);
  });
  assert.equal(interstitial.mock.callCount(), placements.length);
});

test("requests that fail before opening do not start the cooldown", (t) => {
  const { game, interstitial } = setup(t, "gamepix");
  interstitial.mock.mockImplementationOnce((options) => {
    options.onFailed(new Error("No ad available"));
    return Promise.resolve(false);
  });
  const failed = t.mock.fn();
  const options = { placement: "game_over_close", onFailed: failed };
  game.showInterstitialAd(options);
  assert.equal(failed.mock.callCount(), 1);
  assert.equal(game.isFullscreenAdActive(), false);
  assert.equal(game.showInterstitialAd(options), true);
  assert.equal(interstitial.mock.callCount(), 2);
});

test("rewarded ads bypass placement and interval rules and do not reset the interval", (t) => {
  const { game, rewarded, at } = setup(t, "gamepix");
  const interstitialOptions = { placement: "game_over_close" };
  game.showInterstitialAd(interstitialOptions);
  at(179999);
  for (const placement of ["revive", "game_over_multiplier", "shop"]) {
    const reward = t.mock.fn();
    const closed = t.mock.fn();
    assert.equal(game.showRewardedAd({ placement, onRewarded: reward, onClosed: closed }), true);
    assert.equal(reward.mock.callCount(), 1);
    assert.equal(closed.mock.callCount(), 1);
  }
  assert.equal(rewarded.mock.callCount(), 3);
  assert.equal(game.showInterstitialAd(interstitialOptions), false);
  at(180000);
  assert.equal(game.showInterstitialAd(interstitialOptions), true);
});

test("Game Over and keep-playing actions use distinct placements and continue when skipped", (t) => {
  const { game, interstitial, at, flush } = setup(t, "gamepix");
  t.mock.method(PlatformGame, "showInterstitialAd", (options) => game.showInterstitialAd(options));
  const gameOver = Object.create(ContainerGameOver.prototype);
  const keepPlaying = Object.create(ContainerKeepPlaying.prototype);
  gameOver.clickedNoThanks = t.mock.fn();
  keepPlaying.hideContaienrAfterAd = t.mock.fn();

  keepPlaying.clickedNoThanks();
  flush();
  assert.equal(interstitial.mock.callCount(), 0);
  assert.equal(keepPlaying.hideContaienrAfterAd.mock.callCount(), 1);

  // No ad opens on the keep-playing action; the eligible Game Over click can show it.
  globalThis.SceneGame = { instance: { onGamePauseAD() {} } };
  t.after(() => { delete globalThis.SceneGame; });
  gameOver.onClickNoTanksAction();
  assert.equal(interstitial.mock.callCount(), 1);
  assert.equal(gameOver.clickedNoThanks.mock.callCount(), 1);
  at(179999);
  gameOver.onClickNoTanksAction();
  flush();
  assert.equal(interstitial.mock.callCount(), 1);
  assert.equal(gameOver.clickedNoThanks.mock.callCount(), 2);
});
