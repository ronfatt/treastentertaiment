export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import PlayerFrame from "@/components/PlayerFrame";
import PlayerClient from "@/app/player/[id]/PlayerClient";
import {
  getContentById,
  getLastPosition,
  getNextEpisodeInSeries,
  getSeriesById,
  resolveEpisodeForSeriesPlayback
} from "@/lib/data";
import { getGuestIdFromCookie } from "@/lib/guest";

type PlayerPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PlayerPage({ params }: PlayerPageProps) {
  const { id } = await params;
  const content = await getContentById(id);
  if (!content) notFound();

  if (content.content_kind === "SERIES") {
    const guestId = await getGuestIdFromCookie();
    const episode = await resolveEpisodeForSeriesPlayback(content.id, guestId);
    if (!episode) notFound();
    redirect(`/player/${episode.id}`);
  }

  const guestId = await getGuestIdFromCookie();
  const progress = guestId ? await getLastPosition(guestId, content.id) : null;
  const lastPosition = progress?.last_position ?? 0;
  const series = content.series_id ? await getSeriesById(content.series_id) : null;
  const nextEpisode = await getNextEpisodeInSeries(content);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold">{content.title}</h1>
        <p className="text-sm text-muted">
          {content.category} · source: {content.source_platform}
          {series ? ` · series: ${series.title}` : ""}
        </p>
      </div>

      <PlayerFrame content={content} />
      <PlayerClient content={content} initialLastPositionSec={lastPosition} />

      <div className="flex flex-wrap gap-3">
        {nextEpisode ? (
          <Link href={`/player/${nextEpisode.id}`} className="rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-bold">
            Next Episode
          </Link>
        ) : null}
        {series ? (
          <Link href={`/series/${series.id}`} className="rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-bold">
            Back to Series
          </Link>
        ) : (
          <Link href={`/watch/${content.slug}`} className="rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-bold">
            Back to Detail
          </Link>
        )}
        <a href={content.source_url} target="_blank" rel="noreferrer" className="rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-bold">
          Open Source Link
        </a>
      </div>
    </div>
  );
}
