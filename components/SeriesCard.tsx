"use client";

import Link from "next/link";
import Image from "next/image";
import { type MouseEvent, useRef } from "react";
import { ContentItem } from "@/lib/data";
import MyListButton from "@/components/MyListButton";

type SeriesCardProps = {
  item: ContentItem;
  inMyList?: boolean;
};

function parseBadges(item: ContentItem): string[] {
  return Array.isArray(item.badges) ? item.badges.filter((badge) => typeof badge === "string") : [];
}

function parseGenreTags(item: ContentItem): string[] {
  return item.tags
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => !!tag && !["original", "motion-comic", "motion_comic", "series", "episode"].includes(tag.toLowerCase()))
    .slice(0, 2);
}

export default function SeriesCard({ item, inMyList = false }: SeriesCardProps) {
  const badges = parseBadges(item);
  const genreTags = parseGenreTags(item);
  const showOriginal = badges.includes("ORIGINAL");
  const showMotionComic = badges.includes("MOTION_COMIC");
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
      <Link href={`/series/${item.id}`} className="block">
        <div className="relative aspect-video w-full">
          <Image src={item.poster_url} alt={item.title} fill className="object-cover" sizes="(max-width: 1024px) 50vw, 260px" />
        </div>
      </Link>

      <div className="pointer-events-none absolute left-2 top-2 flex gap-1">
        {showOriginal ? (
          <span className="rounded bg-gradient-to-r from-orange-500 to-red-500 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
            ORIGINAL
          </span>
        ) : null}
        {showMotionComic ? (
          <span className="rounded bg-gradient-to-r from-indigo-500 to-blue-500 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
            MOTION COMIC
          </span>
        ) : null}
      </div>

      <div className="space-y-2 p-3">
        <h3 className="line-clamp-1 text-base font-medium">{item.title}</h3>
        <div className="flex flex-wrap gap-1">
          {genreTags.length ? (
            genreTags.map((tag) => (
              <span key={tag} className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-gray-400">
                {tag}
              </span>
            ))
          ) : (
            <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-gray-400">
              {item.category}
            </span>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 transition group-hover:opacity-100" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition duration-300 group-hover:opacity-100">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-lg font-black text-black shadow-xl">▶</span>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex gap-2 opacity-0 transition group-hover:pointer-events-auto group-hover:opacity-100">
        <Link href={`/series/${item.id}`} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-black">
          Play
        </Link>
        <MyListButton
          contentId={item.id}
          initialSaved={inMyList}
          unsavedLabel="+My List"
          savedLabel="In My List"
          className="rounded-full border border-white/35 bg-black/40 px-3 py-1.5 text-xs font-bold text-white"
        />
      </div>
    </article>
  );
}
