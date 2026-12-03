"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { type CancellationPolicy, type Operator, type Package, cancellationPolicies, categories, regions } from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import { useStore } from "@/lib/store";
import { saveOperatorPhotos, saveOperatorProfile } from "@/app/actions";
import { PhotoManager, type PhotoSet } from "@/components/photo-manager";
import { Badge, Button, Card, CardHeader, Field, Input, PageTitle, Select, Textarea, buttonClass, cx } from "@/components/ui";

export function ProfileView({ op }: { op: Operator }) {
  const t = useT();
  const money = t.money;
  const durationText = t.duration;
  const toast = useStore((s) => s.toast);
  const router = useRouter();
  const [saving, start] = useTransition();

  const [name, setName] = useState(op.name);
  const [tagline, setTagline] = useState(op.tagline);
  const [about, setAbout] = useState(op.about);
  const [cats, setCats] = useState<string[]>(op.categories.length ? op.categories : [op.category]);
  const [packages, setPackages] = useState<Package[]>(op.packages);
  const [editing, setEditing] = useState<string | null>((op.packages.find((p) => p.popular) ?? op.packages[0])?.id ?? null);
  const [areas, setAreas] = useState<string[]>(op.regions);
  const [policy, setPolicy] = useState<CancellationPolicy>(op.cancellation);
  const [media, setMedia] = useState<PhotoSet>({ logo: op.logo, photos: op.photos });

  const savePhotos = async (next: PhotoSet) => {
    const prev = media;
    setMedia(next);
    const res = await saveOperatorPhotos(op.id, op.slug, next.logo, next.photos);
    if (!res.ok) {
      setMedia(prev);
      toast(res.error, "danger");
      return false;
    }
    toast(t("התמונות עודכנו"));
    return true;
  };

  const dirty =
    name !== op.name || tagline !== op.tagline || about !== op.about || policy !== op.cancellation || JSON.stringify(packages) !== JSON.stringify(op.packages) || JSON.stringify(areas) !== JSON.stringify(op.regions) ||
    JSON.stringify(cats) !== JSON.stringify(op.categories.length ? op.categories : [op.category]);

  const save = () => {
    if (!name.trim()) {
      toast(t("לשם העסק אין ערך. הוסיפו שם לפני השמירה."), "danger");
      return;
    }
    if (packages.some((p) => !p.name.trim() || p.price <= 0)) {
      toast(t("לכל חבילה צריך שם ומחיר. בדקו את החבילות לפני השמירה."), "danger");
      return;
    }
    start(async () => {
      const res = await saveOperatorProfile({ operatorId: op.id, slug: op.slug, name, tagline, about, categories: cats, regions: areas, cancellation: policy, packages });
      if (!res.ok) return toast(res.error, "danger");
      toast(t(op.status === "active" ? "השינויים נשמרו ומופיעים בכרטיס שלכם" : "השינויים נשמרו"));
      router.refresh();
    });
  };

  const updatePkg = (id: string, patch: Partial<Package>) => setPackages((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const addPkg = () => {
    const id = `p${Date.now().toString(36)}`;
    setPackages((ps) => [...ps, { id, name: t("חבילה חדשה"), durationMin: 60, maxKids: 15, ageMin: 6, ageMax: 10, price: 1000, includes: "", active: false }]);
    setEditing(id);
  };
  const editPkg = packages.find((p) => p.id === editing);
  const missing = [
    about.trim().length <= 40 && { label: "תיאור של יותר מ־40 תווים", weight: 20 },
    !packages.some((p) => p.active) && { label: "לפחות חבילה פעילה אחת", weight: 20 },
    !op.facts.length && { label: "עובדות על ההפעלה", weight: 10 },
    !op.prepare.length && { label: "מה להכין לפני האירוע", weight: 10 },
    !media.photos.length && { label: "תמונות מהפעילות", weight: 20 },
  ].filter(Boolean) as { label: string; weight: number }[];
  const completion = 100 - missing.reduce((s, m) => s + m.weight, 0);

  return (
    <>
      <PageTitle
        title={t("פרופיל וחבילות")}
        action={
          <Link href={`/operators/${op.slug}`} target="_blank" className={buttonClass("secondary", "md")}>
            {t("תצוגה כמו שלקוח רואה")}
          </Link>
        }
      />

      {missing.length > 0 && (
      <Card className="mt-5 flex flex-wrap items-center gap-4 p-5">
        <div className="min-w-48 flex-1">
          <p className="font-bold">{t("הפרופיל מלא ב־{pct}%", { pct: completion })}</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100} aria-label={t("שלמות הפרופיל")}>
            <div className="h-full rounded-full bg-accent" style={{ width: `${completion}%` }} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {missing.map((m) => (
            <Badge key={m.label} tone="warning">
              {t("חסר: {item}", { item: t(m.label) })}
            </Badge>
          ))}
        </div>
      </Card>
      )}

      <Card className={cx(missing.length > 0 ? "mt-4" : "mt-5", "p-5")}>
        <CardHeader title={t("פרטים כלליים")} />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={t("שם העסק")} htmlFor="pf-name">
            <Input id="pf-name" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label={t("משפט קצר שמופיע בתוצאות")} htmlFor="pf-tag" hint={`${tagline.length}/60`}>
            <Input id="pf-tag" maxLength={60} value={tagline} onChange={(e) => setTagline(e.target.value)} />
          </Field>
          <Field label={t("על ההפעלה")} htmlFor="pf-about" className="sm:col-span-2">
            <Textarea id="pf-about" rows={3} value={about} onChange={(e) => setAbout(e.target.value)} />
          </Field>
        </div>
        <fieldset className="mt-4">
          <legend className="mb-2 text-sm font-semibold">{t("קטגוריות (עד 2)")}</legend>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const on = cats.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  disabled={!on && cats.length >= 2}
                  onClick={() => setCats(on ? cats.filter((x) => x !== c.id) : [...cats, c.id])}
                  className={cx(
                    "min-h-10 rounded-full border px-3.5 text-sm font-medium transition-colors disabled:opacity-40",
                    on ? "border-accent bg-accent-soft font-semibold text-accent-ink" : "border-line-strong hover:bg-sunken",
                  )}
                >
                  {t(c.name)}
                </button>
              );
            })}
          </div>
        </fieldset>
      </Card>

      <Card className="mt-4 p-5">
        <CardHeader title={t("לוגו ותמונות")} sub={t("השינויים נשמרים מיד. התמונה הראשונה היא התמונה הראשית בכרטיס ובדף העסק.")} />
        <div className="mt-4">
          {op.ownerId ? (
            <PhotoManager uid={op.ownerId} value={media} onChange={savePhotos} />
          ) : (
            <p className="text-[15px] text-muted">{t("אין בעלים משויך לפרופיל הזה, ולכן אי אפשר להעלות תמונות.")}</p>
          )}
        </div>
      </Card>

      <Card className="mt-4 p-5">
        <CardHeader
          title={t("חבילות")}
          action={
            <Button variant="secondary" size="sm" onClick={addPkg}>
              {t("הוספת חבילה")}
            </Button>
          }
        />
        <ul className="mt-4 flex flex-col gap-2">
          {packages.map((p) => (
            <li key={p.id} className={cx("flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3", editing === p.id ? "border-accent" : "border-line")}>
              <div className="min-w-0">
                <p className="font-bold">{p.name}</p>
                <p className="text-[13px] text-muted">
                  {durationText(p.durationMin)} · {p.maxKids ? t("עד {n} ילדים", { n: p.maxKids }) : t("ללא הגבלה")} · {t("גילאי {min}–{max}", { min: p.ageMin, max: p.ageMax })}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold tabular">{money(p.price)}</span>
                <button type="button" onClick={() => updatePkg(p.id, { active: !p.active })} aria-pressed={p.active} aria-label={`${p.name}: ${t(p.active ? "פעילה, לחצו להסתרה" : "מוסתרת, לחצו להפעלה")}`}>
                  <Badge tone={p.active ? "success" : "neutral"}>{t(p.active ? "פעילה" : "מוסתרת")}</Badge>
                </button>
                <Button variant="secondary" size="sm" onClick={() => setEditing(editing === p.id ? null : p.id)} aria-expanded={editing === p.id}>
                  {t(editing === p.id ? "סגירה" : "עריכה")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
        {editPkg && (
          <div className="mt-3 rounded-2xl bg-sunken p-4">
            <h3 className="font-bold">{t("עריכת חבילה: {name}", { name: editPkg.name })}</h3>
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
              <Field label={t("שם")} htmlFor="pk-name" className="col-span-2 md:col-span-3 lg:col-span-2">
                <Input id="pk-name" value={editPkg.name} onChange={(e) => updatePkg(editPkg.id, { name: e.target.value })} />
              </Field>
              <Field label={t("משך")} htmlFor="pk-dur">
                <Select id="pk-dur" value={editPkg.durationMin} onChange={(e) => updatePkg(editPkg.id, { durationMin: Number(e.target.value) })}>
                  {[45, 60, 75, 90, 120, 180, 240].map((m) => (
                    <option key={m} value={m}>
                      {durationText(m)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t("עד כמה ילדים")} htmlFor="pk-kids">
                <Input id="pk-kids" inputMode="numeric" value={editPkg.maxKids ?? ""} placeholder={t("ללא הגבלה")} onChange={(e) => updatePkg(editPkg.id, { maxKids: e.target.value ? Number(e.target.value.replace(/\D/g, "")) : null })} />
              </Field>
              <Field label={t("מגיל")} htmlFor="pk-from">
                <Input id="pk-from" inputMode="numeric" value={editPkg.ageMin} onChange={(e) => updatePkg(editPkg.id, { ageMin: Number(e.target.value.replace(/\D/g, "")) || 0 })} />
              </Field>
              <Field label={t("עד גיל")} htmlFor="pk-to">
                <Input id="pk-to" inputMode="numeric" value={editPkg.ageMax} onChange={(e) => updatePkg(editPkg.id, { ageMax: Number(e.target.value.replace(/\D/g, "")) || 0 })} />
              </Field>
              <Field label={t("מחיר כולל מע״מ")} htmlFor="pk-price">
                <Input id="pk-price" inputMode="numeric" value={editPkg.price} onChange={(e) => updatePkg(editPkg.id, { price: Number(e.target.value.replace(/\D/g, "")) || 0 })} />
              </Field>
              <Field label={t("כל ילד נוסף")} htmlFor="pk-extra">
                <Input id="pk-extra" inputMode="numeric" value={editPkg.extraKidPrice ?? ""} onChange={(e) => updatePkg(editPkg.id, { extraKidPrice: Number(e.target.value.replace(/\D/g, "")) || undefined })} />
              </Field>
              <Field label={t("מה כלול")} htmlFor="pk-inc" className="col-span-2 md:col-span-3 lg:col-span-6">
                <Textarea id="pk-inc" rows={2} value={editPkg.includes} onChange={(e) => updatePkg(editPkg.id, { includes: e.target.value })} />
              </Field>
            </div>
          </div>
        )}
      </Card>

      <Card className="mt-4 p-5">
        <CardHeader title={t("אזורי שירות")} sub={t("הגילאים מוגדרים לכל חבילה בנפרד")} />
        <fieldset className="mt-4">
          <legend className="mb-2 text-sm font-semibold">{t("לאן מגיעים בלי תוספת")}</legend>
          <div className="flex flex-wrap gap-2">
            {regions.map((r) => {
              const on = areas.includes(r);
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setAreas(on ? areas.filter((x) => x !== r) : [...areas, r])}
                  className={cx("min-h-10 rounded-full border px-3.5 text-sm font-medium transition-colors", on ? "border-accent bg-accent-soft font-semibold text-accent-ink" : "border-line-strong hover:bg-sunken")}
                >
                  {t(r)}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={t("דמי נסיעה מחוץ לאזורים")} htmlFor="pf-fee" hint={t("מוצג ללקוח לפני שליחת הבקשה")}>
            <Input id="pf-fee" defaultValue={t("10 ₪ לכל 10 ק״מ")} />
          </Field>
        </div>
      </Card>

      <Card className="mt-4 p-5">
        <CardHeader title={t("מדיניות ביטול")} />
        <div role="radiogroup" aria-label={t("מדיניות ביטול")} className="mt-4 grid gap-2 md:grid-cols-3">
          {(Object.keys(cancellationPolicies) as CancellationPolicy[]).map((k) => {
            const p = cancellationPolicies[k];
            const on = policy === k;
            return (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setPolicy(k)}
                className={cx("rounded-xl border p-4 text-start transition-colors", on ? "border-accent bg-accent-soft ring-1 ring-accent" : "border-line-strong hover:bg-sunken")}
              >
                <span className={cx("block font-bold", on && "text-accent-ink")}>{t(p.name)}</span>
                <span className="mt-1 block text-sm text-muted">{t(p.short)}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <div className="sticky bottom-20 z-10 mt-6 flex justify-end lg:bottom-6">
        {dirty && (
          <div className="animate-rise flex items-center gap-3 rounded-2xl bg-contrast p-2 ps-4 text-on-contrast shadow-float">
            <span className="text-sm font-semibold">{t("יש שינויים שלא נשמרו")}</span>
            <button type="button" onClick={save} disabled={saving} className="min-h-10 rounded-xl bg-accent px-4 text-sm font-bold text-white">
              {t("שמירת שינויים")}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
