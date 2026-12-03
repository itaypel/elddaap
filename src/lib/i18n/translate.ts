import { type Locale, dirOf } from "./config";
import type { Entry, Vars } from "./types";
import { messages } from "./msgs";

/**
 * Gettext-style translation: the Hebrew text is the key, so Hebrew renders as written and any
 * missing English or Russian entry falls back to Hebrew instead of a blank or a key name.
 * Placeholders look like {name}.
 */

const HEB_PREFIX = /(^|[\s(])([למבוהש])\{(\w+)\}/g;

function fill(text: string, vars: Vars | undefined, locale: Locale) {
  if (!vars) return text;
  let out = text;
  // Hebrew: a prefix letter glued to a Latin or numeric value takes a maqaf (ל־Water Battle).
  if (locale === "he")
    out = out.replace(HEB_PREFIX, (m, lead: string, p: string, k: string) => (k in vars && /^[A-Za-z0-9"']/.test(String(vars[k])) ? `${lead}${p}־{${k}}` : m));
  return out.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

const run = (e: Entry, vars: Vars | undefined, locale: Locale) => (typeof e === "function" ? e(vars ?? {}) : fill(e, vars, locale));

const weekdays: Record<Locale, string[]> = {
  he: ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ru: ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"],
};
const weekdaysShort: Record<Locale, string[]> = {
  he: ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
};
const months: Record<Locale, string[]> = {
  he: ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ru: ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"],
};
const intlTag: Record<Locale, string> = { he: "he-IL", en: "en-IL", ru: "ru-RU" };

/*
  Notifications are written in Hebrew by database functions (supabase/migrations, public.notify calls).
  Each pattern below mirrors one of those templates so English and Russian readers see them translated;
  the second item is the message key, whose placeholders take the pattern's groups in order.
*/
const noticePatterns: [RegExp, string][] = [
  [/^בקשה חדשה מ־?(.+) ל־([\d.]+)$/, "בקשה חדשה מ{name} ל־{date}"],
  [/^הבקשה נשלחה ל־?(.+)\. תשובה תוך 24 שעות\.$/, "הבקשה נשלחה ל{name}. תשובה תוך 24 שעות."],
  [/^התשלום התקבל\. (.+) שמורים לכם ל־([\d.]+)$/, "התשלום התקבל. {name} שמורים לכם ל־{date}"],
  [/^(.+) אישר את הבקשה ל־([\d.]+)$/, "{name} אישר את הבקשה ל־{date}"],
  [/^(.+) לא פנויים במועד\. יש עוד מפעילים פנויים\.$/, "{name} לא פנויים במועד. יש עוד מפעילים פנויים."],
  [/^(.+) הציע מועד חלופי: ([\d.]+) ב־([\d:]+)$/, "{name} הציע מועד חלופי: {date} ב־{time}"],
  [/^(.+) אישר\/ה את המועד החלופי$/, "{name} אישר/ה את המועד החלופי"],
  [/^(.+) ביטל\/ה את הבקשה #(\d+)$/, "{name} ביטל/ה את הבקשה #{id}"],
  [/^(.+) שילמ\/ה מקדמה להזמנה #(\d+)$/, "{name} שילמ/ה מקדמה להזמנה #{id}"],
  [/^איך היה עם (.+)\? נשמח לדירוג שלכם$/, "איך היה עם {name}? נשמח לדירוג שלכם"],
  [/^ביקורת חדשה: (\d+) \/ 5$/, "ביקורת חדשה: {score} / 5"],
  [/^הפרופיל של (.+) אושר ועלה לאתר$/, "הפרופיל של {name} אושר ועלה לאתר"],
];

const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export function makeT(locale: Locale) {
  const nf = new Intl.NumberFormat(intlTag[locale], { maximumFractionDigits: 0 });
  const idx = locale === "en" ? 0 : locale === "ru" ? 1 : 2;

  const t = (key: string, vars?: Vars): string => {
    const pair = messages[key];
    const e = pair?.[idx];
    if (e === undefined) return fill(key, vars, locale);
    return run(e, vars, locale);
  };

  const fullDate = (iso: string) => {
    const d = parse(iso);
    return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  };
  const weekday = (iso: string) => weekdays[locale][parse(iso).getDay()];

  const api = Object.assign(t, {
    locale,
    dir: dirOf(locale),
    /** Translates a value that may or may not be a known Hebrew key (category, region, event type). */
    maybe: (s: string | null | undefined) => (s ? t(s) : ""),
    num: (n: number) => nf.format(n),
    money: (n: number) => (locale === "en" ? `₪${nf.format(n)}` : `${nf.format(n)} ₪`),
    weekday,
    weekdayShort: (i: number) => weekdaysShort[locale][i],
    weekdayName: (i: number) => weekdays[locale][i],
    month: (i: number) => months[locale][i],
    fullDate,
    shortDate: (iso: string) => {
      const d = parse(iso);
      return `${d.getDate()}.${d.getMonth() + 1}`;
    },
    dayLabel: (iso: string) => `${locale === "en" ? weekday(iso) : locale === "ru" ? weekday(iso).replace(/^./, (c) => c.toUpperCase()) : weekday(iso)}, ${fullDate(iso)}`,
    /** "MM/YYYY" (review dates) → "March 2026"; anything else passes through. */
    monthYear: (label: string) => {
      const m = /^(\d{2})\/(\d{4})$/.exec(label);
      if (!m) return label;
      const name = months[locale][Number(m[1]) - 1];
      return `${locale === "ru" ? name.replace(/^./, (c) => c.toUpperCase()) : name} ${m[2]}`;
    },
    /** An operator's service regions: their own wording in Hebrew, built from the region list otherwise. */
    regions: (op: { regions: string[]; regionLabel: string }) => (locale === "he" && op.regionLabel ? op.regionLabel : op.regions.map((r) => t(r)).join(", ")),
    /** A notification text from the database, translated when it matches a known template. */
    notice: (text: string) => {
      if (locale === "he") return text;
      for (const [re, key] of noticePatterns) {
        const m = re.exec(text);
        if (m) {
          const names = [...key.matchAll(/\{(\w+)\}/g)].map((x) => x[1]);
          return t(key, Object.fromEntries(names.map((n, i) => [n, m[i + 1]])));
        }
      }
      return t(text);
    },
    /** "2 hours ago" and friends, for notifications. */
    ago: (iso: string) => {
      const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
      const h = Math.round(mins / 60);
      const d = Math.round(h / 24);
      if (mins < 2) return t("עכשיו");
      if (mins < 60) return t("לפני {n} דקות", { n: mins });
      if (h < 24) return h === 1 ? t("לפני שעה") : t("לפני {n} שעות", { n: h });
      if (d === 1) return t("אתמול");
      if (d < 7) return t("לפני {n} ימים", { n: d });
      const dt = new Date(iso);
      return `${dt.getDate()}.${dt.getMonth() + 1}`;
    },
    duration: (min: number) => {
      if (locale === "he") {
        if (min < 60) return `${min} דקות`;
        if (min === 60) return "שעה";
        if (min === 90) return "90 דקות";
        if (min === 120) return "שעתיים";
        if (min % 60 === 0) return `${min / 60} שעות`;
        return `${min} דקות`;
      }
      if (min % 60 === 0 && min >= 60) {
        const h = min / 60;
        return locale === "en" ? `${h} ${h === 1 ? "hour" : "hours"}` : `${h} ${h === 1 ? "час" : h < 5 ? "часа" : "часов"}`;
      }
      return locale === "en" ? `${min} min` : `${min} мин`;
    },
  });
  return Object.assign(api, {
    /** An operator's activity length: their own wording in Hebrew, the shortest package otherwise. */
    opDuration: (op: { durationLabel: string; minDuration: number }) =>
      locale === "he" && op.durationLabel ? op.durationLabel : op.minDuration ? api.duration(op.minDuration) : "",
  });
}

export type T = ReturnType<typeof makeT>;

const cache = new Map<Locale, T>();
export const getTranslator = (locale: Locale) => {
  let t = cache.get(locale);
  if (!t) cache.set(locale, (t = makeT(locale)));
  return t;
};
