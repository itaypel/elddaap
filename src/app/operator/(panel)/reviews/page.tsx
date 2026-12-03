import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { requireOperator } from "@/lib/db";
import { ReviewsView } from "./reviews-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("דירוגים") };
}

export default async function ReviewsPage() {
  const op = await requireOperator();
  return <ReviewsView op={op} />;
}
