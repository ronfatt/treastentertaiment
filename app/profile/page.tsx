export const dynamic = "force-dynamic";

import { getGuestIdFromCookie } from "@/lib/guest";
import { getUserById } from "@/lib/data";
import { prisma } from "@/lib/prisma";

export default async function ProfilePage() {
  const guestId = await getGuestIdFromCookie();
  if (!guestId) {
    return <div className="rounded-xl border border-dashed border-white/20 p-6 text-sm text-muted">Guest profile is initializing.</div>;
  }

  const [user, listCount, progressCount] = await Promise.all([
    getUserById(guestId),
    prisma.userList.count({ where: { user_id: guestId, list_type: "MY_LIST" } }),
    prisma.userProgress.count({ where: { user_id: guestId, is_completed: true } })
  ]);

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Profile</h1>
      <section className="max-w-xl space-y-4 rounded-2xl border border-white/15 bg-panel p-6">
        <p className="text-sm text-muted">Guest ID</p>
        <p className="break-all text-sm">{guestId}</p>
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/15 bg-white/5 p-3 text-center">
            <p className="text-2xl font-bold">{listCount}</p>
            <p className="text-xs text-muted">My List</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 p-3 text-center">
            <p className="text-2xl font-bold">{progressCount}</p>
            <p className="text-xs text-muted">Completed</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 p-3 text-center">
            <p className="text-2xl font-bold">{user?.country ?? "MY"}</p>
            <p className="text-xs text-muted">Region</p>
          </div>
        </div>
      </section>
    </div>
  );
}
