import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { InstitutionsView } from "./institutions-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
  title: t("למוסדות"),
  description: t("בקשה אחת, הצעות מחיר מכמה מפעילים. לבתי ספר, קייטנות, מתנ״סים, רשויות וועדי עובדים."),
};
}

export default function InstitutionsPage() {
  return <InstitutionsView />;
}
