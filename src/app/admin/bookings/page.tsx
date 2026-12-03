import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { getAdminData } from "@/lib/db";
import { AdminBookings, AdminCommissions } from "@/components/admin-bookings";
import { PageTitle } from "@/components/ui";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("הזמנות ותשלומים") };
}

export default async function AdminBookingsPage() {
  const t = await getT();
  const { bookings, settings } = await getAdminData();
  return (
    <>
      <PageTitle title={t("הזמנות ותשלומים")} sub={t("כל ההזמנות בפלטפורמה, התשלומים והעמלות")} />
      <div className="mt-6 flex flex-col gap-4">
        <AdminBookings bookings={bookings} commission={settings.commission} />
        <AdminCommissions bookings={bookings} settings={settings} />
      </div>
    </>
  );
}
