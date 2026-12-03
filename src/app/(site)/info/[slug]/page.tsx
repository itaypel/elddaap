import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Languages } from "lucide-react";
import { getSettings } from "@/lib/db";
import type { Settings } from "@/lib/data";
import { getT } from "@/lib/i18n/server";
import type { T } from "@/lib/i18n/translate";
import { Terms } from "../_legal/terms";
import { Cancellation } from "../_legal/cancellation";
import { Privacy } from "../_legal/privacy";
import { AccessibilityStatement } from "../_legal/accessibility";
import { ContactBlock } from "../_legal/shared";

/*
  The terms, privacy, cancellation and accessibility documents are written and reviewed in Hebrew,
  and the Hebrew text is the binding one. English and Russian readers get a note saying so above the
  Hebrew document; everything around it (title, navigation, the contact page) is translated.
*/
const pages: Record<string, { title: string; legal: boolean; body: (s: Settings, t: T) => React.ReactNode }> = {
  terms: { title: "תקנון ותנאי שימוש", legal: true, body: (s) => <Terms s={s} /> },
  cancellation: { title: "מדיניות ביטולים והחזרים", legal: true, body: () => <Cancellation /> },
  privacy: { title: "מדיניות פרטיות", legal: true, body: () => <Privacy /> },
  accessibility: { title: "הצהרת נגישות", legal: true, body: () => <AccessibilityStatement /> },
  contact: {
    title: "צור קשר",
    legal: false,
    body: (_s, t) => (
      <>
        <p>
          {t("שאלה על הזמנה? הכי מהיר דרך כפתור ההודעה באזור")} <Link href="/bookings">{t("ההזמנות שלי")}</Link>.
        </p>
        <p>
          {t("מפעילים שרוצים להצטרף:")} <Link href="/operator/join">{t("טופס ההצטרפות")}</Link>.
        </p>
        <p>
          {t("מוסדות:")} <Link href="/institutions">{t("בקשה להצעות מחיר")}</Link>.
        </p>
        <h2>{t("פרטי התקשרות")}</h2>
        <ContactBlock t={t} />
        <p>
          {t("בעיית נגישות? פרטי הממונה על הנגישות ב")}
          <Link href="/info/accessibility">{t("הצהרת הנגישות")}</Link>.
        </p>
      </>
    ),
  },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = await getT();
  return { title: t(pages[slug]?.title ?? "מידע") };
}

export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) notFound();
  const t = await getT();
  const hebrewOnly = page.legal && t.locale !== "he";
  // Commission, deposit and payout figures in the terms come from the admin settings
  const settings = await getSettings();
  return (
    <article className="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
      <h1 className="text-[32px] font-extrabold tracking-tight">{t(page.title)}</h1>
      {hebrewOnly && (
        <p className="mt-4 flex gap-3 rounded-xl bg-accent-soft p-4 text-[15px] leading-relaxed text-accent-ink">
          <Languages aria-hidden className="mt-0.5 size-5 shrink-0" />
          <span>{t("המסמך הזה זמין בעברית בלבד, והנוסח העברי הוא המחייב. לשאלות עליו אפשר לפנות אלינו בכל שפה.")}</span>
        </p>
      )}
      <div
        dir={hebrewOnly ? "rtl" : undefined}
        lang={hebrewOnly ? "he" : undefined}
        className="mt-6 flex flex-col gap-4 text-[17px] leading-relaxed [&_.note]:rounded-xl [&_.note]:bg-sunken [&_.note]:p-4 [&_.note]:text-[15px] [&_.note]:text-muted [&_a]:font-semibold [&_a]:text-accent-ink [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-bold [&_li]:mt-1 [&_ol]:ps-6 [&_ul]:list-disc [&_ul]:ps-6"
      >
        {page.body(settings, t)}
      </div>
    </article>
  );
}
