export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import CarouselRow from "@/components/CarouselRow";
import MyListButton from "@/components/MyListButton";
import {
  getAllSeries,
  getContentById,
  getEpisodesBySeriesId,
  getSeriesEpisodeProgressMap,
  getTrendingContents,
  getUserMyListContentIds
} from "@/lib/data";
import { getGuestIdFromCookie } from "@/lib/guest";
import { recommendMoreLikeThis } from "@/lib/recommend";

type SeriesDetailPageProps = {
  params: Promise<{ id: string }>;
};

function hasBadge(item: { badges: unknown; tags: string }, badge: string) {
  return Array.isArray(item.badges) ? item.badges.includes(badge) : item.tags.toLowerCase().includes(badge.toLowerCase());
}

export default async function SeriesDetailPage({ params }: SeriesDetailPageProps) {
  const { id } = await params;
  const series = await getContentById(id);
  if (!series) notFound();
  if (series.content_kind !== "SERIES") notFound();

  const guestId = await getGuestIdFromCookie();
  const [episodes, allSeries, trending, myListIds] = await Promise.all([
    getEpisodesBySeriesId(series.id),
    getAllSeries(),
    getTrendingContents(20),
    guestId ? getUserMyListContentIds(guestId) : Promise.resolve([])
  ]);

  const myListSet = new Set(myListIds);
  const episodeProgressMap = guestId ? await getSeriesEpisodeProgressMap(guestId, series.id) : {};

  const resumeEpisode =
    episodes.find((ep) => {
      const pos = episodeProgressMap[ep.id] ?? 0;
      return pos > 0 && pos < (ep.duration_sec ?? 0);
    }) ?? episodes[0];

  const playHref = resumeEpisode ? `/player/${resumeEpisode.id}` : "/home";
  const playLabel =
    resumeEpisode && (episodeProgressMap[resumeEpisode.id] ?? 0) > 0
      ? `Continue E${String(resumeEpisode.episode_no ?? 1).padStart(2, "0")}`
      : "Play";

  const tags = series.tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  const trendingSet = new Set(trending.map((item) => item.id));
  const moreLikeThis = recommendMoreLikeThis({
    target: series,
    candidates: allSeries.filter((item) => item.id !== series.id),
    trendingIds: trendingSet
  });

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-white/15 bg-panel">
        <div className="relative h-[60vh] min-h-[420px] w-full">
          <Image
            src={series.backdrop_url}
            alt={series.title}
            fill
            priority
            className="hero-bg scale-[1.03] object-cover opacity-80 blur-[1px]"
            sizes="100vw"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 space-y-4 p-6 md:p-10">
          <div className="flex flex-wrap gap-2">
            {hasBadge(series, "ORIGINAL") ? (
              <span className="rounded bg-gradient-to-r from-orange-500 to-red-500 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white">ORIGINAL</span>
            ) : null}
            {hasBadge(series, "MOTION_COMIC") || series.category === "Motion Comic" ? (
              <span className="rounded bg-gradient-to-r from-indigo-500 to-blue-500 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white">MOTION_COMIC</span>
            ) : null}
          </div>
          <h1 className="max-w-3xl text-4xl font-bold md:text-5xl">{series.title}</h1>
          <p className="clamp-2 max-w-3xl text-sm text-gray-300 md:text-base">{series.synopsis}</p>
          <div className="flex flex-wrap gap-2 text-xs text-muted">
            {tags.map((tag) => (
              <span key={tag} className="rounded-full border border-white/20 bg-white/5 px-2 py-1">
                {tag}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={playHref} className="play-glow rounded-full bg-accent px-6 py-2 text-sm font-extrabold text-black">
              {playLabel}
            </Link>
            <MyListButton contentId={series.id} initialSaved={myListSet.has(series.id)} />
          </div>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm">
        <h2 className="text-xl font-semibold">Season 1 Episodes</h2>
        <div className="space-y-3">
          {episodes.map((episode) => {
            const progress = episodeProgressMap[episode.id] ?? 0;
            const percent = episode.duration_sec ? Math.min(100, Math.round((progress / episode.duration_sec) * 100)) : 0;
            return (
              <article key={episode.id} className="rounded-2xl border border-white/10 bg-black/20 p-3 backdrop-blur-sm">
                <div className="grid gap-3 sm:grid-cols-[220px_minmax(0,1fr)]">
                  <Link href={`/player/${episode.id}`} className="block">
                    <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                      <Image
                        src={episode.poster_url}
                        alt={episode.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, 220px"
                      />
                    </div>
                  </Link>
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-base font-medium">
                        E{String(episode.episode_no ?? 1).padStart(2, "0")} {episode.title}
                      </p>
                      <p className="text-sm text-gray-400">{episode.duration_sec ? `${Math.round(episode.duration_sec / 60)}m` : "N/A"}</p>
                    </div>
                    <p className="line-clamp-1 text-sm text-gray-400">{episode.synopsis}</p>
                    <div className="h-1 w-full overflow-hidden rounded bg-white/20">
                      <span className="block h-full bg-accent" style={{ width: `${percent}%` }} />
                    </div>
                    <div>
                      <Link href={`/player/${episode.id}`} className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold">
                        {progress > 0 ? "Resume" : "Play"}
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
          {!episodes.length ? <p className="text-sm text-muted">No episodes available yet.</p> : null}
        </div>
      </section>

      <CarouselRow title="More Like This" items={moreLikeThis} myListSet={myListSet} cardType="series" />
    </div>
  );
}
