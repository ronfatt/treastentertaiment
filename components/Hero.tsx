import Link from "next/link";
import Image from "next/image";
import { ContentItem } from "@/lib/data";
import MyListButton from "@/components/MyListButton";

type HeroProps = {
  item: ContentItem;
  inMyList?: boolean;
  playHref?: string;
  detailHref?: string;
};

function hasBadge(item: ContentItem, badge: string) {
  return Array.isArray(item.badges) ? item.badges.includes(badge) : false;
}

export default function Hero({ item, inMyList = false, playHref, detailHref }: HeroProps) {
  const isSeries = item.content_kind === "SERIES";
  const isMotionComic = item.category === "Motion Comic" || hasBadge(item, "MOTION_COMIC");
  const isOriginal = hasBadge(item, "ORIGINAL") || item.tags.toLowerCase().includes("original");

  const finalPlayHref = playHref ?? (isSeries ? `/series/${item.id}` : `/player/${item.id}`);
  const finalDetailHref = detailHref ?? (isSeries ? `/series/${item.id}` : `/watch/${item.slug}`);
  const trailerUrl =
    item.source_platform === "youtube" && item.source_video_id
      ? `https://www.youtube.com/embed/${item.source_video_id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${item.source_video_id}&modestbranding=1&rel=0`
      : null;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/15 bg-panel">
      <div className="relative h-[440px] w-full">
        <Image src={item.backdrop_url} alt={item.title} fill priority className="hero-bg object-cover opacity-75" sizes="100vw" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/40 to-transparent" />
      <div className="absolute inset-0 grid items-end gap-6 p-6 md:grid-cols-[1.2fr_0.8fr] md:p-10">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {isOriginal ? (
              <span className="rounded bg-red-600 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white">TREAST ORIGINAL</span>
            ) : null}
            {isMotionComic ? (
              <span className="rounded bg-orange-500 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-black">MOTION COMIC</span>
            ) : null}
            {isSeries ? (
              <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">SERIES</span>
            ) : null}
          </div>
          <h1 className="max-w-3xl text-4xl font-bold md:text-5xl">{item.title}</h1>
          <p className="clamp-2 max-w-2xl text-sm text-gray-300 md:text-base">{item.synopsis}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href={finalPlayHref} className="play-glow rounded-full bg-accent px-6 py-2 text-sm font-extrabold text-black">
              ▶ Play
            </Link>
            <MyListButton
              contentId={item.id}
              initialSaved={inMyList}
              className="rounded-full border border-white/30 bg-black/40 px-6 py-2 text-sm font-bold transition hover:bg-black/60"
            />
            <Link href={finalDetailHref} className="rounded-full border border-white/30 bg-white/10 px-6 py-2 text-sm font-bold transition hover:bg-white/15">
              ⓘ Details
            </Link>
          </div>
        </div>

        <div className="hidden md:block">
          <div className="overflow-hidden rounded-xl border border-white/20 bg-black/70 shadow-2xl shadow-black/50">
            {trailerUrl ? (
              <iframe
                src={trailerUrl}
                title={`hero-trailer-${item.id}`}
                className="aspect-video w-full"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <Image src={item.poster_url} alt={item.title} width={640} height={360} className="h-auto w-full object-cover" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
