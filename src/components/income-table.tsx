"use client";

import { useT } from "@/lib/i18n/client";
import type { IncomeRow } from "@/lib/ops";
import { Badge } from "./ui";

/** Completed bookings by month. The operator reads "net to you"; the admin reads "net to operators". */
export function IncomeTable({ rows, payoutDay, audience = "operator" }: { rows: IncomeRow[]; payoutDay: number; audience?: "operator" | "admin" }) {
  const t = useT();
  const money = t.money;
  if (!rows.length)
    return (
      <p className="mt-3 text-[15px] text-muted">
        {t(audience === "operator" ? "עוד אין הזמנות שהושלמו. ההכנסות יופיעו כאן אחרי האירוע הראשון." : "עוד אין הזמנות שהושלמו בפלטפורמה.")}
      </p>
    );
  const net = audience === "operator" ? "נטו אליכם" : "נטו למפעילים";
  return (
    <div className="-mx-5 mt-3 overflow-x-auto px-5">
      <table className="w-full min-w-[560px] border-collapse text-[15px]">
        <caption className="sr-only">{t("הכנסות לפי חודש")}</caption>
        <thead>
          <tr className="border-b border-line text-[13px] text-muted">
            {["חודש", "הזמנות שהושלמו", "ברוטו", "עמלת הפלטפורמה", net, "העברה"].map((h) => (
              <th key={h} scope="col" className="px-3 py-2.5 text-start font-medium first:ps-0">
                {t(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.month} className="border-b border-line last:border-0">
              <th scope="row" className="py-3 text-start font-bold">
                {t.month(Number(m.month.slice(5, 7)) - 1)} {m.month.slice(0, 4)}
              </th>
              <td className="px-3 tabular">{m.completed}</td>
              <td className="px-3 tabular">{money(m.gross)}</td>
              <td className="px-3 text-muted tabular">{money(m.commission)}</td>
              <td className="px-3 font-bold tabular">{money(m.net)}</td>
              <td className="px-3">{m.transfer === "done" ? <Badge tone="success">{t("הועבר")}</Badge> : <Badge tone="warning">{t("יועבר ב־{date}", { date: `${payoutDay}.${(Number(m.month.slice(5, 7)) % 12) + 1}` })}</Badge>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
