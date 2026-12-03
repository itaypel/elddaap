"use client";

import { createContext, useContext } from "react";
import { LOCALE_COOKIE, type Locale, defaultLocale } from "./config";
import { getTranslator } from "./translate";

const LocaleContext = createContext<Locale>(defaultLocale);

export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);
export const useT = () => getTranslator(useContext(LocaleContext));

/**
 * Saves the choice for a year and reloads, so text and direction always change together.
 * (A soft router refresh could leave the page flipped but untranslated while it waited on the server.)
 */
export function switchLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  window.location.reload();
}
