class GameData {}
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
  `%c %c   ${GameData.Copyright} | ${GameData.BuildTitle} ${GameData.BuildVersion} | ${GameData.BuildString}  %c `,
  "background:#353AFB",
  "background:#000080;color:#fff",
  "background:#353AFB",
);
let DataVersion = "",
  SoundVolume = 0.5,
  MusicVolume = 0.5,
  Language = 0,
  CurrentLevel = 1,
  Coins = 0,
  ChangedLanguage = !1,
  PowerUps = [0, 0, 0];
GameData.Reset = () => {
  DataVersion = gameConfig.version;
  MusicVolume = SoundVolume = 0.5;
  CurrentLevel = 1;
  Coins = 0;
  langFromURL || (Language = 2);
  ChangedLanguage = !1;
  PowerUps = [0, 0, 0];
};
GameData.Load = () => {
  GameData.Reset();
  let a = null;
  try {
    a = JSON.parse(localStorage.getItem(GameData.ProfileName));
  } catch (b) {
    LOG(b);
  }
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
GameData.Save = () => {
  const a = {
    DataVersion,
    SoundVolume,
    MusicVolume,
    ChangedLanguage,
    Language,
    CurrentLevel,
    Coins,
    PowerUps,
  };
  try {
    localStorage.setItem(GameData.ProfileName, JSON.stringify(a));
  } catch (b) {
    LOG(b);
  }
};

src.register("shared.GameData", GameData);
const gameState = {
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
};

src.register("shared.gameState", gameState);
src.expose({ GameData });
src.exposeAccessors({
  DataVersion: {
    configurable: true,
    get: () => DataVersion,
    set: (value) => {
      DataVersion = value;
    },
  },
  SoundVolume: {
    configurable: true,
    get: () => SoundVolume,
    set: (value) => {
      SoundVolume = value;
    },
  },
  MusicVolume: {
    configurable: true,
    get: () => MusicVolume,
    set: (value) => {
      MusicVolume = value;
    },
  },
  Language: {
    configurable: true,
    get: () => Language,
    set: (value) => {
      Language = value;
    },
  },
  CurrentLevel: {
    configurable: true,
    get: () => CurrentLevel,
    set: (value) => {
      CurrentLevel = value;
    },
  },
  Coins: {
    configurable: true,
    get: () => Coins,
    set: (value) => {
      Coins = value;
    },
  },
  ChangedLanguage: {
    configurable: true,
    get: () => ChangedLanguage,
    set: (value) => {
      ChangedLanguage = value;
    },
  },
  PowerUps: {
    configurable: true,
    get: () => PowerUps,
    set: (value) => {
      PowerUps = value;
    },
  },
});

export {
  GameData,
  DataVersion,
  SoundVolume,
  MusicVolume,
  Language,
  CurrentLevel,
  Coins,
  ChangedLanguage,
  PowerUps,
  gameState,
};
