"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BadgeCheck, Check, ChevronLeft, Clock, Heart, Play, Share2, ShieldCheck, Star } from "lucide-react";
import {
  type Operator,
  cancellationPolicies,
  categoryById,
  locationTypes,
  plusDays,
  takenSlots,
  todayIso,
} from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import { useStore } from "@/lib/store";
import { supabaseBrowser } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/env";
import { useSaved } from "@/components/save-button";
import { OperatorMedia } from "@/components/brand";
import { Sheet } from "@/components/sheet";
import { Badge, Button, Card, Checkbox, DefinitionRow, Field, Input, Rating, ScoreBar, Select, Textarea, cx } from "@/components/ui";

const sections = [
  { id: "packages", label: "חבילות ומחירים" },
  { id: "about", label: "על ההפעלה" },
  { id: "prepare", label: "מה צריך להכין" },
  { id: "reviews", label: "ביקורות" },
  { id: "policy", label: "מדיניות ביטול" },
];

export function OperatorView({ op }: { op: Operator }) {
  const t = useT();
  const money = t.money;
  const params = useSearchParams();
  const router = useRouter();
  const { saved, toggle: toggleSaved } = useSaved(op.id);
  const toast = useStore((s) => s.toast);

  const activePackages = op.packages.filter((p) => p.active);
  const [pkgId, setPkgId] = useState((activePackages.find((p) => p.popular) ?? activePackages[0]).id);
  const [date, setDate] = useState(params.get("date") || plusDays(todayIso(), 14));
  const [busy, setBusy] = useState<{ time: string; durationMin: number }[]>([]);
  const [time, setTime] = useState("");
  const [kids, setKids] = useState(22);
  const [extras, setExtras] = useState<string[]>([]);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const photos = op.photos;
  const openGallery = (i: number) => {
    setGalleryOpen(true);
    if (i > 0) setTimeout(() => document.getElementById(`photo-${i}`)?.scrollIntoView({ block: "start" }), 50);
  };
  const [askOpen, setAskOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [allReviews, setAllReviews] = useState(false);

  const pkg = activePackages.find((p) => p.id === pkgId) ?? activePackages[0];
  const blocked = op.blockedDates.includes(date);
  const taken = blocked ? new Set(op.slots) : takenSlots(op, busy, pkg.durationMin);

  // Busy windows for the chosen date: times only, never customer details.
  useEffect(() => {
    if (!supabaseConfigured) return;
    let live = true;
    supabaseBrowser()
      .rpc("busy_slots", { p_operator: op.id, p_date: date })
      .then(({ data }: { data: { time: string; duration_min: number }[] | null }) => {
        if (live) setBusy((data ?? []).map((b) => ({ time: b.time, durationMin: b.duration_min })));
      });
    return () => {
      live = false;
    };
  }, [op.id, date]);
  const extraKids = pkg.maxKids && kids > pkg.maxKids ? kids - pkg.maxKids : 0;
  const extraKidsCost = extraKids * (pkg.extraKidPrice ?? 0);
  const extrasCost = extras.reduce((s, id) => s + (op.extras.find((e) => e.id === id)?.price ?? 0), 0);
  const total = pkg.price + extraKidsCost + extrasCost;
  const cat = categoryById[op.category];
  const minPrice = Math.min(...activePackages.map((p) => p.price));

  const proceed = () => {
    if (!time) {
      toast(t("בחרו שעה כדי להמשיך"), "danger");
      return;
    }
    const q = new URLSearchParams({ pkg: pkg.id, date, time, kids: String(kids), extras: extras.join(",") });
    router.push(`/book/${op.slug}?${q.toString()}`);
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: op.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast(t("הקישור הועתק"));
      }
    } catch {
      /* dismissed */
    }
  };

  const widget = (id: string) => (
    <div className="flex flex-col gap-4">
      <p className="flex items-baseline gap-1.5">
        <span className="text-sm text-muted">{t("החל מ־")}</span>
        <span className="text-[28px] font-extrabold tabular">{money(minPrice)}</span>
      </p>
      <Field label={t("תאריך")} htmlFor={`${id}-date`}>
        <Input id={`${id}-date`} type="date" min={todayIso()} value={date} onChange={(e) => { setDate(e.target.value); setTime(""); }} />
      </Field>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">{t("שעות פנויות ב־{date}", { date: t.shortDate(date) })}</legend>
        <div className="grid grid-cols-3 gap-2">
          {op.slots.map((s) => {
            const disabled = taken.has(s);
            const selected = time === s;
            return (
              <button
                key={s}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => setTime(s)}
                className={cx(
                  "min-h-11 rounded-xl border text-[15px] font-semibold tabular transition-colors",
                  selected ? "border-accent bg-accent-soft text-accent-ink" : "border-line-strong hover:bg-sunken",
                  disabled && "border-line bg-sunken text-subtle line-through decoration-1",
                )}
              >
                {s}
                {disabled && <span className="sr-only"> ({t("תפוס")})</span>}
              </button>
            );
          })}
        </div>
      </fieldset>
      <Field label={t("חבילה")} htmlFor={`${id}-pkg`}>
        <Select id={`${id}-pkg`} value={pkg.id} onChange={(e) => setPkgId(e.target.value)}>
          {activePackages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {money(p.price)}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label={t("מספר ילדים")}
        htmlFor={`${id}-kids`}
        hint={extraKids > 0 ? (pkg.extraKidPrice ? t("{n} ילדים מעל החבילה · {price} לילד", { n: extraKids, price: money(pkg.extraKidPrice) }) : t("מעל המקסימום של החבילה. כדאי לבחור חבילה גדולה יותר.")) : undefined}
      >
        <Input id={`${id}-kids`} type="number" inputMode="numeric" min={1} max={200} value={kids} onChange={(e) => setKids(Math.max(1, Number(e.target.value) || 1))} />
      </Field>
      <dl className="border-t border-line pt-3">
        <DefinitionRow term={pkg.maxKids ? t("{name}, עד {n} ילדים", { name: pkg.name, n: pkg.maxKids }) : pkg.name}>{money(pkg.price)}</DefinitionRow>
        {extraKidsCost > 0 && <DefinitionRow term={t("{n} ילדים נוספים", { n: extraKids })}>{money(extraKidsCost)}</DefinitionRow>}
        {extras.map((id) => {
          const e = op.extras.find((x) => x.id === id)!;
          return (
            <DefinitionRow key={id} term={e.name}>
              {money(e.price)}
            </DefinitionRow>
          );
        })}
        <DefinitionRow term={t("נסיעה (בתוך אזור השירות)")}>{money(0)}</DefinitionRow>
        <DefinitionRow term={t("סה״כ")} strong>
          {money(total)}
        </DefinitionRow>
      </dl>
      <Button size="lg" onClick={proceed}>
        {t("המשך להזמנה")}
      </Button>
      <p className="text-center text-[13px] leading-relaxed text-muted">{t("לא תחויבו עכשיו. המפעיל מאשר תוך 24 שעות, ורק אז משלמים מקדמה.")}</p>
      <Button variant="link" className="self-center" onClick={() => setAskOpen(true)}>
        {t("שאלה למפעיל")}
      </Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 pb-32 sm:px-6 lg:pb-10">
      {/* Breadcrumbs */}
      <nav aria-label={t("פירורי לחם")} className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/search" className="hover:text-ink hover:underline">
              {t("חיפוש הפעלות")}
            </Link>
          </li>
          <ChevronLeft aria-hidden className="size-3.5 ltr:-scale-x-100" />
          <li>
            <Link href={`/search?cat=${op.category}`} className="hover:text-ink hover:underline">
              {t(cat.name)}
            </Link>
          </li>
          <ChevronLeft aria-hidden className="size-3.5 ltr:-scale-x-100" />
          <li aria-current="page" className="font-semibold text-ink">
            {op.name}
          </li>
        </ol>
      </nav>

      {/* Title block */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap gap-2">
            {op.verified && (
              <Badge tone="success">
                <BadgeCheck aria-hidden className="size-4" />
                {t("מפעיל מאומת")}
              </Badge>
            )}
            {op.insured && (
              <Badge>
                <ShieldCheck aria-hidden className="size-4" />
                {t("ביטוח צד ג׳ בתוקף")}
              </Badge>
            )}
            <Badge>
              <Clock aria-hidden className="size-4" />
              {t("עונה בדרך כלל תוך {n} שעות", { n: op.responseHours })}
            </Badge>
          </div>
          <div className="mt-3 flex items-center gap-3 sm:gap-4">
            {op.logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={op.logo} alt={t("הלוגו של {name}", { name: op.name })} className="size-14 shrink-0 rounded-2xl border border-line object-cover sm:size-16" />
            )}
            <h1 className="text-[30px] leading-tight font-extrabold tracking-tight sm:text-[40px]">
              {op.name} <span className="text-muted">· {t(cat.name)}</span>
            </h1>
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-muted">
            <Rating value={op.rating} count={op.reviewsCount} />
            <span>{t("גילאי {min}–{max}", { min: op.ageMin, max: op.ageMax })}</span>
            <span>{t.regions(op)}</span>
            <span>{op.locations.map((l) => t(locationTypes.find((x) => x.id === l)!.short)).join(", ")}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={toggleSaved} aria-pressed={saved}>
            <Heart aria-hidden className={cx("size-4", saved && "fill-danger text-danger")} />
            {t(saved ? "נשמר" : "שמירה")}
          </Button>
          <Button variant="secondary" size="sm" onClick={share}>
            <Share2 aria-hidden className="size-4" />
            {t("שיתוף")}
          </Button>
        </div>
      </div>

      {/* Gallery */}
      {photos.length > 0 ? (
        <div className={cx("mt-5 grid h-56 gap-2 overflow-hidden rounded-2xl sm:h-80 lg:h-[380px]", photos.length === 1 ? "grid-cols-1" : photos.length === 2 ? "grid-cols-4 sm:grid-cols-2" : "grid-cols-4 grid-rows-2")}>
          <button type="button" onClick={() => openGallery(0)} className={cx("relative overflow-hidden", photos.length === 1 ? "" : photos.length === 2 ? "col-span-4 sm:col-span-1" : "col-span-4 row-span-2 sm:col-span-2")} aria-label={t("פתיחת הגלריה")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photos[0]} alt={t("תמונה ראשית של {name}", { name: op.name })} className="size-full object-cover" />
          </button>
          {photos.slice(1, 5).map((src, i) => {
            const last = i === 3 && photos.length > 5;
            return (
              <button
                key={src}
                type="button"
                onClick={() => openGallery(i + 1)}
                className={cx("relative hidden overflow-hidden sm:block", photos.length === 3 && "row-span-2", photos.length === 4 && i === 0 && "row-span-2")}
                aria-label={last ? t("כל {n} התמונות", { n: photos.length }) : t("תמונה {n}", { n: i + 2 })}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" className="size-full object-cover" />
                {last && <span className="absolute inset-0 grid place-items-center bg-black/45 text-sm font-bold text-white">{t("כל {n} התמונות", { n: photos.length })}</span>}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 grid h-56 grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl sm:h-80 lg:h-[380px]">
          <button type="button" onClick={() => openGallery(0)} className="col-span-4 row-span-2 sm:col-span-2" aria-label={t("פתיחת הגלריה")}>
            <OperatorMedia category={op.category} className="size-full" iconClassName="size-14" label={t("תמונה ראשית של {name}", { name: op.name })} />
          </button>
          <button type="button" onClick={() => openGallery(0)} className="hidden sm:block" aria-label={t("תמונה {n}", { n: 2 })}>
            <OperatorMedia category={op.category} className="size-full opacity-90" iconClassName="size-8" />
          </button>
          <button type="button" onClick={() => openGallery(0)} className="hidden sm:block" aria-label={t("תמונה {n}", { n: 3 })}>
            <OperatorMedia category={op.category} className="size-full opacity-80" iconClassName="size-8" />
          </button>
          <button type="button" onClick={() => openGallery(0)} className="hidden items-center justify-center gap-2 bg-[#16161a] text-sm font-semibold text-white sm:flex">
            <Play aria-hidden className="size-4 fill-white" />
            {t("סרטון {len}", { len: "0:45" })}
          </button>
          <button type="button" onClick={() => openGallery(0)} className="hidden sm:block">
            <OperatorMedia category={op.category} className="size-full opacity-70" iconClassName="hidden">
              <span className="absolute inset-0 grid place-items-center text-sm font-bold text-ink">{t("כל {n} התמונות", { n: 24 })}</span>
            </OperatorMedia>
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          {/* Section nav */}
          <nav aria-label={t("תוכן הדף")} className="glass no-scrollbar sticky top-16 z-20 -mx-4 overflow-x-auto border-b border-line bg-bg/90 px-4 backdrop-blur-xl sm:mx-0 sm:px-0">
            <ul className="flex gap-1">
              {sections.map((s) => (
                <li key={s.id} className="shrink-0">
                  <a href={`#${s.id}`} className="flex min-h-11 items-center px-3 text-[15px] font-semibold text-muted hover:text-ink">
                    {t(s.label)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <section id="packages" aria-labelledby="packages-title" className="scroll-mt-32 pt-6">
            <h2 id="packages-title" className="text-xl font-extrabold">
              {t("חבילות ומחירים")}
            </h2>
            <div role="radiogroup" aria-label={t("בחירת חבילה")} className="mt-4 grid gap-3 md:grid-cols-3">
              {activePackages.map((p) => {
                const sel = p.id === pkg.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    onClick={() => setPkgId(p.id)}
                    className={cx(
                      "flex flex-col gap-2 rounded-2xl border bg-card p-4 text-start transition-colors",
                      sel ? "border-accent ring-1 ring-accent" : "border-line hover:border-line-strong",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[17px] font-bold">{p.name}</span>
                      {p.popular && <Badge tone="accent">{t("הכי מוזמנת")}</Badge>}
                    </span>
                    <span className="text-[13px] text-muted">
                      {t.duration(p.durationMin)} · {p.maxKids ? t("עד {n} ילדים", { n: p.maxKids }) : t("ללא הגבלה")} · {t("גילאי {min}–{max}", { min: p.ageMin, max: p.ageMax })}
                    </span>
                    <span className="text-sm leading-relaxed">{p.includes}</span>
                    <span className="mt-auto pt-2 text-xl font-extrabold tabular">{money(p.price)}</span>
                  </button>
                );
              })}
            </div>
            {op.extras.length > 0 && (
              <Card className="mt-3 p-4">
                <h3 className="font-bold">{t("תוספות")}</h3>
                <ul className="mt-1">
                  {op.extras.map((e) => (
                    <li key={e.id} className="flex items-center justify-between gap-3">
                      <Checkbox label={e.name} checked={extras.includes(e.id)} onChange={() => setExtras((x) => (x.includes(e.id) ? x.filter((i) => i !== e.id) : [...x, e.id]))} />
                      <span className="text-[15px] font-semibold tabular">+{money(e.price)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-[13px] text-muted">{t("מחוץ לאזורי השירות ייתכנו דמי נסיעה לפי מרחק. המחיר המלא מוצג לפני השליחה.")}</p>
              </Card>
            )}
          </section>

          <section id="about" aria-labelledby="about-title" className="scroll-mt-32 pt-8">
            <Card className="p-5">
              <h2 id="about-title" className="text-xl font-extrabold">
                {t("על ההפעלה")}
              </h2>
              <p className="mt-3 text-[16px] leading-relaxed">{op.about}</p>
              {op.facts.length > 0 && (
                <dl className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
                  {op.facts.map((f) => (
                    <div key={f.label} className="rounded-xl bg-sunken p-3">
                      <dt className="text-[13px] text-muted">{f.label}</dt>
                      <dd className="mt-0.5 text-[15px] font-bold">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </Card>
          </section>

          {op.prepare.length > 0 && (
            <section id="prepare" aria-labelledby="prepare-title" className="scroll-mt-32 pt-4">
              <Card className="p-5">
                <h2 id="prepare-title" className="text-xl font-extrabold">
                  {t("מה צריך להכין")}
                </h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {op.prepare.map((p) => (
                    <li key={p} className="flex items-center gap-2 text-[15px]">
                      <Check aria-hidden className="size-4 shrink-0 text-success" strokeWidth={2.5} />
                      {p}
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          )}

          <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-32 pt-4">
            <Card className="p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="reviews-title" className="text-xl font-extrabold">
                  {t("ביקורות")}
                </h2>
                <p className="text-[13px] text-muted">{t("רק לקוחות שהזמינו דרכנו יכולים לדרג")}</p>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="flex flex-col gap-3 rounded-xl bg-sunken p-4">
                  <h3 className="font-bold">{t("המפעיל")}</h3>
                  <ScoreBar label={t("דייקנות")} value={op.sub.punctuality} />
                  <ScoreBar label={t("יחס ותקשורת")} value={op.sub.communication} />
                  <ScoreBar label={t("עמידה במה שהובטח")} value={op.sub.asPromised} />
                </div>
                <div className="flex flex-col gap-3 rounded-xl bg-sunken p-4">
                  <h3 className="font-bold">{t("ההפעלה")}</h3>
                  <ScoreBar label={t("הנאת הילדים")} value={op.sub.kidsFun} />
                  <ScoreBar label={t("התאמה לגיל")} value={op.sub.ageFit} />
                  <ScoreBar label={t("תמורה למחיר")} value={op.sub.value} />
                </div>
              </div>
              {op.reviews.length === 0 ? (
                <p className="mt-5 text-[15px] text-muted">{t("עדיין אין ביקורות. הזמינו ותהיו הראשונים לדרג.")}</p>
              ) : (
                <ul className="mt-2 divide-y divide-line">
                  {(allReviews ? op.reviews : op.reviews.slice(0, 3)).map((r) => (
                    <li key={r.id} className="py-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span aria-hidden className="grid size-8 place-items-center rounded-full bg-accent-soft text-sm font-bold text-accent-ink">
                            {r.author[0]}
                          </span>
                          <span className="font-bold">{r.author}</span>
                          <span className="text-[13px] text-muted">
                            {r.context} · {t.monthYear(r.when)}
                          </span>
                          {r.verified && <Badge tone="success">{t("הזמנה מאומתת")}</Badge>}
                        </div>
                        <span className="flex items-center gap-1 text-sm font-bold tabular">
                          <Star aria-hidden className="size-4 fill-star text-star" />
                          {r.score} / 5
                        </span>
                      </div>
                      <p className="mt-2 text-[15px] leading-relaxed">{r.text}</p>
                      {r.reply && (
                        <p className="mt-2 rounded-xl bg-sunken px-3 py-2 text-sm">
                          <span className="font-bold">{t("תגובת המפעיל:")} </span>
                          {r.reply}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {op.reviews.length > 3 && !allReviews && (
                <Button variant="link" onClick={() => setAllReviews(true)}>
                  {t("לכל {n} הביקורות", { n: op.reviewsCount })}
                </Button>
              )}
            </Card>
          </section>

          <section id="policy" aria-labelledby="policy-title" className="scroll-mt-32 pt-4">
            <Card className="p-5">
              <h2 id="policy-title" className="text-xl font-extrabold">
                {t("מדיניות ביטול: {name}", { name: t(cancellationPolicies[op.cancellation].name) })}
              </h2>
              <ul className="mt-3 list-disc ps-5 text-[15px] leading-relaxed marker:text-subtle">
                {cancellationPolicies[op.cancellation].rules.map((r) => (
                  <li key={r}>{t(r)}</li>
                ))}
              </ul>
            </Card>
          </section>
        </div>

        {/* Booking widget — regular width */}
        <aside aria-label={t("הזמנה")} className="hidden lg:block">
          <Card className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain p-5 shadow-card">{widget("side")}</Card>
        </aside>
      </div>

      {/* Compact: price + CTA pinned above the tab bar */}
      <div className="glass fixed inset-x-0 bottom-14 z-30 border-t border-line bg-card/95 px-4 py-3 backdrop-blur-xl md:bottom-0 lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <p>
            <span className="text-[13px] text-muted">{t("החל מ־")}</span>
            <span className="text-xl font-extrabold tabular"> {money(minPrice)}</span>
          </p>
          <Button onClick={() => setBookOpen(true)}>{t("בחירת מועד")}</Button>
        </div>
      </div>

      <Sheet open={bookOpen} onClose={() => setBookOpen(false)} title={t("הזמנת {name}", { name: op.name })}>
        {widget("sheet")}
      </Sheet>

      <Sheet open={galleryOpen} onClose={() => setGalleryOpen(false)} title={t("תמונות")} wide>
        {photos.length > 0 ? (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {photos.map((src, i) => (
              <li key={src} id={`photo-${i}`} className="scroll-mt-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={t("תמונה {n} של {name}", { n: i + 1, name: op.name })} loading="lazy" className="w-full rounded-xl object-cover" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <OperatorMedia key={i} category={op.category} className="aspect-square rounded-xl" iconClassName="size-8" label={t("תמונה {n}", { n: i + 1 })} />
            ))}
          </div>
        )}
        <p className="mt-3 text-[13px] text-muted">{t("תמונות שבהן מזוהים ילדים עוברות בדיקה ומתפרסמות רק עם הסכמה של ההורים.")}</p>
      </Sheet>

      <AskSheet op={op} open={askOpen} onClose={() => setAskOpen(false)} />
    </div>
  );
}

function AskSheet({ op, open, onClose }: { op: Operator; open: boolean; onClose: () => void }) {
  const t = useT();
  const [text, setText] = useState("");
  const toast = useStore((s) => s.toast);
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t("שאלה ל{name}", { name: op.name })}
      footer={
        <Button
          className="w-full"
          disabled={!text.trim()}
          onClick={() => {
            onClose();
            setText("");
            toast(t("השאלה נשלחה. {name} עונים בדרך כלל תוך {n} שעות.", { name: op.name, n: op.responseHours }));
          }}
        >
          {t("שליחת השאלה")}
        </Button>
      }
    >
      <Field label={t("מה תרצו לדעת?")} htmlFor="ask">
        <Textarea id="ask" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("למשל: אפשר להגיע לחצר בלי ברז מים?")} rows={5} />
      </Field>
      <p className="mt-3 text-[13px] text-muted">{t("התשובה תגיע אליכם בוואטסאפ ובאזור ההזמנות שלי.")}</p>
    </Sheet>
  );
}

