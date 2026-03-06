export const dynamic = "force-dynamic";

import { notFound, redirect } from "next/navigation";
import { getContentById } from "@/lib/data";

type TitleDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function TitleDetailPage({ params }: TitleDetailPageProps) {
  const { id } = await params;
  const content = await getContentById(id);
  if (!content) notFound();
  if (content.content_kind === "SERIES") {
    redirect(`/series/${content.id}`);
  }
  redirect(`/watch/${content.slug}`);
}
