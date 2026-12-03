import "server-only";
import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, type Locale, defaultLocale, fromAcceptLanguage, isLocale } from "./config";
import { getTranslator } from "./translate";

/** The visitor's language: their saved choice, else their browser's, else Hebrew. */
export async function getLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  return fromAcceptLanguage((await headers()).get("accept-language")) ?? defaultLocale;
}

export async function getT() {
  return getTranslator(await getLocale());
}
