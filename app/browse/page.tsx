export const dynamic = "force-dynamic";

import Filters from "@/components/Filters";
import TitleGrid from "@/components/TitleGrid";
import { getAllContents, getUserMyListContentIds, getUserProgressMap } from "@/lib/data";
import { getGuestIdFromCookie } from "@/lib/guest";

type BrowsePageProps = {
  searchParams: Promise<{ category?: string; source?: string; tag?: string; view?: string }>;
};

export default async function BrowsePage({ searchParams }: BrowsePageProps) {
  const params = await searchParams;
  const category = params.category ?? "All";
  const source = params.source ?? "all";
  const tag = params.tag?.toLowerCase();
  const motionView = params.view === "episodes" ? "episodes" : "series";

  const allContents = await getAllContents();
  const guestId = await getGuestIdFromCookie();
  const progressMap = guestId ? await getUserProgressMap(guestId) : {};
  const myListSet = new Set(guestId ? await getUserMyListContentIds(guestId) : []);

  const categories = ["All", "Motion Comic", "Malay Drama", "Music Video", "Behind The Scene"];
  const filtered = allContents.filter((item) => {
    const byCategory = category === "All" ? true : item.category === category;
    const bySource = source === "all" ? true : item.source_platform === source;
    const byTag = tag ? item.tags.toLowerCase().includes(tag) : true;
    const byMotionView =
      category !== "Motion Comic"
        ? true
        : motionView === "episodes"
          ? item.content_kind === "EPISODE"
          : item.content_kind === "SERIES";
    return byCategory && bySource && byTag && byMotionView;
  });
  const items = [...filtered].sort((a, b) => {
    const rank = (kind: string) => (kind === "SERIES" ? 0 : kind === "EPISODE" ? 1 : 2);
    return rank(a.content_kind) - rank(b.content_kind);
  });

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold">Browse</h1>
        <Filters categories={categories} activeCategory={category} activeSource={source} activeMotionView={motionView} />
      </div>
      <TitleGrid items={items} progressMap={progressMap} myListSet={myListSet} />
    </div>
  );
}
