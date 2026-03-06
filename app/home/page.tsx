export const dynamic = "force-dynamic";

import CarouselRow from "@/components/CarouselRow";
import Hero from "@/components/Hero";
import Link from "next/link";
import {
  getAllContents,
  getComingSoonContents,
  getContinueWatching,
  getMotionComicSeries,
  getEpisodesBySeriesId,
  getShortsContents,
  getTrendingContents,
  getUserMyListContentIds,
  getUserProgressMap
} from "@/lib/data";
import { getGuestIdFromCookie } from "@/lib/guest";

function hasOriginalBadge(item: { badges: unknown; tags: string }) {
  return Array.isArray(item.badges) ? item.badges.includes("ORIGINAL") : item.tags.toLowerCase().includes("original");
}

export default async function HomePage() {
  const [allContents, trending, originals, shorts, comingSoon] = await Promise.all([
    getAllContents(),
    getTrendingContents(12),
    getMotionComicSeries(),
    getShortsContents(12),
    getComingSoonContents(12)
  ]);
  const heroItem = originals[0] ?? trending[0] ?? allContents[0];

  const guestId = await getGuestIdFromCookie();
  const isLoggedIn = Boolean(guestId && !guestId.startsWith("guest_"));
  const progressMap = guestId ? await getUserProgressMap(guestId) : {};
  const myListIds = guestId ? await getUserMyListContentIds(guestId) : [];
  const myListSet = new Set(myListIds);
  const continueRows = isLoggedIn && guestId ? await getContinueWatching(guestId) : [];

  let heroPlayHref = `/player/${heroItem.id}`;
  if (heroItem.content_kind === "SERIES") {
    const episodes = await getEpisodesBySeriesId(heroItem.id);
    const resumedEpisode =
      episodes.find((ep) => {
        const pos = progressMap[ep.id] ?? 0;
        return pos > 0 && pos < (ep.duration_sec ?? 0);
      }) ?? episodes[0];
    if (resumedEpisode) {
      heroPlayHref = `/player/${resumedEpisode.id}`;
    } else {
      heroPlayHref = `/series/${heroItem.id}`;
    }
  }

  const originalsRow = originals.filter((item) => item.content_kind === "SERIES" && hasOriginalBadge(item)).slice(0, 12);
  const continueItems = continueRows.map((row) => row.content);
  const trendingNow = [...trending].sort((a, b) => {
    const aScore = a.category === "Motion Comic" ? 1 : 0;
    const bScore = b.category === "Motion Comic" ? 1 : 0;
    return aScore - bScore;
  });
  const dramaSeries = allContents.filter((item) => item.category === "Malay Drama").slice(0, 12);
  const musicVideos = allContents.filter((item) => item.category === "Music Video").slice(0, 12);
  const recommended = allContents
    .filter((item) => !myListSet.has(item.id))
    .sort((a, b) => {
      const scoreA = (myListSet.has(a.id) ? 0 : 1) + (a.category === "Malay Drama" ? 1 : 0);
      const scoreB = (myListSet.has(b.id) ? 0 : 1) + (b.category === "Malay Drama" ? 1 : 0);
      return scoreB - scoreA;
    })
    .slice(0, 12);
  const fallbackComingSoon = comingSoon.length ? comingSoon : allContents.slice(-12);

  if (!heroItem) {
    return <div className="rounded-xl border border-dashed border-white/20 p-6 text-sm text-muted">No content available yet.</div>;
  }

  return (
    <div className="space-y-9">
      <Hero
        item={heroItem}
        inMyList={myListSet.has(heroItem.id)}
        playHref={heroPlayHref}
        detailHref={heroItem.content_kind === "SERIES" ? `/series/${heroItem.id}` : `/watch/${heroItem.slug}`}
      />
      {isLoggedIn ? <CarouselRow title="Continue Watching" items={continueItems} progressMap={progressMap} myListSet={myListSet} /> : null}
      <CarouselRow title="TREAST ORIGINALS" items={originalsRow} progressMap={progressMap} myListSet={myListSet} cardType="series" />
      <CarouselRow title="Trending Now" items={trendingNow} progressMap={progressMap} myListSet={myListSet} />
      <CarouselRow title="Malay Drama Series" items={dramaSeries} progressMap={progressMap} myListSet={myListSet} />
      <CarouselRow title="Music Videos" items={musicVideos} progressMap={progressMap} myListSet={myListSet} />
      <CarouselRow title="TREAST Shorts" items={shorts} progressMap={progressMap} myListSet={myListSet} />
      <CarouselRow title="Discover" items={recommended} progressMap={progressMap} myListSet={myListSet} />
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Coming Soon</h2>
        <Link href="/coming-soon" className="text-sm font-semibold text-orange-300 hover:text-orange-200">
          View All
        </Link>
      </div>
      <CarouselRow title="Release Queue" items={fallbackComingSoon} progressMap={progressMap} myListSet={myListSet} />
    </div>
  );
}
