"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ContentItem } from "@/lib/data";
import { trackClientEvent } from "@/lib/analytics";

type ShortsFeedProps = {
  items: ContentItem[];
};

function getEmbedUrl(content: ContentItem, autoplay: boolean) {
  if (content.source_platform === "youtube" && content.source_video_id) {
    return `https://www.youtube.com/embed/${content.source_video_id}?autoplay=${autoplay ? 1 : 0}&mute=1&playsinline=1&rel=0&modestbranding=1`;
  }
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(content.source_url)}&show_text=false&autoplay=${autoplay ? "true" : "false"}`;
}

function toCtaHref(item: ContentItem) {
  if (item.series_id) return `/series/${item.series_id}`;
  return `/watch/${item.slug}`;
}

function toCtaLabel(item: ContentItem) {
  if (item.series_id) return "Watch Full Series";
  return "Watch Detail";
}

export default function ShortsFeed({ items }: ShortsFeedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const viewedIds = useRef<Set<string>>(new Set());

  const ids = useMemo(() => items.map((item) => item.id), [items]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const sections = Array.from(root.querySelectorAll<HTMLElement>("[data-short-index]"));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let maxRatio = 0;
        let nextIndex = activeIndex;

        for (const entry of entries) {
          const idx = Number((entry.target as HTMLElement).dataset.shortIndex ?? 0);
          if (entry.intersectionRatio > maxRatio) {
            maxRatio = entry.intersectionRatio;
            nextIndex = idx;
          }
        }

        if (maxRatio >= 0.55) {
          setActiveIndex(nextIndex);
        }
      },
      { root, threshold: [0.35, 0.55, 0.75] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [activeIndex, ids]);

  useEffect(() => {
    const item = items[activeIndex];
    if (!item) return;
    if (viewedIds.current.has(item.id)) return;
    viewedIds.current.add(item.id);
    trackClientEvent({ event: "view", contentId: item.id }).catch(() => undefined);
  }, [activeIndex, items]);

  return (
    <div className="mx-auto w-full max-w-xl">
      <div ref={containerRef} className="h-[calc(100vh-9rem)] snap-y snap-mandatory overflow-y-auto overscroll-y-contain rounded-2xl border border-white/10 bg-black/35">
        {items.map((item, index) => {
          const isActive = index === activeIndex;
          const ctaHref = toCtaHref(item);
          const ctaLabel = toCtaLabel(item);

          return (
            <section key={item.id} data-short-index={index} className="relative h-[calc(100vh-9rem)] snap-start">
              <iframe
                title={`short-${item.id}`}
                src={getEmbedUrl(item, isActive)}
                className="h-full w-full"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 z-10 space-y-3 p-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">TREAST Shorts</p>
                  <h2 className="line-clamp-2 text-lg font-bold">{item.title}</h2>
                  <p className="line-clamp-2 text-sm text-gray-300">{item.synopsis}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={ctaHref} className="rounded-full bg-accent px-4 py-2 text-xs font-extrabold text-black">
                    {ctaLabel}
                  </Link>
                  <Link href={`/player/${item.id}`} className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold">
                    Open Player
                  </Link>
                </div>

                {index === 0 ? (
                  <p className="text-[11px] uppercase tracking-wide text-gray-400">Swipe up for next short</p>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
