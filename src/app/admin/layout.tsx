import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { notFound } from "next/navigation";
import { getAdminData, getProfile } from "@/lib/db";
import { AdminNav } from "@/components/admin-chrome";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: { default: t("ניהול"), template: `%s · ${t("ניהול AllPlay")}` }, robots: { index: false } };
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();
  if (!profile?.isAdmin) notFound();
  const data = await getAdminData();
  const approvals = data.operators.filter((o) => o.status === "pending").length;

  return (
    <div className="min-h-dvh lg:flex">
      <AdminNav approvals={approvals} />
      <main id="main" className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 pt-6 pb-16 sm:px-6 lg:px-8 lg:pt-10">
        {children}
      </main>
    </div>
  );
}
