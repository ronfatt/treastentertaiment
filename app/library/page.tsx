export const dynamic = "force-dynamic";

import CarouselRow from "@/components/CarouselRow";
import EpisodeCard from "@/components/EpisodeCard";
import SeriesCard from "@/components/SeriesCard";
import {
  getContinueWatchingEpisodes,
  getUserMyListWithSeries,
  getUserProgressMap,
  getWatchHistory
} from "@/lib/data";
import { getGuestIdFromCookie } from "@/lib/guest";

export default async function LibraryPage() {
  const guestId = await getGuestIdFromCookie();
  if (!guestId) {
    return (
      <div className="rounded-xl border border-dashed border-white/20 p-6 text-sm text-muted">
        Initializing guest profile. Refresh this page in a moment.
      </div>
    );
  }

  const [progressMap, continueRows, myListRows, historyRows] = await Promise.all([
    getUserProgressMap(guestId),
    getContinueWatchingEpisodes(guestId),
    getUserMyListWithSeries(guestId),
    getWatchHistory(guestId)
  ]);

  const historyItems = historyRows.map((row) => row.content);
  const myListSet = new Set(myListRows.map((row) => row.content.id));

  const myListSeries = myListRows
    .filter((row) => row.content.content_kind === "SERIES")
    .map((row) => row.content);
  const myListEpisodes = myListRows
    .filter((row) => row.content.content_kind === "EPISODE")
    .map((row) => ({ episode: row.content, series: row.series }));

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">Library</h1>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">Continue Watching</h2>
        {continueRows.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {continueRows.map((row) => (
              <EpisodeCard
                key={row.content.id}
                item={row.content}
                progressSec={progressMap[row.content.id] ?? row.last_position}
                inMyList={myListSet.has(row.content.id)}
                seriesName={row.series?.title}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/20 p-6 text-sm text-muted">No continue watching items yet.</div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">My List</h2>
        {myListRows.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {myListSeries.map((item) => (
              <SeriesCard key={item.id} item={item} inMyList={true} />
            ))}
            {myListEpisodes.map(({ episode, series }) => (
              <EpisodeCard
                key={episode.id}
                item={episode}
                progressSec={progressMap[episode.id] ?? 0}
                inMyList={true}
                seriesName={series?.title}
                detailHrefOverride={series ? `/series/${series.id}` : `/title/${episode.id}`}
                playHrefOverride={series ? `/series/${series.id}` : `/player/${episode.id}`}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/20 p-6 text-sm text-muted">Your My List is empty.</div>
        )}
      </section>

      <CarouselRow title="History" items={historyItems} progressMap={progressMap} myListSet={myListSet} />
    </div>
  );
}
