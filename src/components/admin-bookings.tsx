"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { type Booking, type BookingStatus, type Settings, statusMeta } from "@/lib/data";
import { downloadCsv, incomeByMonth } from "@/lib/ops";
import { BookingsTable } from "./bookings-table";
import { IncomeTable } from "./income-table";
import { Button, Card, CardHeader, Input, Select } from "./ui";
import { useT } from "@/lib/i18n/client";

/** Every booking on the platform, searchable, with the one bookings export (also the accountant's file). */
export function AdminBookings({ bookings, commission }: { bookings: Booking[]; commission: number }) {
  const t = useT();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | BookingStatus>("");

  const filtered = bookings
    .filter((b) => !status || b.status === status)
    .filter((b) => {
      if (!q.trim()) return true;
      const hay = `${b.id} ${b.customerName} ${b.operator.name} ${b.city}`.toLowerCase();
      return hay.includes(q.trim().toLowerCase().replace("#", ""));
    })
    .sort((a, b) => b.id - a.id);

  return (
    <Card className="p-5">
      <CardHeader
        title={t("כל ההזמנות")}
        sub={filtered.length === bookings.length ? t("{n} הזמנות", { n: bookings.length }) : t("{a} מתוך {b} הזמנות", { a: filtered.length, b: bookings.length })}
        action={
          <Button
            variant="secondary"
            size="sm"
            disabled={!filtered.length}
            onClick={() =>
              downloadCsv("allplay-bookings.csv", [
                [t("הזמנה"), t("לקוח"), t("מפעיל"), t("תאריך"), t("שעה"), t("סכום"), t("שולם"), t("עמלה"), t("סטטוס")],
                ...filtered.map((b) => [b.id, b.customerName, b.operator.name, b.date, b.time, b.total, b.paid, Math.round(b.total * commission), t(statusMeta[b.status].label)]),
              ])
            }
          >
            {t("ייצוא CSV")}
          </Button>
        }
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <div className="relative min-w-56 flex-1">
          <Search aria-hidden className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted" />
          <Input aria-label={t("חיפוש הזמנה")} type="search" placeholder={t("מספר הזמנה, לקוח או מפעיל")} value={q} onChange={(e) => setQ(e.target.value)} className="ps-9" />
        </div>
        <Select aria-label={t("סינון לפי סטטוס")} value={status} onChange={(e) => setStatus(e.target.value as BookingStatus | "")} className="min-w-40">
          <option value="">{t("כל הסטטוסים")}</option>
          {(Object.keys(statusMeta) as BookingStatus[]).map((s) => (
            <option key={s} value={s}>
              {t(statusMeta[s].label)}
            </option>
          ))}
        </Select>
      </div>
      <div className="mt-3">
        <BookingsTable caption={t("כל ההזמנות")} bookings={filtered} commission={commission} cols={["id", "customer", "operator", "when", "amount", "commission", "payment", "status"]} />
      </div>
    </Card>
  );
}

/** Platform commission and operator payouts by month. */
export function AdminCommissions({ bookings, settings }: { bookings: Booking[]; settings: Settings }) {
  const t = useT();
  const rows = incomeByMonth(bookings, settings.commission, settings.payoutDay);
  return (
    <Card className="p-5">
      <CardHeader
        title={t("עמלות והעברות לפי חודש")}
        sub={t("עמלה של {pct}% על הזמנות שהושלמו. ההעברה למפעילים ב־{day} לחודש שאחרי.", { pct: Math.round(settings.commission * 100), day: settings.payoutDay })}
        action={
          <Button
            variant="secondary"
            size="sm"
            disabled={!rows.length}
            onClick={() =>
              downloadCsv("allplay-commissions.csv", [
                [t("חודש"), t("הזמנות שהושלמו"), t("ברוטו"), t("עמלה"), t("נטו למפעילים"), t("העברה")],
                ...rows.map((m) => [`${t.month(Number(m.month.slice(5, 7)) - 1)} ${m.month.slice(0, 4)}`, m.completed, m.gross, m.commission, m.net, t(m.transfer === "done" ? "הועבר" : "מתוכנן")]),
              ])
            }
          >
            {t("ייצוא CSV")}
          </Button>
        }
      />
      <IncomeTable rows={rows} payoutDay={settings.payoutDay} audience="admin" />
    </Card>
  );
}
