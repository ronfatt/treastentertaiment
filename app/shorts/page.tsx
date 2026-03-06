export const dynamic = "force-dynamic";

import ShortsFeed from "@/app/shorts/ShortsFeed";
import { getShortsContents } from "@/lib/data";

export default async function ShortsPage() {
  const shorts = await getShortsContents(30);

  if (!shorts.length) {
    return (
      <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-dashed border-white/20 bg-white/5 p-6 text-sm text-muted">
        <h1 className="text-2xl font-bold text-white">Shorts</h1>
        <p>No shorts available yet. Add short-form videos (or tags: short/reel/clip) to populate this feed.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mx-auto flex w-full max-w-xl items-center justify-between">
        <h1 className="text-2xl font-bold">Shorts</h1>
        <p className="text-xs uppercase tracking-wide text-muted">{shorts.length} clips</p>
      </div>
      <ShortsFeed items={shorts} />
    </div>
  );
}
