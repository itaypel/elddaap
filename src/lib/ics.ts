import { type Booking, addMinutes } from "./data";
import type { T } from "./i18n/translate";

/** Builds a calendar file for a booking, in the reader's language, and hands it to the browser to save. */
export function downloadIcs(b: Booking, t: T) {
  const d = b.date.replaceAll("-", "");
  const start = b.time.replace(":", "") + "00";
  const end = addMinutes(b.time, b.pkg.durationMin).replace(":", "") + "00";
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//AllPlay//${t.locale.toUpperCase()}`,
    "BEGIN:VEVENT",
    `UID:booking-${b.id}@allplay`,
    `DTSTART;TZID=Asia/Jerusalem:${d}T${start}`,
    `DTEND;TZID=Asia/Jerusalem:${d}T${end}`,
    `SUMMARY:${b.operator.name || t("הפעלה")} · ${t.maybe(b.eventType)}`,
    `LOCATION:${b.address || b.city}`,
    `DESCRIPTION:${t("הזמנה #{id}", { id: b.id })} · ${t("{n} ילדים", { n: b.kids })}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `allplay-${b.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
