"use client";

import Link from "next/link";
import { useState } from "react";
import { type Booking, type Settings, todayIso } from "@/lib/data";
import type { AdminOperator } from "@/lib/db";
import { hoursLeft, insuranceSoon } from "@/lib/ops";
import { useT } from "@/lib/i18n/client";
import { BookingsTable } from "@/components/bookings-table";
import { Card, CardHeader, PageTitle, Select, Stat, buttonClass, cx } from "@/components/ui";

const pct = (n: number) => `${Math.round(n * 100)}%`;
const prevMonth = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
};

export function OverviewView({ bookings, operators, settings, leadsCount }: { bookings: Booking[]; operators: AdminOperator[]; settings: Settings; leadsCount: number }) {
  const t = useT();
  const money = t.money;
  const monthLabel = (ym: string) => `${t.month(Number(ym.slice(5, 7)) - 1)} ${ym.slice(0, 4)}`;
  const thisMonth = todayIso().slice(0, 7);
  const months = [thisMonth, prevMonth(thisMonth), prevMonth(prevMonth(thisMonth))];
  const [period, setPeriod] = useState(thisMonth);

  const inMonth = (ym: string) => bookings.filter((b) => b.date.startsWith(ym));
  const stats = (ym: string) => {
    const list = inMonth(ym);
    const completed = list.filter((b) => b.status === "completed");
    const live = list.filter((b) => b.status !== "cancelled" && b.status !== "declined");
    const decided = list.filter((b) => b.status !== "pending" && b.status !== "cancelled");
    const approved = decided.filter((b) => b.status !== "declined");
    return {
      completed: completed.length,
      volume: live.reduce((s, b) => s + b.total, 0),
      commission: Math.round(completed.reduce((s, b) => s + b.total, 0) * settings.commission),
      approval: decided.length ? approved.length / decided.length : null,
      cancelled: list.filter((b) => b.status === "cancelled").length,
      total: list.length,
    };
  };
  const s = stats(period);
  const prev = stats(prevMonth(period));
  const growth = prev.completed ? Math.round(((s.completed - prev.completed) / prev.completed) * 100) : null;
  const active = operators.filter((o) => o.status === "active");
  const newOps = active.filter((o) => o.createdAt.startsWith(period)).length;

  const pendingOps = operators.filter((o) => o.status === "pending");
  const overdue = bookings.filter((b) => b.status === "pending" && hoursLeft(b, settings.replyHours) === 0);
  const insurance = active.filter((o) => insuranceSoon(o.insuranceUntil));
  const attention = [
    pendingOps.length > 0 && {
      dot: "bg-accent",
      text: pendingOps.length === 1 ? t("פרופיל אחד של מפעיל חדש מחכה לאישור") : t("{n} פרופילים של מפעילים חדשים מחכים לאישור", { n: pendingOps.length }),
      href: "/admin/approvals",
      cta: t("לאישורים"),
    },
    overdue.length > 0 && {
      dot: "bg-danger",
      text: overdue.length === 1 ? t("בקשה #{id} לא נענתה {h} שעות", { id: overdue[0].id, h: settings.replyHours }) : t("{n} בקשות לא נענו {h} שעות", { n: overdue.length, h: settings.replyHours }),
      href: "/admin/bookings",
      cta: t("להזמנות"),
    },
    insurance.length > 0 && {
      dot: "bg-[#e8a20c]",
      text: insurance.length === 1 ? t("ל{name} פג תוקף הביטוח או שיפוג בעוד פחות מ־30 יום", { name: insurance[0].name }) : t("ל־{n} מפעילים פג תוקף הביטוח או שיפוג בעוד פחות מ־30 יום", { n: insurance.length }),
      href: "/admin/people",
      cta: t("למפעילים"),
    },
    leadsCount > 0 && { dot: "bg-[#e8a20c]", text: t("{n} פניות ממוסדות מחכות להצעות מחיר", { n: leadsCount }), href: "/admin/people?view=leads", cta: t("לפניות") },
  ].filter(Boolean) as { dot: string; text: string; href: string; cta: string }[];

  const recent = [...bookings].sort((a, b) => b.id - a.id).slice(0, 5);

  return (
    <>
      <PageTitle
        title={t("סקירה")}
        action={
          <label className="flex items-center gap-2 text-sm text-muted">
            {t("תקופה")}
            <Select value={period} onChange={(e) => setPeriod(e.target.value)} className="min-w-40">
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </Select>
          </label>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat
          label={t("הזמנות שהושלמו")}
          value={s.completed}
          sub={growth === null ? t("אין נתונים לחודש הקודם") : t("{pct}% מהחודש הקודם", { pct: `${growth >= 0 ? "+" : ""}${growth}` })}
          subTone={growth !== null && growth >= 0 ? "success" : "muted"}
        />
        <Stat label={t("היקף הזמנות")} value={money(s.volume)} sub={t("כולל מע״מ, בלי ביטולים")} />
        <Stat label={t("עמלות לפלטפורמה")} value={money(s.commission)} sub={t("{pct}% מהזמנות שהושלמו", { pct: Math.round(settings.commission * 100) })} />
        <Stat label={t("שיעור אישור מפעילים")} value={s.approval === null ? "—" : pct(s.approval)} sub={t("מתוך בקשות שקיבלו תשובה")} />
        <Stat label={t("מפעילים פעילים")} value={active.length} sub={newOps ? t("{n} חדשים בחודש הזה", { n: newOps }) : t("אין חדשים בחודש הזה")} subTone={newOps ? "success" : "muted"} />
        <Stat label={t("שיעור ביטולים")} value={s.total ? pct(s.cancelled / s.total) : "—"} sub={t("{a} מתוך {b} הזמנות", { a: s.cancelled, b: s.total })} />
      </div>

      <Card className="mt-4 p-5">
        <CardHeader title={t("דורש טיפול")} />
        {attention.length === 0 ? (
          <p className="mt-3 text-[15px] text-muted">{t("הכול מטופל. אין משהו שמחכה לכם כרגע.")}</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {attention.map((a) => (
              <li key={a.text} className="flex items-center justify-between gap-4 py-3">
                <p className="flex items-center gap-3 text-[15px]">
                  <span aria-hidden className={cx("size-2.5 shrink-0 rounded-full", a.dot)} />
                  {a.text}
                </p>
                <Link href={a.href} className={buttonClass("secondary", "sm", "shrink-0")}>
                  {a.cta}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-4 p-5">
        <CardHeader
          title={t("הזמנות אחרונות")}
          action={
            <Link href="/admin/bookings" className="flex min-h-11 items-center text-sm font-semibold text-accent-ink hover:underline">
              {t("לכל ההזמנות")}
            </Link>
          }
        />
        <div className="mt-2">
          <BookingsTable caption={t("הזמנות אחרונות")} bookings={recent} commission={settings.commission} cols={["id", "customer", "operator", "when", "amount", "status"]} />
        </div>
      </Card>
    </>
  );
}
