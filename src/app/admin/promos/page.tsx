import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { PromosView } from "./promos-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("מבצעים וקידום") };
}

export default function PromosPage() {
  return <PromosView />;
}
