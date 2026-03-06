export const dynamic = "force-dynamic";

import ComingSoonCard from "@/components/ComingSoonCard";
import { getComingSoonContents, getUserMyListContentIds } from "@/lib/data";
import { getGuestIdFromCookie } from "@/lib/guest";

export default async function ComingSoonPage() {
  const [comingSoon, guestId] = await Promise.all([getComingSoonContents(36), getGuestIdFromCookie()]);
  const myListIds = guestId ? await getUserMyListContentIds(guestId) : [];
  const myListSet = new Set(myListIds);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-widest text-orange-300">Release Calendar</p>
        <h1 className="text-3xl font-bold">Coming Soon</h1>
        <p className="text-sm text-muted">Upcoming TREAST releases. Reserve titles to get back to them quickly.</p>
      </div>

      {comingSoon.length ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {comingSoon.map((item) => (
            <ComingSoonCard key={item.id} item={item} inMyList={myListSet.has(item.id)} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-white/20 p-6 text-sm text-muted">No scheduled releases yet.</div>
      )}
    </div>
  );
}
