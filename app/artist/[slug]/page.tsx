export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import TitleGrid from "@/components/TitleGrid";
import { getAllContents, getUserMyListContentIds, getUserProgressMap } from "@/lib/data";
import { getGuestIdFromCookie } from "@/lib/guest";
import { getArtistProfileBySlug } from "@/lib/artists";

type ArtistPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ArtistPageProps): Promise<Metadata> {
  const { slug } = await params;
  const all = await getAllContents();
  const artist = getArtistProfileBySlug(all, slug);
  if (!artist) {
    return {
      title: "Artist | TREAST+"
    };
  }
  return {
    title: `${artist.name} | TREAST+ Artist`,
    description: `Watch ${artist.name} music videos, drama appearances and shorts on TREAST+`
  };
}

export default async function ArtistPage({ params }: ArtistPageProps) {
  const { slug } = await params;
  const allContents = await getAllContents();
  const artist = getArtistProfileBySlug(allContents, slug);
  if (!artist) notFound();

  const guestId = await getGuestIdFromCookie();
  const progressMap = guestId ? await getUserProgressMap(guestId) : {};
  const myListIds = guestId ? await getUserMyListContentIds(guestId) : [];
  const myListSet = new Set(myListIds);

  const hero = artist.hero;
  const allArtistTitles = Array.from(
    new Map([...artist.musicVideos, ...artist.dramas, ...artist.shorts, ...artist.interviews].map((item) => [item.id, item])).values()
  );

  return (
    <div className="space-y-8">
      {hero ? (
        <section className="relative overflow-hidden rounded-2xl border border-white/15 bg-panel">
          <div className="relative h-[360px] w-full">
            <Image src={hero.backdrop_url} alt={artist.name} fill priority className="object-cover opacity-70" sizes="100vw" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 space-y-4 p-6 md:p-10">
            <p className="text-xs uppercase tracking-widest text-orange-300">TREAST+ Artist</p>
            <h1 className="text-4xl font-bold">{artist.name}</h1>
            <p className="max-w-2xl text-sm text-slate-300">
              {artist.totalTitles} titles · {artist.musicVideos.length} music videos · {artist.dramas.length} drama appearances
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/watch/${hero.slug}`} className="rounded-full bg-accent px-5 py-2 text-sm font-extrabold text-black">
                Play Featured
              </Link>
              <Link href="/browse" className="rounded-full border border-white/25 bg-white/10 px-5 py-2 text-sm font-bold">
                Explore More
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {artist.musicVideos.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Music Videos</h2>
          <TitleGrid items={artist.musicVideos} progressMap={progressMap} myListSet={myListSet} />
        </section>
      ) : null}

      {artist.dramas.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Drama & Motion Comic</h2>
          <TitleGrid items={artist.dramas} progressMap={progressMap} myListSet={myListSet} />
        </section>
      ) : null}

      {artist.shorts.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Shorts</h2>
          <TitleGrid items={artist.shorts} progressMap={progressMap} myListSet={myListSet} />
        </section>
      ) : null}

      {artist.interviews.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Interview & BTS</h2>
          <TitleGrid items={artist.interviews} progressMap={progressMap} myListSet={myListSet} />
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">All Titles</h2>
        <TitleGrid items={allArtistTitles} progressMap={progressMap} myListSet={myListSet} />
      </section>
    </div>
  );
}
