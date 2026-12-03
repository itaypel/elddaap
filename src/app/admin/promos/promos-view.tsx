"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Sheet } from "@/components/sheet";
import { Badge, Button, Card, CardHeader, Field, Input, PageTitle, SampleBadge } from "@/components/ui";
import { useT } from "@/lib/i18n/client";

// Promotion slots and coupons have no tables yet; these rows illustrate the workflow.
export function PromosView() {
  const t = useT();
  const toast = useStore((s) => s.toast);
  const [couponOpen, setCouponOpen] = useState(false);
  const [coupons, setCoupons] = useState([
    { code: "HANUKA50", desc: "50 ₪ הנחה על הזמנה ראשונה", used: "נוצלו 38 מתוך 200 · עד 12.12" },
    { code: "SCHOOL10", desc: "10% למוסדות חינוך", used: "נוצלו 4 · ללא תאריך סיום" },
  ]);
  const [draft, setDraft] = useState({ code: "", desc: "" });

  return (
    <>
      <PageTitle title={t("מבצעים וקידום")} />

      <Card className="mt-6 p-5">
        <CardHeader
          title={
            <>
              {t("קידום ממומן")}
              <SampleBadge />
            </>
          }
          sub={t("כל תוצאה ממומנת מסומנת ״ממומן״ ולא משפיעה על הדירוג או על סדר הביקורות.")}
          action={
            <Button variant="secondary" size="sm" onClick={() => toast(t("המשבצת נוצרה כטיוטה"), "neutral")}>
              {t("משבצת חדשה")}
            </Button>
          }
        />
        <div className="-mx-5 mt-3 overflow-x-auto px-5">
          <table className="w-full min-w-[640px] border-collapse text-[15px]">
            <caption className="sr-only">{t("משבצות קידום")}</caption>
            <thead>
              <tr className="border-b border-line text-[13px] text-muted">
                {["משבצת", "מפעיל", "תאריכים", "מחיר", "צפיות ← הזמנות", "סטטוס"].map((h) => (
                  <th key={h} scope="col" className="px-3 py-2.5 text-start font-medium first:ps-0">
                    {t(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line">
                <th scope="row" className="py-3 text-start font-bold">
                  {t("ראש התוצאות")} · {t("מתנפחים")} · {t("מרכז")}
                </th>
                <td className="px-3">{t("קפיצות ענק")}</td>
                <td className="px-3 tabular">1.12–14.12</td>
                <td className="px-3 tabular">{t("{amount} לשבוע", { amount: t.money(180) })}</td>
                <td className="px-3 tabular">{t.dir === "rtl" ? "1,940 ← 6" : "1,940 → 6"}</td>
                <td className="px-3">
                  <Badge tone="success">{t("פעיל")}</Badge>
                </td>
              </tr>
              <tr>
                <th scope="row" className="py-3 text-start font-bold">
                  {t("דף הבית · מפעילים מובילים")}
                </th>
                <td className="px-3 text-muted">{t("פנוי")}</td>
                <td className="px-3 tabular">{t("מ־{date}", { date: "15.12" })}</td>
                <td className="px-3 tabular">{t("{amount} לשבוע", { amount: t.money(350) })}</td>
                <td className="px-3">—</td>
                <td className="px-3">
                  <Badge>{t("פנוי")}</Badge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-4 p-5">
        <CardHeader
          title={
            <>
              {t("קופונים")}
              <SampleBadge />
            </>
          }
          action={
            <Button variant="secondary" size="sm" onClick={() => setCouponOpen(true)}>
              {t("קופון חדש")}
            </Button>
          }
        />
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {coupons.map((c) => (
            <li key={c.code} className="rounded-xl border border-line p-4">
              <p className="font-extrabold tracking-wide" dir="ltr" style={{ textAlign: t.dir === "rtl" ? "right" : "left" }}>
                {c.code}
              </p>
              <p className="mt-1 text-[15px]">{t(c.desc)}</p>
              <p className="text-[13px] text-muted">{t(c.used)}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Sheet
        open={couponOpen}
        onClose={() => setCouponOpen(false)}
        title={t("קופון חדש")}
        footer={
          <Button
            className="w-full"
            disabled={!draft.code.trim() || !draft.desc.trim()}
            onClick={() => {
              setCoupons([...coupons, { code: draft.code.toUpperCase(), desc: draft.desc, used: "נוצלו 0" }]);
              setDraft({ code: "", desc: "" });
              setCouponOpen(false);
              toast(t("הקופון נוצר"));
            }}
          >
            {t("יצירת קופון")}
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label={t("קוד")} htmlFor="c-code">
            <Input id="c-code" dir="ltr" className="rtl:text-end uppercase" value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value.replace(/\s/g, "") })} placeholder="SUMMER20" />
          </Field>
          <Field label={t("מה הקופון נותן")} htmlFor="c-desc">
            <Input id="c-desc" value={draft.desc} onChange={(e) => setDraft({ ...draft, desc: e.target.value })} placeholder={t("20% הנחה על הזמנה ראשונה")} />
          </Field>
        </div>
      </Sheet>
    </>
  );
}
