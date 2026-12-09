import assert from "node:assert/strict";
import { test } from "node:test";
import "../src/core/src.js";
import { PlatformService } from "../src/shared/platformService.js";

globalThis.gameConfig = {};
globalThis.langFromURL = false;
globalThis.LANGUAGES = ["en"];
globalThis.Languages = { instance: { language: "en" } };
globalThis.LOG = () => {};

const { GameData } = await import("../src/shared/gameData.js");
const maxLevel = 1401;

async function loadWithLaunch(t, savedLevel, search = "", startParam, includeTelegram = true) {
  const saved = new Map([
    [GameData.ProfileName, {
      DataVersion: GameData.BuildVersion,
      CurrentLevel: savedLevel,
      Coins: 100,
      PowerUps: [0, 0, 0],
      ChangedLanguage: false,
    }],
  ]);
  const save = t.mock.method(PlatformService, "saveData", async (key, data) => {
    saved.set(key, structuredClone(data));
  });
  t.mock.method(PlatformService, "loadData", async (key) => saved.get(key) ?? null);
  globalThis.window = { location: { search } };
  if (includeTelegram) {
    window.Telegram = { WebApp: { initDataUnsafe: { start_param: startParam } } };
  }
  t.after(() => { delete globalThis.window; });

  await GameData.Load();
  await GameData.ApplyStartingLevel(maxLevel);
  return { saved, save };
}

test("a higher URL level is saved and restored on the next launch", async (t) => {
  const { saved, save } = await loadWithLaunch(t, 10, "?starting-level=250");
  assert.equal(globalThis.CurrentLevel, 250);
  assert.equal(saved.get(GameData.ProfileName).CurrentLevel, 250);
  assert.equal(save.mock.callCount(), 1);

  window.location.search = "";
  await GameData.Load();
  await GameData.ApplyStartingLevel(maxLevel);
  assert.equal(globalThis.CurrentLevel, 250);
  assert.equal(save.mock.callCount(), 1);
});

for (const savedLevel of [250, 300]) {
  test(`URL level 250 does not lower or resave level ${savedLevel}`, async (t) => {
    const { saved, save } = await loadWithLaunch(t, savedLevel, "?starting-level=250");
    assert.equal(globalThis.CurrentLevel, savedLevel);
    assert.equal(saved.get(GameData.ProfileName).CurrentLevel, savedLevel);
    assert.equal(save.mock.callCount(), 0);
  });
}

for (const value of ["0", "-1", "1.5", "250x", "", "1402", "999999999999999999999"]) {
  test(`invalid URL level ${JSON.stringify(value)} is ignored`, async (t) => {
    const { save } = await loadWithLaunch(t, 10, `?starting-level=${value}`);
    assert.equal(globalThis.CurrentLevel, 10);
    assert.equal(save.mock.callCount(), 0);
  });
}

test("the Telegram launch token still advances progress", async (t) => {
  const { saved, save } = await loadWithLaunch(t, 10, "", "tmp_init_level_0250");
  assert.equal(globalThis.CurrentLevel, 250);
  assert.equal(saved.get(GameData.ProfileName).CurrentLevel, 250);
  assert.equal(save.mock.callCount(), 1);
});

test("URL launch level works without a Telegram SDK", async (t) => {
  const { saved } = await loadWithLaunch(t, 10, "?starting-level=250", undefined, false);
  assert.equal(globalThis.CurrentLevel, 250);
  assert.equal(saved.get(GameData.ProfileName).CurrentLevel, 250);
});

test("the highest valid launch level wins when URL and Telegram both provide one", async (t) => {
  const { saved, save } = await loadWithLaunch(t, 10, "?starting-level=250", "tmp_init_level_300");
  assert.equal(globalThis.CurrentLevel, 300);
  assert.equal(saved.get(GameData.ProfileName).CurrentLevel, 300);
  assert.equal(save.mock.callCount(), 1);
});

test("a profile version reset keeps existing level progress", async (t) => {
  const { saved } = await loadWithLaunch(t, 300, "?starting-level=250");
  saved.get(GameData.ProfileName).DataVersion = "older";
  await GameData.Load();
  await GameData.ApplyStartingLevel(maxLevel);
  assert.equal(globalThis.CurrentLevel, 300);
  assert.equal(saved.get(GameData.ProfileName).CurrentLevel, 300);
});

test("a profile restore error does not let the URL lower saved progress", async (t) => {
  const { saved, save } = await loadWithLaunch(t, 300, "?starting-level=250");
  Languages.instance = null;
  t.after(() => { Languages.instance = { language: "en" }; });
  await GameData.Load();
  await GameData.ApplyStartingLevel(maxLevel);
  assert.equal(globalThis.CurrentLevel, 300);
  assert.equal(saved.get(GameData.ProfileName).CurrentLevel, 300);
  assert.equal(save.mock.callCount(), 0);
});
