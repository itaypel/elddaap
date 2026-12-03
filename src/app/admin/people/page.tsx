import { Suspense } from "react";
import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { getAdminData } from "@/lib/db";
import { PeopleView } from "./people-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("לקוחות ומפעילים") };
}

export default async function PeoplePage() {
  const { operators, bookings, leads } = await getAdminData();
  return (
    <Suspense>
      <PeopleView operators={operators} bookings={bookings} leads={leads} />
    </Suspense>
  );
}
