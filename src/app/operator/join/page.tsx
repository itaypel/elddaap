import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { redirect } from "next/navigation";
import { getMyOperator, getProfile, getUser } from "@/lib/db";
import { JoinView } from "./join-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
  title: t("הצטרפות כמפעיל"),
  description: t("הצטרפות חינם. יומן זמינות, ניהול הזמנות ותשלומים במקום אחד. משלמים עמלה רק על הזמנה שהושלמה."),
};
}

export default async function JoinPage() {
  if (await getMyOperator()) redirect("/operator");
  const [user, profile] = await Promise.all([getUser(), getProfile()]);
  // Signed-in visitors skip the account step; their details prefill the business form.
  const account = user ? { id: user.id, fullName: profile?.fullName ?? "", email: profile?.email ?? "", phone: profile?.phone ?? "" } : null;
  return <JoinView account={account} />;
}
