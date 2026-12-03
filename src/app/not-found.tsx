import Image from "next/image";
import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const t = await getT();
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-4 text-center">
      <Image src="/brand/allplay-icon-192.png" alt="" width={64} height={64} className="size-16" />
      <h1 className="mt-5 text-[28px] font-extrabold tracking-tight">{t("העמוד לא נמצא")}</h1>
      <p className="mt-2 text-[17px] text-muted">{t("ייתכן שהקישור ישן או שהמפעיל כבר לא פעיל. אפשר לחפש מחדש.")}</p>
      <div className="mt-6 flex gap-2">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-xl border border-line-strong bg-card px-5 font-semibold">
          {t("לדף הבית")}
        </Link>
        <Link href="/search" className="inline-flex min-h-11 items-center rounded-xl bg-accent px-5 font-semibold text-white">
          {t("חיפוש הפעלות")}
        </Link>
      </div>
    </main>
  );
}
