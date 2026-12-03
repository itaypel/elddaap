import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { getAdminData } from "@/lib/db";
import { SettingsView } from "./settings-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("עמלות והגדרות") };
}

export default async function AdminSettingsPage() {
  const { operators, categories, settings } = await getAdminData();
  return <SettingsView operators={operators} categories={categories} settings={settings} />;
}
