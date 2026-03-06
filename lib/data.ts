import { Content, ContentKind, ContentType, Prisma, SourcePlatform } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type ContentItem = Content;

const now = new Date();
const fallbackContents: Content[] = [
  {
    id: "fallback-series-neon",
    slug: "motion-comic-neon-legacy",
    title: "Neon Legacy",
    category: "Motion Comic",
    contentType: ContentType.series,
    universe: "TREAST Original",
    seriesId: null,
    episodeNumber: null,
    seasonNumber: 1,
    badges: ["ORIGINAL", "MOTION_COMIC", "SERIES"],
    content_kind: ContentKind.SERIES,
    series_id: null,
    episode_no: null,
    tags: "original,motion-comic,sci-fi,treast-originals",
    synopsis: "A cyber-noir motion comic about memory crime in Kuala Lumpur 2099.",
    description: "TREAST ORIGINALS motion comic series.",
    poster_url: "https://picsum.photos/seed/treast-series-neon-poster/640/360",
    backdrop_url: "https://picsum.photos/seed/treast-series-neon-backdrop/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    source_video_id: "aqz-KE-bpKQ",
    duration_sec: 0,
    release_date: new Date("2025-02-20T12:00:00Z"),
    is_published: true,
    created_at: now,
    updated_at: now
  },
  {
    id: "fallback-ep-neon-1",
    slug: "neon-legacy-ep-1",
    title: "Neon Legacy - Episode 1: Ghost Archive",
    category: "Motion Comic",
    contentType: ContentType.episode,
    universe: "TREAST Original",
    seriesId: "fallback-series-neon",
    episodeNumber: 1,
    seasonNumber: 1,
    badges: ["ORIGINAL", "MOTION_COMIC", "EPISODE"],
    content_kind: ContentKind.EPISODE,
    series_id: "fallback-series-neon",
    episode_no: 1,
    tags: "motion-comic,original,sci-fi,episode",
    synopsis: "Episode 1 from TREAST ORIGINALS motion comic.",
    description: "Neon Legacy episode 1.",
    poster_url: "https://picsum.photos/seed/neon-legacy-ep-1-poster/640/360",
    backdrop_url: "https://picsum.photos/seed/neon-legacy-ep-1-backdrop/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
    source_video_id: "ysz5S6PUM-U",
    duration_sec: 210,
    release_date: new Date("2025-03-01T12:00:00Z"),
    is_published: true,
    created_at: now,
    updated_at: now
  },
  {
    id: "fallback-ep-neon-2",
    slug: "neon-legacy-ep-2",
    title: "Neon Legacy - Episode 2: Echo Market",
    category: "Motion Comic",
    contentType: ContentType.episode,
    universe: "TREAST Original",
    seriesId: "fallback-series-neon",
    episodeNumber: 2,
    seasonNumber: 1,
    badges: ["ORIGINAL", "MOTION_COMIC", "EPISODE"],
    content_kind: ContentKind.EPISODE,
    series_id: "fallback-series-neon",
    episode_no: 2,
    tags: "motion-comic,original,sci-fi,episode",
    synopsis: "Episode 2 from TREAST ORIGINALS motion comic.",
    description: "Neon Legacy episode 2.",
    poster_url: "https://picsum.photos/seed/neon-legacy-ep-2-poster/640/360",
    backdrop_url: "https://picsum.photos/seed/neon-legacy-ep-2-backdrop/1280/720",
    source_platform: SourcePlatform.facebook,
    source_url: "https://www.facebook.com/reel/561497833696244",
    source_video_id: null,
    duration_sec: 210,
    release_date: new Date("2025-03-02T12:00:00Z"),
    is_published: true,
    created_at: now,
    updated_at: now
  },
  {
    id: "fallback-drama-1",
    slug: "cinta-di-kuala-lumpur-e1",
    title: "Cinta di Kuala Lumpur - Episod 1",
    category: "Malay Drama",
    contentType: ContentType.episode,
    universe: null,
    seriesId: null,
    episodeNumber: null,
    seasonNumber: 1,
    badges: [],
    content_kind: ContentKind.STANDALONE,
    series_id: null,
    episode_no: null,
    tags: "romance,family,urban",
    synopsis: "Romance drama opening with family conflict and city-life challenges.",
    description: "Pilot episode introducing the core characters and emotional arcs.",
    poster_url: "https://picsum.photos/seed/treast-poster-1/640/360",
    backdrop_url: "https://picsum.photos/seed/treast-backdrop-1/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
    source_video_id: "ysz5S6PUM-U",
    duration_sec: 1920,
    release_date: new Date("2025-01-10T12:00:00Z"),
    is_published: true,
    created_at: now,
    updated_at: now
  },
  {
    id: "fallback-mv-1",
    slug: "hati-terakhir-official-mv",
    title: "Hati Terakhir (Official MV)",
    category: "Music Video",
    contentType: ContentType.episode,
    universe: null,
    seriesId: null,
    episodeNumber: null,
    seasonNumber: 1,
    badges: [],
    content_kind: ContentKind.STANDALONE,
    series_id: null,
    episode_no: null,
    tags: "pop,official,release",
    synopsis: "Main single with cinematic visual treatment.",
    description: "TREAST flagship MV release.",
    poster_url: "https://picsum.photos/seed/treast-poster-4/640/360",
    backdrop_url: "https://picsum.photos/seed/treast-backdrop-4/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    source_video_id: "aqz-KE-bpKQ",
    duration_sec: 245,
    release_date: new Date("2025-02-01T12:00:00Z"),
    is_published: true,
    created_at: now,
    updated_at: now
  }
];

const publishedWhere = { is_published: true } satisfies Prisma.ContentWhereInput;

async function withSafeDb<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    console.error("[data] falling back from DB error:", error);
    return fallback;
  }
}

export async function getAllContents() {
  return withSafeDb(
    () =>
      prisma.content.findMany({
        where: publishedWhere,
        orderBy: [{ release_date: "desc" }, { created_at: "desc" }]
      }),
    [...fallbackContents].sort((a, b) => Number(b.release_date ?? 0) - Number(a.release_date ?? 0))
  );
}

export async function getAllStandaloneAndEpisodes() {
  return withSafeDb(
    () =>
      prisma.content.findMany({
        where: {
          ...publishedWhere,
          content_kind: { in: ["STANDALONE", "EPISODE"] }
        },
        orderBy: [{ release_date: "desc" }, { created_at: "desc" }]
      }),
    fallbackContents.filter((item) => item.content_kind !== ContentKind.SERIES)
  );
}

export async function getAllSeries() {
  return withSafeDb(
    () =>
      prisma.content.findMany({
        where: { ...publishedWhere, content_kind: "SERIES" },
        orderBy: [{ release_date: "desc" }, { created_at: "desc" }]
      }),
    fallbackContents.filter((item) => item.content_kind === ContentKind.SERIES)
  );
}

export async function getMotionComicSeries() {
  return withSafeDb(
    () =>
      prisma.content.findMany({
        where: { ...publishedWhere, category: "Motion Comic", content_kind: "SERIES" },
        orderBy: [{ release_date: "desc" }, { created_at: "desc" }]
      }),
    fallbackContents.filter((item) => item.category === "Motion Comic" && item.content_kind === ContentKind.SERIES)
  );
}

export async function getContentById(id: string) {
  return withSafeDb(
    () => prisma.content.findUnique({ where: { id } }),
    fallbackContents.find((item) => item.id === id) ?? null
  );
}

export async function getContentBySlug(slug: string) {
  return withSafeDb(
    () => prisma.content.findUnique({ where: { slug } }),
    fallbackContents.find((item) => item.slug === slug) ?? null
  );
}

export async function getEpisodesBySeriesId(seriesId: string) {
  return withSafeDb(
    () =>
      prisma.content.findMany({
        where: {
          ...publishedWhere,
          content_kind: "EPISODE",
          series_id: seriesId
        },
        orderBy: [{ episode_no: "asc" }, { release_date: "asc" }]
      }),
    fallbackContents.filter((item) => item.content_kind === ContentKind.EPISODE && item.series_id === seriesId)
  );
}

export async function getSeriesById(seriesId: string) {
  return withSafeDb(
    () => prisma.content.findUnique({ where: { id: seriesId } }),
    fallbackContents.find((item) => item.id === seriesId) ?? null
  );
}

export async function resolveEpisodeForSeriesPlayback(seriesId: string, userId?: string | null) {
  if (userId) {
    const recent = await withSafeDb(
      () =>
        prisma.userProgress.findFirst({
          where: {
            user_id: userId,
            last_position: { gt: 0 },
            content: {
              series_id: seriesId,
              content_kind: "EPISODE"
            }
          },
          orderBy: { last_watched_at: "desc" },
          include: { content: true }
        }),
      null
    );
    if (recent?.content) return recent.content;
  }

  return withSafeDb(
    () =>
      prisma.content.findFirst({
        where: {
          ...publishedWhere,
          series_id: seriesId,
          content_kind: "EPISODE"
        },
        orderBy: [{ seasonNumber: "asc" }, { episodeNumber: "asc" }, { episode_no: "asc" }]
      }),
    fallbackContents.find((item) => item.content_kind === ContentKind.EPISODE && item.series_id === seriesId) ?? null
  );
}

export async function getNextEpisodeInSeries(episode: Content) {
  if (!episode.series_id) return null;
  const sameSeries = await getEpisodesBySeriesId(episode.series_id);
  const index = sameSeries.findIndex((item) => item.id === episode.id);
  if (index < 0 || index === sameSeries.length - 1) return null;
  return sameSeries[index + 1];
}

export async function searchContents(query?: string) {
  if (!query) return getAllContents();
  const q = query.trim().toLowerCase();
  return withSafeDb(
    () =>
      prisma.content.findMany({
        where: {
          ...publishedWhere,
          OR: [
            { title: { contains: q } },
            { category: { contains: q } },
            { tags: { contains: q } },
            { synopsis: { contains: q } }
          ]
        },
        orderBy: [{ release_date: "desc" }, { created_at: "desc" }]
      }),
    fallbackContents.filter((item) =>
      [item.title, item.category, item.tags, item.synopsis].join(" ").toLowerCase().includes(q)
    )
  );
}

export async function getTrendingContents(limit = 12) {
  const analyticsRows = await withSafeDb(
    () =>
      prisma.analytics.findMany({
        where: { event_name: "VIEW_TITLE", content_id: { not: null } },
        orderBy: { views: "desc" },
        take: limit
      }),
    []
  );
  const ids = analyticsRows.map((row) => row.content_id).filter(Boolean) as string[];
  if (!ids.length) {
    const all = await getAllContents();
    return all.slice(0, limit);
  }

  const contentRows = await withSafeDb(
    () =>
      prisma.content.findMany({
        where: { ...publishedWhere, id: { in: ids } }
      }),
    fallbackContents.filter((item) => ids.includes(item.id))
  );
  const map = new Map(contentRows.map((item) => [item.id, item]));
  return ids.map((id) => map.get(id)).filter(Boolean) as Content[];
}

function isShortForm(item: Content) {
  const tags = item.tags.toLowerCase();
  const category = item.category.toLowerCase();
  const duration = item.duration_sec ?? 0;
  return (
    category.includes("short") ||
    tags.includes("short") ||
    tags.includes("reel") ||
    tags.includes("clip") ||
    (duration > 0 && duration <= 180)
  );
}

export async function getShortsContents(limit = 24) {
  const items = await withSafeDb(
    () =>
      prisma.content.findMany({
        where: {
          ...publishedWhere,
          content_kind: { in: ["STANDALONE", "EPISODE"] },
          OR: [
            { category: { contains: "Short" } },
            { tags: { contains: "short" } },
            { tags: { contains: "reel" } },
            { tags: { contains: "clip" } },
            { duration_sec: { gt: 0, lte: 180 } }
          ]
        },
        orderBy: [{ release_date: "desc" }, { created_at: "desc" }],
        take: limit
      }),
    fallbackContents.filter((item) => item.content_kind !== ContentKind.SERIES && isShortForm(item))
  );

  if (items.length > 0) return items;

  const fallback = await getAllStandaloneAndEpisodes();
  return fallback
    .filter((item) => (item.duration_sec ?? 0) > 0)
    .sort((a, b) => (a.duration_sec ?? 0) - (b.duration_sec ?? 0))
    .slice(0, limit);
}

export async function getComingSoonContents(limit = 24) {
  const now = new Date();
  const rows = await withSafeDb(
    () =>
      prisma.content.findMany({
        where: {
          ...publishedWhere,
          release_date: { gt: now }
        },
        orderBy: [{ release_date: "asc" }, { created_at: "desc" }],
        take: limit
      }),
    []
  );

  if (rows.length > 0) return rows;

  const fallback = await getAllContents();
  return fallback
    .filter((item) => item.release_date)
    .sort((a, b) => Number(b.release_date ?? 0) - Number(a.release_date ?? 0))
    .slice(0, limit);
}

export async function getUserById(userId: string) {
  return withSafeDb(() => prisma.user.findUnique({ where: { id: userId } }), null);
}

export async function getUserMyListContentIds(userId: string) {
  const rows = await withSafeDb(
    () =>
      prisma.userList.findMany({
        where: { user_id: userId, list_type: "MY_LIST" },
        select: { content_id: true }
      }),
    []
  );
  return rows.map((row) => row.content_id);
}

export async function getUserMyListContents(userId: string) {
  const ids = await getUserMyListContentIds(userId);
  if (!ids.length) return [];
  return withSafeDb(
    () => prisma.content.findMany({ where: { ...publishedWhere, id: { in: ids } } }),
    fallbackContents.filter((item) => ids.includes(item.id))
  );
}

export async function getUserMyListWithSeries(userId: string) {
  const rows = await withSafeDb(
    () =>
      prisma.userList.findMany({
        where: { user_id: userId, list_type: "MY_LIST" },
        include: {
          content: {
            include: { series: true }
          }
        },
        orderBy: { created_at: "desc" }
      }),
    []
  );
  return rows.map((row) => ({
    content: row.content,
    series: row.content.series
  }));
}

export async function getUserProgressMap(userId: string) {
  const rows = await withSafeDb(
    () =>
      prisma.userProgress.findMany({
        where: { user_id: userId },
        select: { content_id: true, last_position: true }
      }),
    []
  );
  return Object.fromEntries(rows.map((row) => [row.content_id, row.last_position]));
}

export async function getContinueWatching(userId: string) {
  const rows = await withSafeDb(
    () =>
      prisma.userProgress.findMany({
        where: { user_id: userId, is_completed: false, last_position: { gt: 0 } },
        orderBy: { last_watched_at: "desc" },
        include: { content: true }
      }),
    []
  );
  return rows.map((row) => ({ content: row.content, last_position: row.last_position }));
}

export async function getContinueWatchingEpisodes(userId: string) {
  const rows = await withSafeDb(
    () =>
      prisma.userProgress.findMany({
        where: {
          user_id: userId,
          is_completed: false,
          last_position: { gt: 0 },
          content: { content_kind: "EPISODE" }
        },
        orderBy: { last_watched_at: "desc" },
        include: { content: { include: { series: true } } }
      }),
    []
  );
  return rows.map((row) => ({
    content: row.content,
    series: row.content.series,
    last_position: row.last_position
  }));
}

export async function getWatchHistory(userId: string) {
  const rows = await withSafeDb(
    () =>
      prisma.userProgress.findMany({
        where: { user_id: userId, last_position: { gt: 0 } },
        orderBy: { last_watched_at: "desc" },
        include: { content: true },
        take: 24
      }),
    []
  );
  return rows.map((row) => ({
    content: row.content,
    last_position: row.last_position,
    watched_at: row.last_watched_at
  }));
}

export async function getLastPosition(userId: string, contentId: string) {
  return withSafeDb(
    () =>
      prisma.userProgress.findUnique({
        where: { user_id_content_id: { user_id: userId, content_id: contentId } },
        select: { last_position: true, watch_percent: true, is_completed: true }
      }),
    null
  );
}

export async function getSeriesEpisodeProgressMap(userId: string, seriesId: string) {
  const episodes = await getEpisodesBySeriesId(seriesId);
  if (!episodes.length) return {};

  const rows = await withSafeDb(
    () =>
      prisma.userProgress.findMany({
        where: { user_id: userId, content_id: { in: episodes.map((ep) => ep.id) } },
        select: { content_id: true, last_position: true }
      }),
    []
  );
  return Object.fromEntries(rows.map((row) => [row.content_id, row.last_position]));
}

export async function getPopularSearches() {
  const rows = await withSafeDb(
    () =>
      prisma.analytics.findMany({
        where: { event_name: "SEARCH" },
        select: { metadata: true },
        take: 200
      }),
    []
  );
  const counts = new Map<string, number>();
  rows.forEach((row) => {
    const keyword = (row.metadata as Prisma.JsonObject | null)?.query;
    if (typeof keyword !== "string" || !keyword.trim()) return;
    counts.set(keyword, (counts.get(keyword) ?? 0) + 1);
  });
  const list = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([query]) => query);
  if (list.length) return list;
  return ["Motion Comic", "Malay Drama", "Music Video", "Behind The Scene", "TREAST ORIGINALS"];
}
