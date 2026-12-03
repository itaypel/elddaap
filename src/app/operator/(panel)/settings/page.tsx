"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { Badge, Button, Card, CardHeader, Checkbox, Field, Input, PageTitle, cx } from "@/components/ui";
import { useT } from "@/lib/i18n/client";

export default function SettingsPage() {
  const t = useT();
  const toast = useStore((s) => s.toast);
  const [notif, setNotif] = useState({ whatsapp: true, sms: true, email: false, digest: true });
  const [plan, setPlan] = useState<"basic" | "pro">("basic");

  return (
    <>
      <PageTitle
        title={t("הגדרות")}
        sub={
          <>
            {t("שעות פעילות וזמני נסיעה מוגדרים")}{" "}
            <Link href="/operator/calendar" className="font-semibold text-accent-ink hover:underline">
              {t("ביומן הזמינות")}
            </Link>
            .
          </>
        }
      />
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <CardHeader title={t("התראות על בקשות")} sub={t("בקשה חדשה מחכה לתשובה 24 שעות. כדאי לקבל אותה מהר.")} />
          <div className="mt-2">
            <Checkbox label={t("וואטסאפ")} checked={notif.whatsapp} onChange={() => setNotif({ ...notif, whatsapp: !notif.whatsapp })} />
            <Checkbox label="SMS" checked={notif.sms} onChange={() => setNotif({ ...notif, sms: !notif.sms })} />
            <Checkbox label={t("אימייל")} checked={notif.email} onChange={() => setNotif({ ...notif, email: !notif.email })} />
            <Checkbox label={t("סיכום יומי בשעה 08:00")} checked={notif.digest} onChange={() => setNotif({ ...notif, digest: !notif.digest })} />
          </div>
        </Card>


        <Card className="p-5">
          <CardHeader title={t("פרטי העסק")} />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label={t("סוג העסק")} htmlFor="s-type">
              <Input id="s-type" readOnly value={t("עוסק מורשה")} className="bg-sunken" />
            </Field>
            <Field label={t("מספר עוסק")} htmlFor="s-id">
              <Input id="s-id" readOnly value="•••••4821" className="bg-sunken" dir="ltr" />
            </Field>
            <Field label={t("טלפון לבקשות הזמנה")} htmlFor="s-phone">
              <Input id="s-phone" type="tel" dir="ltr" className="rtl:text-end" defaultValue="052-7000000" />
            </Field>
            <Field label={t("ביטוח צד ג׳")} htmlFor="s-ins">
              <Input id="s-ins" readOnly value={t("בתוקף עד {date}", { date: "03/2027" })} className="bg-sunken" />
            </Field>
          </div>
          <p className="mt-3 text-[13px] text-muted">{t("שינוי בפרטי העסק עובר אימות מחדש. פנו אלינו כדי לעדכן.")}</p>
        </Card>

        <Card id="plan" className="scroll-mt-20 p-5 lg:col-span-2">
          <CardHeader title={t("מסלול")} />
          <div role="radiogroup" aria-label={t("מסלול")} className="mt-4 grid gap-2 sm:grid-cols-2">
            {(
              [
                ["basic", "בסיסי", t("חינם"), t("עמלה של 10% רק על הזמנה שהושלמה"), ["פרופיל עסקי וחבילות", "בקשות הזמנה ואישור", "יומן זמינות", "תשלומים והעברות"]],
                ["pro", "מתקדם", t("{amount} לחודש", { amount: t.money(99) }), t("כל מה שבבסיסי, ועוד"), ["נתונים עסקיים ודוחות", "חשיפה מוגברת בקטגוריה", "ניהול לקוחות ותזכורות", "תגובות מהירות מוכנות"]],
              ] as const
            ).map(([k, name, price, sub, list]) => {
              const on = plan === k;
              return (
                <button key={k} type="button" role="radio" aria-checked={on} onClick={() => setPlan(k)} className={cx("rounded-xl border p-4 text-start", on ? "border-accent ring-1 ring-accent" : "border-line-strong hover:bg-sunken")}>
                  <span className="flex items-center justify-between">
                    <span className="font-bold">{t(name)}</span>
                    {k === "basic" && <Badge tone="accent">{t("המסלול שלכם")}</Badge>}
                  </span>
                  <span className="mt-1 block text-xl font-extrabold">{price}</span>
                  <span className="text-[13px] text-muted">{sub}</span>
                  <ul className="mt-2 flex flex-col gap-1 text-sm">
                    {list.map((l) => (
                      <li key={l} className="flex items-center gap-1.5">
                        <Check aria-hidden className="size-3.5 text-success" strokeWidth={2.5} />
                        {t(l)}
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
          {plan === "pro" && (
            <Button className="mt-4" onClick={() => toast(t("נשלחה בקשת שדרוג. נחזור אליכם לאישור."))}>
              {t("שדרוג למסלול מתקדם")}
            </Button>
          )}
        </Card>
      </div>
    </>
  );
}
