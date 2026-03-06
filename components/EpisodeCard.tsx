"use client";

import Link from "next/link";
import Image from "next/image";
import { type MouseEvent, useRef } from "react";
import { ContentItem } from "@/lib/data";
import MyListButton from "@/components/MyListButton";

type EpisodeCardProps = {
  item: ContentItem;
  progressSec?: number;
  inMyList?: boolean;
  seriesName?: string;
  detailHrefOverride?: string;
  playHrefOverride?: string;
};

function formatDuration(durationSec: number | null) {
  if (!durationSec) return "N/A";
  return `${Math.round(durationSec / 60)}m`;
}

function extractYear(releaseDate: Date | string | null) {
  if (!releaseDate) return "N/A";
  const date = new Date(releaseDate);
  if (Number.isNaN(date.getTime())) return "N/A";
  return String(date.getUTCFullYear());
}

export default function EpisodeCard({
  item,
  progressSec = 0,
  inMyList = false,
  seriesName,
  detailHrefOverride,
  playHrefOverride
}: EpisodeCardProps) {
  const progressRatio = item.duration_sec ? Math.min(100, Math.round((progressSec / item.duration_sec) * 100)) : 0;
  const isEpisode = item.content_kind === "EPISODE";
  const detailHref = detailHrefOverride ?? (item.content_kind === "SERIES" ? `/series/${item.id}` : `/watch/${item.slug}`);
  const playHref = playHrefOverride ?? (item.content_kind === "SERIES" ? `/series/${item.id}` : `/player/${item.id}`);
  const titleLabel = isEpisode ? `E${String(item.episode_no ?? 1).padStart(2, "0")} ${item.title}` : item.title;
  const cardRef = useRef<HTMLElement>(null);

  function onMouseMove(event: MouseEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 5;
    const ry = (x - 0.5) * 6;
    cardRef.current?.style.setProperty("--rx", `${rx}deg`);
    cardRef.current?.style.setProperty("--ry", `${ry}deg`);
  }

  function onMouseLeave() {
    cardRef.current?.style.setProperty("--rx", "0deg");
    cardRef.current?.style.setProperty("--ry", "0deg");
  }

  return (
    <article
      ref={cardRef}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="media-card group relative overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-lg shadow-black/30 hover:z-10 hover:border-white/35"
    >
      <Link href={detailHref} className="block">
        <div className="relative aspect-video w-full">
          <Image src={item.poster_url} alt={item.title} fill className="object-cover" sizes="(max-width: 1024px) 50vw, 260px" />
        </div>
      </Link>

      <div className="space-y-2 p-3">
        <h3 className="line-clamp-1 text-base font-medium">{titleLabel}</h3>
        <p className="text-sm text-gray-400">
          {item.category} • {extractYear(item.release_date)} • {formatDuration(item.duration_sec)}
        </p>
        {seriesName ? <p className="line-clamp-1 text-sm text-gray-400">Series: {seriesName}</p> : null}
      </div>

      {progressRatio > 0 ? (
        <div className="h-1 w-full overflow-hidden bg-white/20">
          <span className="block h-full bg-accent" style={{ width: `${progressRatio}%` }} />
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 transition group-hover:opacity-100" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition duration-300 group-hover:opacity-100">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-lg font-black text-black shadow-xl">▶</span>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex gap-2 opacity-0 transition group-hover:pointer-events-auto group-hover:opacity-100">
        <Link href={playHref} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-black">
          Play
        </Link>
        <MyListButton
          contentId={item.id}
          initialSaved={inMyList}
          className="rounded-full border border-white/35 bg-black/40 px-3 py-1.5 text-xs font-bold text-white"
        />
      </div>
    </article>
  );
}
