"use client";

import { createContext, useContext } from "react";
import { LOCALE_COOKIE, type Locale, defaultLocale, dirOf } from "./config";
import { getTranslator } from "./translate";

const LocaleContext = createContext<Locale>(defaultLocale);

export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);
export const useT = () => getTranslator(useContext(LocaleContext));

/** Saves the choice for a year and flips the document direction right away; the caller refreshes. */
export function saveLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = locale;
  document.documentElement.dir = dirOf(locale);
}
