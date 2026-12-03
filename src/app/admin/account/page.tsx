import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { getProfile } from "@/lib/db";
import { AccountView } from "./account-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("החשבון שלי") };
}

export default async function AccountPage() {
  const profile = (await getProfile())!;
  return <AccountView key={profile.username ?? ""} profile={profile} />;
}
