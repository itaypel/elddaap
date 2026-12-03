"use client";

import { Landmark } from "lucide-react";
import { type Booking, type Settings } from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import { downloadCsv, incomeByMonth, nextPayout } from "@/lib/ops";
import { IncomeTable } from "@/components/income-table";
import { Badge, Button, Card, CardHeader, PageTitle, Stat } from "@/components/ui";

export function IncomeView({ bookings, settings, bank }: { bookings: Booking[]; settings: Settings; bank: Record<string, string> }) {
  const t = useT();
  const money = t.money;
  const rows = incomeByMonth(bookings, settings.commission, settings.payoutDay);
  const gross = rows.reduce((s, m) => s + m.gross, 0);
  const commission = rows.reduce((s, m) => s + m.commission, 0);
  const payout = nextPayout(rows, settings.payoutDay);
  return (
    <>
      <PageTitle
        title={t("הכנסות")}
        sub={t("ההעברות מגיעות לחשבון הבנק פעם בחודש, ב־{day} לחודש, על הזמנות שהושלמו.", { day: settings.payoutDay })}
        action={
          <Button
            variant="secondary"
            disabled={!rows.length}
            onClick={() =>
              downloadCsv("allplay-income.csv", [
                [t("חודש"), t("הזמנות שהושלמו"), t("ברוטו"), t("עמלה"), t("נטו")],
                ...rows.map((m) => [`${t.month(Number(m.month.slice(5, 7)) - 1)} ${m.month.slice(0, 4)}`, m.completed, m.gross, m.commission, m.net]),
              ])
            }
          >
            {t("הורדת דוח לרואה החשבון")}
          </Button>
        }
      />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={t("ברוטו מהזמנות שהושלמו")} value={money(gross)} />
        <Stat label={t("עמלת הפלטפורמה")} value={money(commission)} sub={t("{pct}% מהזמנות שהושלמו", { pct: Math.round(settings.commission * 100) })} />
        <Stat label={t("נטו אליכם")} value={money(gross - commission)} />
        <Stat highlight label={t("ההעברה הבאה")} value={payout ? money(payout.amount) : "—"} sub={payout ? t("ב־{date}", { date: payout.date }) : t("אין העברה מתוכננת")} />
      </div>
      <Card className="mt-4 p-5">
        <CardHeader title={t("לפי חודש")} />
        <IncomeTable rows={rows} payoutDay={settings.payoutDay} />
      </Card>
      <Card className="mt-4 flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-sunken">
            <Landmark aria-hidden className="size-5" />
          </span>
          <div>
            <p className="font-bold">{t("חשבון להעברות")}</p>
            <p className="text-sm text-muted">
              {bank.account
                ? t("{bank} · סניף {branch} · חשבון ‎••••{last}", { bank: bank.bank, branch: bank.branch, last: bank.account.slice(-4) })
                : t("עוד לא הוגדר חשבון בנק. פנו אלינו כדי להוסיף.")}
            </p>
          </div>
        </div>
        {bank.account ? <Badge tone="success">{t("הוגדר")}</Badge> : <Badge tone="warning">{t("חסר")}</Badge>}
      </Card>
    </>
  );
}
