export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import CarouselRow from "@/components/CarouselRow";
import MyListButton from "@/components/MyListButton";
import TrackView from "@/components/TrackView";
import {
  getAllContents,
  getContentBySlug,
  getTrendingContents,
  getUserMyListContentIds,
  getUserProgressMap
} from "@/lib/data";
import { extractArtists, toArtistSlug } from "@/lib/artists";
import { getGuestIdFromCookie } from "@/lib/guest";
import { recommendMoreLikeThis } from "@/lib/recommend";

type WatchPageProps = {
  params: Promise<{ slug: string }>;
};

function getSiteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "https://treast-web.vercel.app";
}

function toIsoDuration(durationSec?: number | null) {
  const total = Math.max(0, durationSec ?? 0);
  if (total === 0) return undefined;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `PT${hours ? `${hours}H` : ""}${minutes ? `${minutes}M` : ""}${seconds ? `${seconds}S` : ""}`;
}

export async function generateMetadata({ params }: WatchPageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = await getContentBySlug(slug);
  if (!content) {
    return {
      title: "TREAST+",
      description: "TREAST+ Entertainment Hub"
    };
  }

  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/watch/${content.slug}`;
  const title = `${content.title} | TREAST+`;
  const description = content.synopsis || content.description || "Watch on TREAST+";

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "video.episode",
      title,
      description,
      url,
      siteName: "TREAST+",
      images: [{ url: content.backdrop_url }]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [content.poster_url]
    }
  };
}

export default async function WatchPage({ params }: WatchPageProps) {
  const { slug } = await params;
  const content = await getContentBySlug(slug);
  if (!content) notFound();
  if (content.content_kind === "SERIES") {
    redirect(`/series/${content.id}`);
  }

  const guestId = await getGuestIdFromCookie();
  const progressMap = guestId ? await getUserProgressMap(guestId) : {};
  const myListIds = guestId ? await getUserMyListContentIds(guestId) : [];
  const myListSet = new Set(myListIds);

  const [allContents, trending] = await Promise.all([getAllContents(), getTrendingContents(20)]);
  const trendingSet = new Set(trending.map((item) => item.id));
  const moreLikeThis = recommendMoreLikeThis({
    target: content,
    candidates: allContents,
    trendingIds: trendingSet
  });

  const tags = content.tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  const artists = extractArtists(content);

  const siteUrl = getSiteUrl();
  const watchUrl = `${siteUrl}/watch/${content.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: content.title,
    description: content.synopsis || content.description || "",
    thumbnailUrl: [content.poster_url],
    uploadDate: content.release_date ? content.release_date.toISOString() : undefined,
    duration: toIsoDuration(content.duration_sec),
    contentUrl: watchUrl,
    embedUrl: `${siteUrl}/player/${content.id}`,
    genre: [content.category, ...tags.slice(0, 3)],
    publisher: {
      "@type": "Organization",
      name: "TREAST+"
    }
  };

  return (
    <div className="space-y-8">
      <TrackView contentId={content.id} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="relative overflow-hidden rounded-2xl border border-white/15 bg-panel">
        <div className="relative h-[420px] w-full">
          <Image src={content.backdrop_url} alt={content.title} fill priority className="object-cover opacity-75" sizes="100vw" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/45 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 space-y-4 p-6 md:p-10">
          <h1 className="max-w-3xl text-3xl font-extrabold md:text-5xl">{content.title}</h1>
          <p className="line-clamp-2 max-w-3xl text-sm text-slate-200 md:text-base">{content.synopsis}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="rounded-full border border-white/20 bg-white/5 px-2 py-1">{content.category}</span>
            <span className="rounded-full border border-white/20 bg-white/5 px-2 py-1">
              {content.duration_sec ? `${Math.round(content.duration_sec / 60)}m` : "N/A"}
            </span>
            <span className="rounded-full border border-white/20 bg-white/5 px-2 py-1">{content.source_platform}</span>
            {tags.map((tag) => (
              <span key={tag} className="rounded-full border border-white/20 bg-white/5 px-2 py-1">
                {tag}
              </span>
            ))}
          </div>
          {artists.length ? (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="text-gray-300">Artist:</span>
              {artists.map((artist) => (
                <Link
                  key={artist}
                  href={`/artist/${toArtistSlug(artist)}`}
                  className="rounded-full border border-orange-400/45 bg-orange-500/10 px-2 py-1 text-orange-200"
                >
                  {artist}
                </Link>
              ))}
            </div>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Link href={`/player/${content.id}`} className="rounded-full bg-white px-6 py-2 text-sm font-extrabold text-black">
              Play
            </Link>
            <MyListButton contentId={content.id} initialSaved={myListSet.has(content.id)} />
          </div>
        </div>
      </section>

      <CarouselRow title="More Like This" items={moreLikeThis} progressMap={progressMap} myListSet={myListSet} />
    </div>
  );
}
