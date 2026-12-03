import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { ResetView } from "./reset-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("סיסמה חדשה"), robots: { index: false } };
}

export default function ResetPage() {
  return <ResetView />;
}
