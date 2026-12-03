/* Locale settings shared by server and client code. */

export const locales = ["he", "en", "ru"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "he";
export const LOCALE_COOKIE = "lang";

export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (locales as readonly string[]).includes(v);
export const dirOf = (l: Locale) => (l === "he" ? "rtl" : "ltr");

/** Each language named in itself, as a switcher should show it. */
export const localeNames: Record<Locale, string> = { he: "עברית", en: "English", ru: "Русский" };
export const localeShort: Record<Locale, string> = { he: "עב", en: "EN", ru: "RU" };

/** Picks the best supported language from an Accept-Language header. */
export function fromAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null;
  const tags = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { tag } of tags) {
    const base = tag.split("-")[0];
    if (base === "iw") return "he";
    if (isLocale(base)) return base;
  }
  return null;
}
