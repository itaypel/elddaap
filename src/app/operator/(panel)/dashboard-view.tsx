"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Navigation } from "lucide-react";
import { type Booking, type Operator, type Settings, todayIso } from "@/lib/data";
import { greeting, hoursLeft } from "@/lib/ops";
import { useT } from "@/lib/i18n/client";
import { completeBooking } from "@/app/actions";
import { useAction } from "@/components/use-action";
import { Button, Card, CardHeader, PageTitle, Stat, buttonClass } from "@/components/ui";

const noopSubscribe = () => () => {};

/**
 * A summary, not a second copy of the other pages: each figure links to the
 * page that owns it, and only what needs a decision today is listed in full.
 */
export function DashboardView({ op, bookings, settings }: { op: Operator; bookings: Booking[]; settings: Settings }) {
  const t = useT();
  const { money, shortDate, weekday } = t;
  const hello = t(useSyncExternalStore(noopSubscribe, greeting, () => "שלום"));
  const [run, pending] = useAction();

  const today = todayIso();
  const month = today.slice(0, 7);
  const monthName = t.month(Number(month.slice(5, 7)) - 1);
  const open = bookings.filter((b) => b.status === "pending");
  const thisMonth = bookings.filter((b) => b.date.startsWith(month));
  const monthBooked = thisMonth.filter((b) => b.status === "confirmed" || b.status === "awaiting_payment" || b.status === "completed");
  const monthAwaiting = thisMonth.filter((b) => b.status === "awaiting_payment").length;
  const monthNet = Math.round(monthBooked.reduce((s, b) => s + b.total, 0) * (1 - settings.commission));
  const upcoming = bookings.filter((b) => b.status === "confirmed" && b.date >= today).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).slice(0, 4);
  const toComplete = bookings.filter((b) => b.status === "confirmed" && b.date < today).sort((a, b) => a.date.localeCompare(b.date));
  const unanswered = op.reviews.filter((r) => !r.reply).length;
  const left = open.map((b) => hoursLeft(b, settings.replyHours));
  const late = left.filter((h) => h === 0).length;
  const soonest = left.filter((h) => h > 0).length ? Math.min(...left.filter((h) => h > 0)) : null;
  const requestsSub = late
    ? late === 1
      ? t("אחת באיחור, כדאי לענות עכשיו")
      : t("{n} באיחור, כדאי לענות עכשיו", { n: late })
    : soonest !== null
      ? t("הקרובה פגה בעוד {n} שעות", { n: soonest })
      : t("אין בקשות שמחכות לכם");

  return (
    <>
      <PageTitle title={`${hello}, ${op.name}`} />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat highlight href="/operator/requests" label={t("בקשות חדשות")} value={open.length} sub={requestsSub} />
        <Stat label={t("הזמנות ב{month}", { month: monthName })} value={monthBooked.length} sub={monthAwaiting ? t("עוד {n} ממתינות לתשלום", { n: monthAwaiting }) : t("כולן שולמו")} />
        <Stat href="/operator/income" label={t("הכנסה נטו ב{month}", { month: monthName })} value={money(monthNet)} sub={t("אחרי עמלה של {pct}%", { pct: Math.round(settings.commission * 100) })} />
        <Stat href="/operator/reviews" label={t("דירוג ממוצע")} value={op.rating ? op.rating.toFixed(1) : "—"} sub={t("{n} ביקורות מאומתות", { n: op.reviewsCount })} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_360px] lg:items-start">
        <Card className="p-5">
          <CardHeader
            title={t("האירועים הקרובים")}
            action={
              <Link href="/operator/calendar" className="flex min-h-11 items-center text-sm font-semibold text-accent-ink hover:underline">
                {t("ליומן")}
              </Link>
            }
          />
          <ul className="mt-2 divide-y divide-line">
            {upcoming.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-4 py-3">
                <div className="grid w-14 shrink-0 place-items-center rounded-xl bg-sunken py-2 text-center">
                  <span className="text-[12px] text-muted">{weekday(b.date)}</span>
                  <span className="text-lg leading-tight font-extrabold tabular">{shortDate(b.date)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">
                    {b.time} · {t.maybe(b.eventType)} · {b.customerName}
                  </p>
                  <p className="text-sm text-muted">
                    {b.city} · {b.pkg.name} · {t("{n} ילדים", { n: b.kids })}
                  </p>
                </div>
                <a
                  href={`https://waze.com/ul?q=${encodeURIComponent(b.address || b.city)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 items-center gap-1.5 rounded-xl border border-line-strong px-3 text-sm font-semibold hover:bg-sunken"
                >
                  <Navigation aria-hidden className="size-4" />
                  {t("ניווט")}
                </a>
              </li>
            ))}
            {upcoming.length === 0 && <li className="py-6 text-center text-muted">{t("אין אירועים מאושרים בקרוב")}</li>}
          </ul>
        </Card>

        <Card className="p-5">
          <CardHeader title={t("דורש טיפול")} />
          {toComplete.length === 0 && unanswered === 0 ? (
            <p className="mt-3 text-[15px] text-muted">{t("הכול מטופל. אין משהו שמחכה לכם כרגע.")}</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {toComplete.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{b.customerName}</p>
                    <p className="text-[13px] text-muted">
                      {t.maybe(b.eventType)} · {weekday(b.date)} {shortDate(b.date)} · {t("התקיים")}
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" className="shrink-0" disabled={pending} onClick={() => run(() => completeBooking(b.id), { success: t("#{id} סומנה כהושלמה. הלקוח יתבקש לדרג.", { id: b.id }) })}>
                    {t("סימון כהושלמה")}
                  </Button>
                </li>
              ))}
              {unanswered > 0 && (
                <li className="flex items-center justify-between gap-3 py-3">
                  <p className="text-[15px]">{unanswered === 1 ? t("ביקורת אחת מחכה לתגובה שלכם") : t("{n} ביקורות מחכות לתגובה שלכם", { n: unanswered })}</p>
                  <Link href="/operator/reviews" className={buttonClass("secondary", "sm", "shrink-0")}>
                    {t("לדירוגים")}
                  </Link>
                </li>
              )}
            </ul>
          )}
          {toComplete.length > 0 && <p className="mt-2 text-[13px] leading-relaxed text-muted">{t("סימון כהושלמה מאפשר ללקוח לדרג ומכניס את התשלום להעברה הקרובה.")}</p>}
        </Card>
      </div>
    </>
  );
}
