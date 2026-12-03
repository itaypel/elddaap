import Link from "next/link";
import { isPlaceholder, legal } from "@/lib/legal";
import type { T } from "@/lib/i18n/translate";

/** A business detail from lib/legal.ts. Unfilled values are highlighted so they can't ship unnoticed. */
export function D({ v, ltr }: { v: string; ltr?: boolean }) {
  if (isPlaceholder(v)) return <mark className="rounded bg-warning-soft px-1 font-semibold text-warning">{v}</mark>;
  return ltr ? <bdi dir="ltr">{v}</bdi> : <>{v}</>;
}

export function Updated({ date }: { date: string }) {
  return <p className="text-[15px] text-muted">עדכון אחרון: {date}</p>;
}

/**
 * Who we are and how to reach us, in one block reused by every legal page.
 * The legal documents are Hebrew-only, so it stays Hebrew unless a translator is passed (the contact page).
 */
export function ContactBlock({ t = (s: string) => s }: { t?: T | ((s: string) => string) }) {
  return (
    <ul className="!list-none !ps-0 flex flex-col gap-1">
      <li>
        {t("מפעילת האתר:")} <D v={legal.entity} />, <D v={legal.entityId} />
      </li>
      <li>
        {t("כתובת:")} <D v={legal.address} />
      </li>
      <li>
        {t("טלפון:")} <D v={legal.phone} ltr />
      </li>
      <li>
        {t("אימייל:")} <D v={legal.email} ltr />
      </li>
    </ul>
  );
}

/**
 * The statutory cancellation right for a distance sale (Consumer Protection Law §14ג, §14ה and
 * the 2010 cancellation regulations). Operators' own policies sit on top of this, never below it.
 */
export function StatutoryCancellation() {
  return (
    <>
      <p>
        ההזמנה באתר היא עסקת מכר מרחוק לפי חוק הגנת הצרכן, התשמ״א-1981. לכן, בנוסף למדיניות של המפעיל ובלי לגרוע ממנה, עומדת לכם זכות
        ביטול לפי החוק:
      </p>
      <ul>
        <li>
          אפשר לבטל בתוך <strong>14 ימים</strong> מיום ביצוע ההזמנה (התשלום) או מיום קבלת מסמך פרטי העסקה, המאוחר מביניהם,{" "}
          <strong>ובלבד שהביטול נעשה 7 ימים לפחות, שאינם ימי מנוחה, לפני מועד ההפעלה</strong>.
        </li>
        <li>
          במקרה כזה יוחזר לכם הסכום ששולם, בניכוי דמי ביטול של <strong>5% ממחיר העסקה או 100 ₪, הנמוך מביניהם</strong>.
        </li>
        <li>אם הביטול נובע מפגם, מאי־התאמה למה שפורסם, מאי־קיום ההפעלה במועד או מהפרה אחרת של המפעיל, ההחזר מלא ובלי דמי ביטול.</li>
        <li>
          אדם עם מוגבלות, אזרח ותיק (בן 65 ומעלה) ועולה חדש (עד 5 שנים מקבלת המעמד) רשאים, כשההזמנה כללה שיחה עם המפעיל או איתנו,
          לבטל בתוך 4 חודשים מיום ההזמנה, בכפוף לתנאי החוק ולמועד ההפעלה. ייתכן שנבקש תעודה מתאימה.
        </li>
        <li>ההחזר יבוצע לאמצעי התשלום המקורי בתוך 14 ימים מיום קבלת הודעת הביטול.</li>
      </ul>
      <p>כשמדיניות הביטול של המפעיל מיטיבה איתכם יותר מהחוק, חלה מדיניות המפעיל. היא אף פעם לא מצמצמת את הזכות שבחוק.</p>
      <h3 className="mt-2 text-[17px] font-bold">איך מבטלים</h3>
      <p>
        בקשה שעוד לא שולמה מבטלים בכפתור הביטול בעמוד <Link href="/bookings">ההזמנות שלי</Link>. הזמנה ששולמה מבטלים בכל אחת מהדרכים:
        באימייל <D v={legal.email} ltr />, בטלפון <D v={legal.phone} ltr /> או בדואר לכתובת <D v={legal.address} />. בהודעה כתבו שם מלא
        ומספר הזמנה. לא נדרש לנמק.
      </p>
    </>
  );
}
