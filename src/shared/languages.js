import { PlatformService } from "../sdk/PlatformService.js";

// --- External global state ---
let langFromURL = false;
let languages = null;

// --- Constants ---

/** Supported language codes using ISO 639-1 codes. */
const LANGUAGES = ["it", "en", "de", "ru", "fr", "es", "pt"];

/**
 * Languages class – Singleton.
 * Loads JSON language strings from the Phaser cache and stores them
 * in a translation lookup table.
 */
class Languages {
  /**
   * @param {Phaser.Scene} scene
   * The scene whose JSON cache contains the "lang_strings" resource.
   */
  constructor(scene) {
    if (Languages.instance) {
      return Languages.instance;
    }

    Languages.instance = this;

    this.language = "en";
    this.gameTextsLists = {};

    const json = scene.cache.json.get("lang_strings");

    if (!json || typeof json !== "object" || Array.isArray(json)) {
      console.error(
        'Languages: JSON resource "lang_strings" is missing or invalid.',
      );

      return;
    }

    for (const [key, translations] of Object.entries(json)) {
      if (
        !translations ||
        typeof translations !== "object" ||
        Array.isArray(translations)
      ) {
        console.warn(`Languages: Invalid translation entry for "${key}".`);
        continue;
      }

      this.gameTextsLists[key] = {};

      for (const lang of LANGUAGES) {
        const value = translations[lang];

        if (typeof value === "string") {
          // Convert escaped newline sequences into actual newlines.
          this.gameTextsLists[key][lang] = value.replace(/\\n/g, "\n");
        }
      }
    }
  }
}

Languages.instance = null;

// --- Translation Functions ---

/**
 * Retrieves a translated string for the active language.
 *
 * Falls back to English when the current language translation is missing.
 * Returns "NAN" when neither translation exists.
 *
 * @param {string} key - Translation identifier.
 * @returns {string} Translated text with its original letter casing.
 */
const Str = (key) => {
  const instance = Languages.instance;

  if (!instance) {
    console.warn(`STR(${key}) FAILED: Languages has not been initialized.`);
    return "NAN";
  }

  const entry = instance.gameTextsLists?.[key];

  if (!entry) {
    console.warn(`STR(${key}) MISSING!`);
    return "NAN";
  }

  const translation = entry[instance.language] ?? entry.en;

  if (translation === undefined) {
    console.warn(`STR(${key}) MISSING FOR "${instance.language}" AND ENGLISH!`);

    return "NAN";
  }

  return translation;
};

/**
 * Retrieves a translated string and converts it to uppercase.
 *
 * @param {string} key - Translation identifier.
 * @returns {string} Uppercase translated text.
 */
const STR = (key) => Str(key).toUpperCase();

/**
 * Checks whether a value is a supported language code.
 *
 * @param {unknown} language - Value to validate.
 * @returns {boolean}
 */
const isSupportedLanguage = (language) =>
  typeof language === "string" && LANGUAGES.includes(language.toLowerCase());

/**
 * Normalizes a language code.
 *
 * Examples:
 * - "en-US" becomes "en"
 * - "pt-BR" becomes "pt"
 * - "br" becomes "pt"
 *
 * @param {unknown} language - Language value to normalize.
 * @returns {string|null}
 */
const normalizeLanguage = (language) => {
  if (typeof language !== "string") {
    return null;
  }

  const normalized = language.trim().toLowerCase().replace("_", "-");
  const baseLanguage = normalized.split("-")[0];

  if (baseLanguage === "br") {
    return "pt";
  }

  return isSupportedLanguage(baseLanguage) ? baseLanguage : null;
};

/**
 * Detects and applies the user's preferred language.
 *
 * Priority:
 * 1. Forced language from helper
 * 2. URL parameter
 * 3. Browser language
 * 4. English fallback
 */
const loadLanguageSettings = async () => {
  const instance = Languages.instance;

  if (!instance) {
    console.warn(
      "loadLanguageSettings failed: Languages has not been initialized.",
    );

    return;
  }

  langFromURL = false;
  instance.language = "en";

  let sdkLang = null;
  try {
    sdkLang = await PlatformService.getLanguage();
  } catch (error) {
    console.warn("Could not read platform language", error);
  }

  const browserLang =
    sdkLang ||
    navigator.userLanguage ||
    navigator.language ||
    navigator.languages?.[0] ||
    "en";

  const detectedLanguage = normalizeLanguage(browserLang);

  if (detectedLanguage) {
    instance.language = detectedLanguage;
  }

  // Override using the URL language parameter.
  const urlLang = getUrlParameterByName("lang");
  const normalizedUrlLang = normalizeLanguage(urlLang);

  if (normalizedUrlLang) {
    langFromURL = true;
    instance.language = normalizedUrlLang;
  } else if (urlLang !== null) {
    console.warn(`Unsupported URL language: "${urlLang}".`);
  }

  // Override using the forced language from helper.
  if (typeof helper !== "undefined" && helper.game) {
    const forcedLanguage = helper.game.getForcedLanguage();
    const normalizedForcedLanguage = normalizeLanguage(forcedLanguage);

    if (normalizedForcedLanguage) {
      langFromURL = true;
      instance.language = normalizedForcedLanguage;
    } else if (forcedLanguage !== null) {
      console.warn(`Unsupported forced language: "${forcedLanguage}".`);
    }
  }

  // Preserve the existing 1-based numeric language index.
  Language = LANGUAGES.indexOf(instance.language) + 1;

  LOG(`systemLanguage = ${browserLang}`);
  LOG(`Languages.instance.language = ${instance.language}`);
};

// --- Registration with global `src` ---

src.register("shared.Languages", Languages);

src.register("shared.languageHelpers", {
  Str,
  STR,
  loadLanguageSettings,
});

src.expose({
  Languages,
  LANGUAGES,
  Str,
  STR,
  loadLanguageSettings,
});

// Expose accessors for global state.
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

// --- ES Module Exports ---

export {
  languages,
  langFromURL,
  Languages,
  LANGUAGES,
  Str,
  STR,
  loadLanguageSettings,
};
