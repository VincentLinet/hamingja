import * as English from "./english";
import * as French from "./french";

const LOCALES = { english: English, french: French };

const FALLBACKS = { english: "french", french: "english" };

export const LANGUAGES = Object.keys(LOCALES);

export const load = (locale) => {
  const primary = LOCALES[locale] ?? LOCALES.english;
  const fallback = LOCALES[FALLBACKS[locale]] ?? LOCALES.french;
  return { ...fallback, ...primary };
};

export const themed = (locale, kind) => {
  const text = load(locale);
  const theme = text.Kinds[kind] ?? {};
  return { ...text, ...theme, Frame: { ...text.Frame, ...theme.Frame } };
};
