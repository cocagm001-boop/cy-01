let langFromURL = !1;
let languages = null;
class Languages {
  constructor(a) {
    if (null != Languages.instance) return Languages.instance;
    Languages.instance = this;
    Languages.instance.language = "en";
    this.xml = this.gameTextsParsed = null;
    this.gameTextsLists = [];
    a = a.cache.xml.get("lang_strings").getElementsByTagName("string");
    for (let b = 0; b < a.length; b++) {
      null == this.gameTextsLists[a.item(b).getAttribute("id")] &&
        (this.gameTextsLists[a.item(b).getAttribute("id")] = []);
      for (let e = 0; e < LANGUAGES.length; e++)
        0 < a.item(b).getElementsByTagName(LANGUAGES[e]).length &&
          (this.gameTextsLists[a.item(b).getAttribute("id")][LANGUAGES[e]] = a
            .item(b)
            .getElementsByTagName(LANGUAGES[e])[0]
            .textContent.replace(/\\n/g, "\n"));
    }
  }
}
const LANGUAGES = "it en de ru fr es pt".split(" ");
Languages.instance = null;
const Str = (a) => {
  return void 0 == Languages.instance.gameTextsLists[a] ||
    void 0 == Languages.instance.gameTextsLists[a][Languages.instance.language]
      ? (console.warn("STR(" + a + ") MISSING!"), "NAN")
    : Languages.instance.gameTextsLists[a][
        Languages.instance.language
      ].replaceAll("\\n", "\n");
};
const STR = (a) => {
  return Str(a).toUpperCase();
};
const loadLanguageSettings = () => {
  Languages.instance.language = "en";
  const a = navigator.userLanguage || navigator.language;
  0 === a.indexOf("fr") && (Languages.instance.language = "fr");
  0 === a.indexOf("it") && (Languages.instance.language = "it");
  0 === a.indexOf("de") && (Languages.instance.language = "de");
  0 === a.indexOf("es") && (Languages.instance.language = "es");
  0 === a.indexOf("pt") && (Languages.instance.language = "pt");
  0 === a.indexOf("br") && (Languages.instance.language = "pt");
  0 === a.indexOf("ru") && (Languages.instance.language = "ru");
  let b = getUrlParameterByName("lang");
  null !== b && ((langFromURL = !0), (Languages.instance.language = b));
  b = inlHelper.game.getForcedLanguage();
  null !== b && ((langFromURL = !0), (Languages.instance.language = b));
  Language = LANGUAGES.indexOf(Languages.instance.language) + 1;
  LOG("systemLanguage = " + a);
  LOG("Languages.instance.language = " + Languages.instance.language);
};

src.register("shared.Languages", Languages);
src.register("shared.languageHelpers", { Str, STR, loadLanguageSettings });
src.expose({ Languages, LANGUAGES, Str, STR, loadLanguageSettings });
src.exposeAccessors({
  languages: {
    configurable: true,
    get: () => languages,
    set: (value) => {
      languages = value;
    },
  },
  langFromURL: {
    configurable: true,
    get: () => langFromURL,
    set: (value) => {
      langFromURL = value;
    },
  },
});

export { languages, langFromURL, Languages, LANGUAGES, Str, STR, loadLanguageSettings };
