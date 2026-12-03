import { Suspense } from "react";
import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { LoginView } from "./login-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("כניסה"), robots: { index: false } };
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginView />
    </Suspense>
  );
}
