/**
 * Languages Module
 * Handles multilingual text loading and translation via an XML file.
 * Uses a singleton pattern (Languages.instance) for the active language.
 * Provides functions to retrieve translated strings (Str and STR).
 * Determines initial language from browser settings, URL parameters, or forced language.
 *
 * @module shared/Languages
 */

// --- Imports / Dependencies ---
// Assumes globals: inlHelper, getUrlParameterByName, LOG, LANGUAGES (defined below)

// --- External global state ---
let langFromURL = false; // Whether language was forced via URL or inlHelper
let languages = null; // Backing variable for accessor (may be used elsewhere)

// --- Constants ---
/** Supported language codes (ISO 639-1) */
const LANGUAGES = ["it", "en", "de", "ru", "fr", "es", "pt"];

/**
 * Languages class – Singleton
 * Loads XML language strings from Phaser cache and stores them in a lookup table.
 */
class Languages {
  /**
   * @param {Phaser.Scene} scene - The scene that loads the XML (must have cache with 'lang_strings').
   */
  constructor(scene) {
    // Singleton enforcement
    if (Languages.instance) {
      return Languages.instance;
    }

    Languages.instance = this;
    this.language = "en"; // Default language
    this.gameTextsLists = []; // Lookup: key -> { languageCode: string }

    // Parse the XML from cache
    const xml = scene.cache.xml.get("lang_strings");
    const stringNodes = xml.getElementsByTagName("string");

    for (let i = 0; i < stringNodes.length; i++) {
      const node = stringNodes.item(i);
      const key = node.getAttribute("id");

      // Initialize the entry for this key if not exists
      if (!this.gameTextsLists[key]) {
        this.gameTextsLists[key] = {};
      }

      // For each supported language, extract text content if present
      for (const lang of LANGUAGES) {
        const langNodes = node.getElementsByTagName(lang);
        if (langNodes.length > 0) {
          // Replace escaped newline sequences with actual newlines
          const text = langNodes[0].textContent.replace(/\\n/g, "\n");
          this.gameTextsLists[key][lang] = text;
        }
      }
    }
  }
}

// Initialize the singleton instance as null (will be set by constructor)
Languages.instance = null;

// --- Translation Functions ---

/**
 * Retrieves a translated string for the current language.
 * If the key is not found, logs a warning and returns "NAN".
 *
 * @param {string} key - The string identifier (ID attribute in XML).
 * @returns {string} The translated text, with preserved case.
 */
const Str = (key) => {
  const instance = Languages.instance;
  const entry = instance?.gameTextsLists?.[key];
  const translation = entry?.[instance.language];

  if (translation === undefined) {
    console.warn(`STR(${key}) MISSING!`);
    return "NAN";
  }

  return translation;
};

/**
 * Retrieves a translated string and converts it to uppercase.
 * @param {string} key - The string identifier.
 * @returns {string} The translated text in uppercase.
 */
const STR = (key) => Str(key).toUpperCase();

/**
 * Detects the user's preferred language and sets the active language accordingly.
 * Priority: forced language (inlHelper) > URL parameter > browser language.
 * Updates the global `Language` (numeric index) and `langFromURL` flag.
 */
const loadLanguageSettings = () => {
  // Default to English
  Languages.instance.language = "en";

  // Try to detect from browser
  const browserLang = navigator.userLanguage || navigator.language;
  for (const lang of LANGUAGES) {
    if (
      browserLang.startsWith(lang) ||
      (lang === "pt" && browserLang.startsWith("br"))
    ) {
      Languages.instance.language = lang;
      break;
    }
  }

  // Override via URL parameter
  const urlLang = getUrlParameterByName("lang");
  if (urlLang !== null) {
    langFromURL = true;
    Languages.instance.language = urlLang;
  }

  // Override via forced language from inlHelper (if available)
  if (typeof inlHelper !== "undefined" && inlHelper.game) {
    const forced = inlHelper.game.getForcedLanguage();
    if (forced !== null) {
      langFromURL = true;
      Languages.instance.language = forced;
    }
  }

  // Update the global Language numeric index (1-based)
  Language = LANGUAGES.indexOf(Languages.instance.language) + 1;

  // Logging
  LOG(`systemLanguage = ${browserLang}`);
  LOG(`Languages.instance.language = ${Languages.instance.language}`);
};

// --- Registration with global `src` ---
src.register("shared.Languages", Languages);
src.register("shared.languageHelpers", { Str, STR, loadLanguageSettings });

src.expose({ Languages, LANGUAGES, Str, STR, loadLanguageSettings });

// Expose accessors for global state (langFromURL, languages)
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

// ES Module Exports
export {
  languages,
  langFromURL,
  Languages,
  LANGUAGES,
  Str,
  STR,
  loadLanguageSettings,
};
