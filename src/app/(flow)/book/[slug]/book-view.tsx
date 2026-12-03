"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import {
  type LocationType,
  type Operator,
  type Profile,
  cancellationPolicies,
  eventTypes,
  locationTypes,
  plusDays,
  todayIso,
} from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import { useStore } from "@/lib/store";
import { requestBooking } from "@/app/actions";
import { OperatorMedia } from "@/components/brand";
import { FlowHeader } from "@/components/site-chrome";
import { Button, Card, Checkbox, ChoiceTile, DefinitionRow, Field, Input, Select, Textarea, cx } from "@/components/ui";

export function Stepper({ current }: { current: 1 | 2 | 3 }) {
  const t = useT();
  const steps = ["פרטי האירוע", "אישור המפעיל", "תשלום מקדמה"];
  return (
    <ol className="flex flex-wrap gap-2" aria-label={t("שלבי ההזמנה")}>
      {steps.map((s, i) => {
        const n = i + 1;
        const active = n === current;
        const done = n < current;
        return (
          <li
            key={s}
            aria-current={active ? "step" : undefined}
            className={cx(
              "flex min-h-10 items-center gap-2 rounded-full border px-3 text-sm font-semibold",
              active ? "border-contrast bg-contrast text-on-contrast" : done ? "border-accent-line bg-accent-soft text-accent-ink" : "border-line-strong bg-card text-muted",
            )}
          >
            <span className={cx("grid size-6 place-items-center rounded-full text-xs tabular", active ? "bg-on-contrast text-contrast" : "bg-sunken text-ink")}>{n}</span>
            {t(s)}
          </li>
        );
      })}
    </ol>
  );
}

const phoneOk = (p: string) => /^0\d{1,2}-?\d{7}$/.test(p.replace(/\s/g, ""));
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export function BookView({ op, profile, deposit: depositRate }: { op: Operator; profile: Profile | null; deposit: number }) {
  const t = useT();
  const money = t.money;
  const params = useSearchParams();
  const router = useRouter();
  const toast = useStore((s) => s.toast);
  const [pending, start] = useTransition();

  const activePackages = op.packages.filter((p) => p.active);
  const pkg = activePackages.find((p) => p.id === params.get("pkg")) ?? activePackages.find((p) => p.popular) ?? activePackages[0];
  const date = params.get("date") || plusDays(todayIso(), 14);
  const time = params.get("time") || op.slots[0];
  const extras = (params.get("extras") || "").split(",").filter(Boolean);

  const [form, setForm] = useState({
    eventType: "יום הולדת",
    address: "",
    kids: params.get("kids") || "22",
    ageRange: "6–8",
    location: "home" as LocationType,
    notes: "",
    kind: "parent" as "parent" | "institution",
    name: profile?.fullName ?? "",
    phone: profile?.phone ?? "",
    email: profile?.email ?? "",
    org: "",
    orgId: "",
    terms: false,
    photos: false,
    marketing: false,
  });
  const [tried, setTried] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const kids = Math.max(1, Number(form.kids) || 1);
  const extraKids = pkg.maxKids && kids > pkg.maxKids ? kids - pkg.maxKids : 0;
  const extraKidsCost = extraKids * (pkg.extraKidPrice ?? 0);
  const extrasCost = extras.reduce((s, id) => s + (op.extras.find((e) => e.id === id)?.price ?? 0), 0);
  const total = pkg.price + extraKidsCost + extrasCost;
  const deposit = Math.round(total * depositRate);
  const city = form.address.split(",").pop()?.trim() || "—";

  const errors: Record<string, string> = {};
  if (!form.address.trim()) errors.address = t("הוסיפו כתובת כדי שהמפעיל יוכל לחשב זמן הגעה");
  if (!form.name.trim()) errors.name = t("הוסיפו שם מלא");
  if (!phoneOk(form.phone)) errors.phone = t("מספר נייד בפורמט 050-0000000");
  if (!emailOk(form.email)) errors.email = t("כתובת אימייל לא תקינה");
  if (form.kind === "institution" && !form.org.trim()) errors.org = t("הוסיפו את שם המוסד לחשבונית");
  if (!form.terms) errors.terms = t("צריך לאשר את תנאי ההזמנה כדי לשלוח");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (Object.keys(errors).length) {
      const first = Object.keys(errors)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    start(async () => {
      const res = await requestBooking({
        operatorId: op.id,
        packageId: pkg.id,
        date,
        time,
        kids,
        extras,
        eventType: form.eventType,
        address: form.address.trim(),
        city,
        ageRange: form.ageRange,
        location: form.location,
        notes: form.notes.trim(),
        kind: form.kind,
        name: (form.kind === "institution" ? form.org : form.name).trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      });
      if (!res.ok) {
        toast(res.error, "danger");
        return;
      }
      toast(t("הבקשה נשלחה ל{name}", { name: op.name }));
      router.push(`/bookings?new=${res.data}`);
    });
  };

  const err = (k: string) =>
    tried && errors[k] ? (
      <p id={`${k}-err`} className="text-[13px] font-semibold text-danger">
        {errors[k]}
      </p>
    ) : null;
  const invalid = (k: string) => (tried && errors[k] ? { "aria-invalid": true, "aria-describedby": `${k}-err` } : {});

  return (
    <>
      <FlowHeader backHref={`/operators/${op.slug}?date=${date}`} backLabel="חזרה לכרטיס המפעיל" />
      <main id="main" className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <h1 className="text-[28px] font-extrabold tracking-tight sm:text-[34px]">{t("בקשת הזמנה")}</h1>
        <div className="mt-4">
          <Stepper current={1} />
        </div>

        <form ref={formRef} onSubmit={submit} noValidate className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px] lg:items-start">
          <div className="flex flex-col gap-4">
            <Card className="p-5">
              <h2 className="text-lg font-bold">{t("פרטי האירוע")}</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label={t("סוג האירוע")} htmlFor="eventType">
                  <Select id="eventType" name="eventType" value={form.eventType} onChange={(e) => set("eventType", e.target.value)}>
                    {eventTypes.map((ev) => (
                      <option key={ev} value={ev}>
                        {t(ev)}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={t("תאריך ושעה")} htmlFor="when" hint={<Link href={`/operators/${op.slug}?date=${date}`} className="font-semibold text-accent-ink hover:underline">{t("שינוי מועד")}</Link>}>
                  <Input id="when" readOnly value={`${t.dayLabel(date)} · ${time}`} className="bg-sunken" />
                </Field>
                <Field label={t("כתובת האירוע")} htmlFor="address" className="sm:col-span-2">
                  <Input id="address" name="address" autoComplete="street-address" placeholder={t("רחוב, מספר ועיר. למשל: הרימון 12, רעננה")} value={form.address} onChange={(e) => set("address", e.target.value)} {...invalid("address")} />
                  {err("address")}
                </Field>
                <Field label={t("מספר ילדים")} htmlFor="kids">
                  <Input id="kids" name="kids" type="number" inputMode="numeric" min={1} value={form.kids} onChange={(e) => set("kids", e.target.value)} />
                </Field>
                <Field label={t("טווח גילאים")} htmlFor="ageRange">
                  <Select id="ageRange" name="ageRange" value={form.ageRange} onChange={(e) => set("ageRange", e.target.value)}>
                    {["3–5", "4–6", "6–8", "8–10", "10–12", "12–14"].map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </Select>
                </Field>
              </div>
              <fieldset className="mt-4">
                <legend className="mb-1.5 text-sm font-semibold">{t("איפה תתקיים ההפעלה")}</legend>
                <div className="flex flex-wrap gap-2">
                  {locationTypes
                    .filter((l) => op.locations.includes(l.id))
                    .map((l) => (
                      <ChoiceTile key={l.id} name="location" value={l.id} checked={form.location === l.id} onSelect={() => set("location", l.id)}>
                        {t(l.short)}
                      </ChoiceTile>
                    ))}
                </div>
              </fieldset>
              <Field label={t("הערות למפעיל")} htmlFor="notes" className="mt-4">
                <Textarea id="notes" name="notes" value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder={t("אלרגיות, צרכי נגישות, חניה, שם חתן או כלת השמחה")} />
              </Field>
            </Card>

            <Card className="p-5">
              <h2 className="text-lg font-bold">{t("מי מזמין")}</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <ChoiceTile name="kind" value="parent" checked={form.kind === "parent"} onSelect={() => set("kind", "parent")}>
                  {t("הורה או משפחה")}
                </ChoiceTile>
                <ChoiceTile name="kind" value="institution" checked={form.kind === "institution"} onSelect={() => set("kind", "institution")}>
                  {t("מוסד, רשות או ארגון")}
                </ChoiceTile>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {form.kind === "institution" && (
                  <>
                    <Field label={t("שם המוסד או הארגון")} htmlFor="org">
                      <Input id="org" name="org" autoComplete="organization" value={form.org} onChange={(e) => set("org", e.target.value)} {...invalid("org")} />
                      {err("org")}
                    </Field>
                    <Field label={t("ח.פ. או מספר מוסד (לחשבונית)")} htmlFor="orgId">
                      <Input id="orgId" name="orgId" inputMode="numeric" value={form.orgId} onChange={(e) => set("orgId", e.target.value)} />
                    </Field>
                  </>
                )}
                <Field label={t(form.kind === "institution" ? "איש קשר" : "שם מלא")} htmlFor="name">
                  <Input id="name" name="name" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} {...invalid("name")} />
                  {err("name")}
                </Field>
                <Field label={t("טלפון נייד")} htmlFor="phone">
                  <Input id="phone" name="phone" type="tel" dir="ltr" autoComplete="tel" inputMode="tel" className="rtl:text-end" value={form.phone} onChange={(e) => set("phone", e.target.value)} {...invalid("phone")} />
                  {err("phone")}
                </Field>
                <Field label={t("אימייל לקבלת אישורים וחשבונית")} htmlFor="email" className="sm:col-span-2">
                  <Input id="email" name="email" type="email" dir="ltr" autoComplete="email" className="rtl:text-end" value={form.email} onChange={(e) => set("email", e.target.value)} {...invalid("email")} />
                  {err("email")}
                </Field>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-lg font-bold">{t("תנאי ההזמנה")}</h2>
              <dl className="mt-4 grid gap-2 sm:grid-cols-2">
                {[
                  [t("נותן השירות"), `${op.name} · ${t("עוסק מורשה")}`],
                  [t("מחיר כולל מע״מ"), t("{amount}, מקדמה {pct}% אחרי האישור", { amount: money(total), pct: Math.round(depositRate * 100) })],
                  [t("ביטול"), t(cancellationPolicies[op.cancellation].short)],
                  [t("גשם או מזג אוויר קיצוני"), t("מועד חלופי בלי עלות")],
                ].map(([term, d]) => (
                  <div key={term} className="rounded-xl bg-sunken p-3">
                    <dt className="text-[13px] text-muted">{term}</dt>
                    <dd className="mt-0.5 text-[15px] font-bold">{d}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3">
                <Checkbox
                  name="terms"
                  checked={form.terms}
                  onChange={() => set("terms", !form.terms)}
                  {...invalid("terms")}
                  label={
                    <>
                      {t("קראתי ואני מסכים/ה ל")}
                      <Link href="/info/terms" className="font-semibold text-accent-ink underline-offset-4 hover:underline" target="_blank">
                        {t("תנאי ההזמנה")}
                      </Link>{" "}
                      {t("ול")}
                      <Link href="/info/cancellation" className="font-semibold text-accent-ink underline-offset-4 hover:underline" target="_blank">
                        {t("מדיניות הביטול")}
                      </Link>
                    </>
                  }
                />
                {err("terms")}
                <Checkbox checked={form.photos} onChange={() => set("photos", !form.photos)} label={t("המפעיל רשאי לצלם את ההפעלה לשימוש פנימי בלבד. תמונות שבהן רואים ילדים לא יפורסמו בלי אישור נפרד.")} />
                <Checkbox checked={form.marketing} onChange={() => set("marketing", !form.marketing)} label={t("אשמח לקבל עדכונים ומבצעים במייל")} />
              </div>
            </Card>
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
            <Card className="p-5 shadow-card">
              <div className="flex items-center gap-3">
                <OperatorMedia category={op.category} className="size-14 shrink-0 rounded-xl" iconClassName="size-6" />
                <div>
                  <p className="font-bold">{op.name}</p>
                  <p className="text-[13px] text-muted">
                    {t("חבילת {name}", { name: pkg.name })} · {t.duration(pkg.durationMin)}
                  </p>
                </div>
              </div>
              <dl className="mt-4 border-t border-line pt-3">
                <DefinitionRow term={t("מתי")}>
                  {t.weekday(date)} {t.shortDate(date)} · {time}
                </DefinitionRow>
                <DefinitionRow term={t("איפה")}>{city}</DefinitionRow>
                <DefinitionRow term={t("ילדים")}>
                  {kids} · {t("גילאי {range}", { range: form.ageRange })}
                </DefinitionRow>
              </dl>
              <dl className="mt-3 border-t border-line pt-3">
                <DefinitionRow term={pkg.name}>{money(pkg.price)}</DefinitionRow>
                {extraKidsCost > 0 && <DefinitionRow term={t("{n} ילדים נוספים", { n: extraKids })}>{money(extraKidsCost)}</DefinitionRow>}
                {extras.map((id) => {
                  const e = op.extras.find((x) => x.id === id);
                  return e ? (
                    <DefinitionRow key={id} term={e.name}>
                      {money(e.price)}
                    </DefinitionRow>
                  ) : null;
                })}
                <DefinitionRow term={t("נסיעה")}>{money(0)}</DefinitionRow>
                <DefinitionRow term={t("סה״כ")} strong>
                  {money(total)}
                </DefinitionRow>
                <DefinitionRow term={t("מקדמה אחרי האישור")}>{money(deposit)}</DefinitionRow>
              </dl>
              <Button type="submit" size="lg" className="mt-4 w-full" disabled={pending}>
                {t(pending ? "שולחים…" : "שליחת בקשה למפעיל")}
              </Button>
              <p className="mt-2 text-center text-[13px] text-muted">{t("לא תחויבו עכשיו")}</p>
              {profile?.email && <p className="mt-1 text-center text-[13px] text-muted">{t("מחוברים כ־{email}", { email: profile.email })}</p>}
            </Card>
            <Card className="p-5">
              <h2 className="font-bold">{t("מה קורה אחרי השליחה")}</h2>
              <ol className="mt-3 flex list-decimal flex-col gap-2 ps-5 text-sm leading-relaxed text-muted marker:font-semibold marker:text-ink">
                <li>{t("הבקשה נשלחת למפעיל עם כל פרטי האירוע")}</li>
                <li>{t("המפעיל מאשר, מציע מועד אחר או דוחה, תוך 24 שעות")}</li>
                <li>{t("אחרי האישור מקבלים הודעה ומשלמים מקדמה")}</li>
                <li>{t("יום לפני האירוע נשלחת תזכורת לשני הצדדים")}</li>
              </ol>
            </Card>
          </aside>
        </form>
      </main>
    </>
  );
}
