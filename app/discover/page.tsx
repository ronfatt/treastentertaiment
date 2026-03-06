export const dynamic = "force-dynamic";

import TitleGrid from "@/components/TitleGrid";
import { getAllContents, getUserMyListContentIds, getUserProgressMap } from "@/lib/data";
import { getGuestIdFromCookie } from "@/lib/guest";

export default async function DiscoverPage() {
  const allContents = await getAllContents();
  const guestId = await getGuestIdFromCookie();
  const progressMap = guestId ? await getUserProgressMap(guestId) : {};
  const myListIds = guestId ? await getUserMyListContentIds(guestId) : [];
  const myListSet = new Set(myListIds);

  const discoverItems = [...allContents]
    .sort((a, b) => {
      const aScore = (myListSet.has(a.id) ? 0 : 2) + ((progressMap[a.id] ?? 0) > 0 ? 1 : 0);
      const bScore = (myListSet.has(b.id) ? 0 : 2) + ((progressMap[b.id] ?? 0) > 0 ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 40);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-widest text-orange-300">AI Discovery</p>
        <h1 className="text-3xl font-bold">Discover</h1>
        <p className="text-sm text-muted">Because you watched • You may like</p>
      </div>
      <TitleGrid items={discoverItems} progressMap={progressMap} myListSet={myListSet} />
    </div>
  );
}
