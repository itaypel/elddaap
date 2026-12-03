import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { requireOperator, getOperatorBookings } from "@/lib/db";
import { CalendarView } from "./calendar-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("יומן זמינות") };
}

export default async function CalendarPage() {
  const op = await requireOperator();
  const bookings = await getOperatorBookings(op.id);
  return <CalendarView op={op} bookings={bookings} />;
}
