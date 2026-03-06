"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ContentItem } from "@/lib/data";
import MyListButton from "@/components/MyListButton";

type ComingSoonCardProps = {
  item: ContentItem;
  inMyList?: boolean;
};

function formatDate(dateValue: Date | string | null) {
  if (!dateValue) return "TBA";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "TBA";
  return date.toLocaleDateString("en-MY", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function getCountdownMs(targetDate: Date | string | null) {
  if (!targetDate) return 0;
  const timestamp = new Date(targetDate).getTime();
  if (Number.isNaN(timestamp)) return 0;
  return Math.max(0, timestamp - Date.now());
}

function formatCountdown(ms: number) {
  if (ms <= 0) return "Live now";
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export default function ComingSoonCard({ item, inMyList = false }: ComingSoonCardProps) {
  const initial = useMemo(() => getCountdownMs(item.release_date), [item.release_date]);
  const [countdownMs, setCountdownMs] = useState(initial);

  useEffect(() => {
    setCountdownMs(getCountdownMs(item.release_date));
    const timer = setInterval(() => {
      setCountdownMs(getCountdownMs(item.release_date));
    }, 1000 * 30);
    return () => clearInterval(timer);
  }, [item.release_date]);

  const detailHref = item.content_kind === "SERIES" ? `/series/${item.id}` : `/watch/${item.slug}`;

  return (
    <article className="overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-lg shadow-black/30">
      <Link href={detailHref} className="block">
        <div className="relative aspect-video w-full">
          <Image src={item.poster_url} alt={item.title} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 420px" />
        </div>
      </Link>
      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wide">
          <span className="rounded bg-orange-500/20 px-2 py-0.5 font-bold text-orange-200">Coming Soon</span>
          <span className="rounded bg-white/10 px-2 py-0.5 font-semibold text-gray-300">{formatDate(item.release_date)}</span>
          <span className="rounded bg-white/10 px-2 py-0.5 font-semibold text-gray-300">{formatCountdown(countdownMs)}</span>
        </div>
        <h3 className="line-clamp-1 text-base font-semibold">{item.title}</h3>
        <p className="line-clamp-2 text-sm text-gray-400">{item.synopsis}</p>
        <div className="flex flex-wrap gap-2">
          <MyListButton
            contentId={item.id}
            initialSaved={inMyList}
            unsavedLabel="Reserve"
            savedLabel="Reserved"
            className="rounded-full border border-orange-300/40 bg-orange-500/15 px-4 py-2 text-xs font-bold text-orange-200"
          />
          <Link href={detailHref} className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold">
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
