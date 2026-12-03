import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { getAdminData } from "@/lib/db";
import { ApprovalsView } from "./approvals-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("אישורים ובקרה") };
}

export default async function ApprovalsPage() {
  const { operators } = await getAdminData();
  return <ApprovalsView operators={operators} />;
}
