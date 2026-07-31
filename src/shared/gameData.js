var GameData = function () {};
gameConfig.version = "1.0.0";
gameConfig.title = "Yarn Art Loop";
gameConfig.saveKey = "inl-yarn-art-loop";
GameData.BuildTitle = gameConfig.title;
GameData.BuildVersion = gameConfig.version;
GameData.ProfileName = gameConfig.saveKey;
GameData.BuildString = "07.07.2026 15:00";
GameData.BuildDebug = !1;
GameData.Copyright = "Inlogic Games 2026";
console.info(
  "%c %c   " +
    GameData.Copyright +
    " | " +
    GameData.BuildTitle +
    " " +
    GameData.BuildVersion +
    " | " +
    GameData.BuildString +
    "  %c ",
  "background:#353AFB",
  "background:#000080;color:#fff",
  "background:#353AFB",
);
var DataVersion = "",
  SoundVolume = 0.5,
  MusicVolume = 0.5,
  Language = 0,
  CurrentLevel = 1,
  Coins = 0,
  ChangedLanguage = !1,
  PowerUps = [0, 0, 0];
GameData.Reset = function () {
  DataVersion = gameConfig.version;
  MusicVolume = SoundVolume = 0.5;
  CurrentLevel = 1;
  Coins = 0;
  langFromURL || (Language = 2);
  ChangedLanguage = !1;
  PowerUps = [0, 0, 0];
};
GameData.Load = function () {
  GameData.Reset();
  var a = null;
  try {
    a = JSON.parse(localStorage.getItem(GameData.ProfileName));
  } catch (b) {}
  try {
    a.DataVersion !== DataVersion
      ? GameData.Save()
      : ((SoundVolume = a.SoundVolume),
        (MusicVolume = a.MusicVolume),
        (CurrentLevel = a.CurrentLevel),
        (Coins = a.Coins),
        (PowerUps = a.PowerUps),
        (ChangedLanguage = a.ChangedLanguage),
        langFromURL ||
          (ChangedLanguage
            ? ((Language = a.Language),
              (Languages.instance.language = LANGUAGES[Language - 1]))
            : (Language = LANGUAGES.indexOf(Languages.instance.language) + 1)));
  } catch (b) {
    GameData.Reset();
  }
};
GameData.Save = function () {
  var a = {};
  a.DataVersion = DataVersion;
  a.SoundVolume = SoundVolume;
  a.MusicVolume = MusicVolume;
  a.ChangedLanguage = ChangedLanguage;
  a.Language = Language;
  a.CurrentLevel = CurrentLevel;
  a.Coins = Coins;
  a.PowerUps = PowerUps;
  try {
    localStorage.setItem(GameData.ProfileName, JSON.stringify(a));
  } catch (b) {
    LOG(b);
  }
};

src.register("shared.GameData", GameData);
src.register("shared.gameState", {
  get DataVersion() {
    return DataVersion;
  },
  set DataVersion(value) {
    DataVersion = value;
  },
  get SoundVolume() {
    return SoundVolume;
  },
  set SoundVolume(value) {
    SoundVolume = value;
  },
  get MusicVolume() {
    return MusicVolume;
  },
  set MusicVolume(value) {
    MusicVolume = value;
  },
  get Language() {
    return Language;
  },
  set Language(value) {
    Language = value;
  },
  get CurrentLevel() {
    return CurrentLevel;
  },
  set CurrentLevel(value) {
    CurrentLevel = value;
  },
  get Coins() {
    return Coins;
  },
  set Coins(value) {
    Coins = value;
  },
  get ChangedLanguage() {
    return ChangedLanguage;
  },
  set ChangedLanguage(value) {
    ChangedLanguage = value;
  },
  get PowerUps() {
    return PowerUps;
  },
  set PowerUps(value) {
    PowerUps = value;
  },
});
