import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { requireOperator, getOperatorBookings, getOperatorPrivate, getSettings } from "@/lib/db";
import { IncomeView } from "./income-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("הכנסות") };
}

export default async function IncomePage() {
  const op = await requireOperator();
  const [bookings, settings, priv] = await Promise.all([getOperatorBookings(op.id), getSettings(), getOperatorPrivate(op.id)]);
  return <IncomeView bookings={bookings} settings={settings} bank={priv.bank} />;
}
