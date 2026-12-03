import { Suspense } from "react";
import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { getCatalog } from "@/lib/db";
import { SearchView } from "./search-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("חיפוש הפעלות") };
}

export default async function SearchPage() {
  const t = await getT();
  const { operators, activeCategories } = await getCatalog();
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-muted sm:px-6">{t("טוען תוצאות…")}</div>}>
      <SearchView operators={operators} activeCategories={activeCategories} />
    </Suspense>
  );
}
