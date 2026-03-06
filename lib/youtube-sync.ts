import { ContentKind, ContentType, Prisma, SourcePlatform } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type SyncChannelConfig = {
  handleOrId: string;
  category: "Malay Drama" | "Music Video" | "Motion Comic" | string;
  tags?: string[];
  artistTags?: string[];
  universe?: string | null;
  badges?: string[];
  forceStandalone?: boolean;
};

type YouTubeVideo = {
  id: string;
  snippet: {
    title: string;
    description: string;
    publishedAt: string;
    channelTitle: string;
    tags?: string[];
    thumbnails?: Record<string, { url: string }>;
  };
  contentDetails?: {
    duration?: string;
  };
};

const DEFAULT_SYNC_CHANNELS: SyncChannelConfig[] = [
  {
    handleOrId: "@TreastDrama",
    category: "Malay Drama",
    tags: ["treast", "drama", "malay drama"]
  },
  {
    handleOrId: "@treastofficial",
    category: "Music Video",
    tags: ["treast", "music", "official"],
    artistTags: [],
    forceStandalone: true
  }
];

type SyncSummary = {
  imported: number;
  updated: number;
  skipped: number;
  seriesCreated: number;
  channels: Array<{
    channel: string;
    fetchedVideos: number;
  }>;
};

type ChannelLookupResponse = {
  items?: Array<{
    id: string | { channelId?: string };
    snippet?: { title?: string };
    contentDetails?: { relatedPlaylists?: { uploads?: string } };
  }>;
};

type PlaylistItemsResponse = {
  nextPageToken?: string;
  items?: Array<{ snippet?: { resourceId?: { videoId?: string } } }>;
};

type VideosResponse = {
  items?: Array<YouTubeVideo>;
};

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

function getYouTubeApiKey() {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error("Missing YOUTUBE_API_KEY");
  }
  return apiKey;
}

function parseSyncChannels(): SyncChannelConfig[] {
  const raw = process.env.YOUTUBE_SYNC_CHANNELS;
  if (!raw) return DEFAULT_SYNC_CHANNELS;

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_SYNC_CHANNELS;
    const valid = parsed
      .map((item) => ({
        handleOrId: String(item?.handleOrId ?? "").trim(),
        category: String(item?.category ?? "").trim(),
        tags: Array.isArray(item?.tags) ? item.tags.map((tag: unknown) => String(tag).trim()).filter(Boolean) : [],
        artistTags: Array.isArray(item?.artistTags)
          ? item.artistTags.map((tag: unknown) => String(tag).trim()).filter(Boolean)
          : [],
        universe: item?.universe ? String(item.universe) : null,
        badges: Array.isArray(item?.badges) ? item.badges.map((badge: unknown) => String(badge).trim()).filter(Boolean) : [],
        forceStandalone: Boolean(item?.forceStandalone)
      }))
      .filter((item) => item.handleOrId && item.category);
    return valid.length > 0 ? valid : DEFAULT_SYNC_CHANNELS;
  } catch {
    return DEFAULT_SYNC_CHANNELS;
  }
}

async function fetchYouTube<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${YOUTUBE_API_BASE}/${path}`);
  url.searchParams.set("key", getYouTubeApiKey());
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));

  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store"
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`YouTube API error ${response.status}: ${body.slice(0, 300)}`);
  }

  return (await response.json()) as T;
}

function normalizeHandle(handleOrId: string) {
  return handleOrId.startsWith("@") ? handleOrId : `@${handleOrId}`;
}

function stripHandlePrefix(handleOrId: string) {
  return handleOrId.startsWith("@") ? handleOrId.slice(1) : handleOrId;
}

async function resolveChannel(handleOrId: string) {
  if (handleOrId.startsWith("UC")) {
    const byId = await fetchYouTube<ChannelLookupResponse>("channels", {
      part: "id,contentDetails,snippet",
      id: handleOrId
    });
    if (byId.items?.[0]?.contentDetails?.relatedPlaylists?.uploads) {
      return {
        channelId: byId.items[0].id,
        channelTitle: byId.items[0].snippet?.title || handleOrId,
        uploadsPlaylistId: byId.items[0].contentDetails.relatedPlaylists.uploads
      };
    }
  }

  const handle = stripHandlePrefix(handleOrId);
  const byHandle = await fetchYouTube<ChannelLookupResponse>("channels", {
    part: "id,contentDetails,snippet",
    forHandle: handle
  });
  if (byHandle.items?.[0]?.contentDetails?.relatedPlaylists?.uploads) {
    return {
      channelId: byHandle.items[0].id,
      channelTitle: byHandle.items[0].snippet?.title || normalizeHandle(handleOrId),
      uploadsPlaylistId: byHandle.items[0].contentDetails.relatedPlaylists.uploads
    };
  }

  const bySearch = await fetchYouTube<ChannelLookupResponse>("search", {
    part: "snippet",
    type: "channel",
    q: handle,
    maxResults: "1"
  });
  const matchedIdField = bySearch.items?.[0]?.id;
  const matchedChannelId =
    typeof matchedIdField === "string" ? matchedIdField : typeof matchedIdField?.channelId === "string" ? matchedIdField.channelId : null;
  if (!matchedChannelId) {
    throw new Error(`Unable to resolve channel for ${handleOrId}`);
  }

  const full = await fetchYouTube<ChannelLookupResponse>("channels", {
    part: "id,contentDetails,snippet",
    id: matchedChannelId
  });

  if (!full.items?.[0]?.contentDetails?.relatedPlaylists?.uploads) {
    throw new Error(`Channel has no uploads playlist: ${handleOrId}`);
  }

  return {
    channelId: full.items[0].id,
    channelTitle: full.items[0].snippet?.title || normalizeHandle(handleOrId),
    uploadsPlaylistId: full.items[0].contentDetails.relatedPlaylists.uploads
  };
}

async function listUploadsVideoIds(playlistId: string, maxVideos: number) {
  const ids: string[] = [];
  let pageToken: string | undefined;

  while (ids.length < maxVideos) {
    const payload = await fetchYouTube<PlaylistItemsResponse>("playlistItems", {
      part: "snippet",
      playlistId,
      maxResults: "50",
      ...(pageToken ? { pageToken } : {})
    });
    const pageIds = (payload.items ?? [])
      .map((item) => item.snippet?.resourceId?.videoId)
      .filter((item): item is string => Boolean(item));
    ids.push(...pageIds);
    if (ids.length >= maxVideos) {
      break;
    }
    pageToken = payload.nextPageToken;
    if (!pageToken) break;
  }

  return Array.from(new Set(ids)).slice(0, maxVideos);
}

async function getVideosByIds(videoIds: string[]): Promise<YouTubeVideo[]> {
  const chunks: string[][] = [];
  for (let i = 0; i < videoIds.length; i += 50) {
    chunks.push(videoIds.slice(i, i + 50));
  }

  const videos: YouTubeVideo[] = [];
  for (const chunk of chunks) {
    if (chunk.length === 0) continue;
    const payload = await fetchYouTube<VideosResponse>("videos", {
      part: "snippet,contentDetails",
      id: chunk.join(","),
      maxResults: "50"
    });
    videos.push(...(payload.items ?? []));
  }

  return videos;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

function parseDurationSeconds(isoDuration?: string) {
  if (!isoDuration) return 0;
  const match = isoDuration.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return 0;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  return hours * 3600 + minutes * 60 + seconds;
}

function normalizeArtistName(name: string) {
  const cleaned = name
    .replace(/^\s+|\s+$/g, "")
    .replace(/\s+/g, " ")
    .replace(/[|[\]{}]/g, "")
    .trim();
  if (!cleaned) return null;
  if (cleaned.length < 2 || cleaned.length > 48) return null;
  const lowered = cleaned.toLowerCase();
  if (["official", "mv", "music", "video", "treast", "drama"].includes(lowered)) return null;
  return cleaned
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function extractArtistsFromText(text: string) {
  const artists: string[] = [];
  const patterns = [
    /\b(?:feat\.?|ft\.?|featuring)\s+([a-z0-9][a-z0-9 '&-]{1,40})/gi,
    /\bartist\s*[:\-]\s*([a-z0-9][a-z0-9 '&-]{1,40})/gi,
    /\bwith\s+([a-z0-9][a-z0-9 '&-]{1,40})/gi
  ];

  for (const pattern of patterns) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      if (!match[1]) continue;
      artists.push(match[1]);
    }
  }

  return artists;
}

function buildArtistTags(video: YouTubeVideo, config: SyncChannelConfig) {
  const candidates = [
    ...(config.artistTags ?? []),
    ...extractArtistsFromText(video.snippet.title),
    ...extractArtistsFromText(video.snippet.description || "")
  ];

  const clean = Array.from(new Set(candidates.map((name) => normalizeArtistName(name)).filter((name): name is string => Boolean(name))));
  return clean.map((name) => `artist:${name}`);
}

function pickThumbnail(video: YouTubeVideo) {
  const thumbnails = video.snippet?.thumbnails ?? {};
  return (
    thumbnails.maxres?.url ||
    thumbnails.standard?.url ||
    thumbnails.high?.url ||
    thumbnails.medium?.url ||
    thumbnails.default?.url ||
    `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`
  );
}

function extractEpisodeInfo(title: string) {
  const patterns = [
    /^(.*?)\s*(?:-|:|\|)\s*(?:ep(?:isode|isod)?\.?\s*|e)\s*(\d{1,3})/i,
    /^(.*?)\s*\(?s(\d{1,2})\s*e(\d{1,3})\)?/i
  ];

  for (const pattern of patterns) {
    const match = title.match(pattern);
    if (!match) continue;
    if (pattern === patterns[0]) {
      const seriesName = match[1].trim();
      const episodeNumber = Number(match[2]);
      if (seriesName && Number.isFinite(episodeNumber) && episodeNumber > 0) {
        return { seriesName, seasonNumber: 1, episodeNumber };
      }
    }
    if (pattern === patterns[1]) {
      const seriesName = match[1].trim();
      const seasonNumber = Number(match[2]);
      const episodeNumber = Number(match[3]);
      if (seriesName && Number.isFinite(seasonNumber) && Number.isFinite(episodeNumber)) {
        return { seriesName, seasonNumber, episodeNumber };
      }
    }
  }

  return null;
}

function getBadges(config: SyncChannelConfig) {
  const badges = new Set<string>((config.badges ?? []).map((value) => value.toUpperCase()));
  if (config.category.toLowerCase() === "motion comic") {
    badges.add("MOTION_COMIC");
  }
  if ((config.universe || "").toLowerCase().includes("original")) {
    badges.add("ORIGINAL");
  }
  return Array.from(badges);
}

async function ensureSeriesContent(input: {
  seriesName: string;
  category: string;
  universe?: string | null;
  badges: string[];
  releaseDate: Date;
  episodePosterUrl: string;
  episodeBackdropUrl: string;
}): Promise<{ series: { id: string; source_url: string } | null; created: boolean }> {
  const seriesSlug = slugify(input.seriesName);
  const existing = await prisma.content.findUnique({ where: { slug: seriesSlug } });
  if (existing) {
    if (existing.content_kind !== ContentKind.SERIES) {
      return { series: null, created: false };
    }
    return { series: { id: existing.id, source_url: existing.source_url }, created: false };
  }

  const created = await prisma.content.create({
    data: {
      slug: seriesSlug,
      title: input.seriesName,
      category: input.category,
      contentType: ContentType.series,
      universe: input.universe ?? null,
      seriesId: null,
      episodeNumber: null,
      seasonNumber: 1,
      badges: [...new Set([...input.badges, "SERIES"])],
      content_kind: ContentKind.SERIES,
      series_id: null,
      episode_no: null,
      tags: [slugify(input.category), "series"].join(","),
      synopsis: `${input.seriesName} - available on TREAST.`,
      description: `${input.seriesName} episodic series.`,
      poster_url: input.episodePosterUrl,
      backdrop_url: input.episodeBackdropUrl,
      source_platform: SourcePlatform.youtube,
      source_url: "",
      source_video_id: null,
      duration_sec: 0,
      release_date: input.releaseDate,
      is_published: true
    }
  });
  return { series: { id: created.id, source_url: created.source_url }, created: true };
}

async function upsertVideoContent(video: YouTubeVideo, config: SyncChannelConfig, stats: SyncSummary) {
  const episodeInfo = config.forceStandalone ? null : extractEpisodeInfo(video.snippet.title);
  const category = config.category;
  const badges = getBadges(config);
  const publishedAt = new Date(video.snippet.publishedAt);
  const poster = pickThumbnail(video);
  const backdrop = `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`;
  const extraTags = Array.isArray(video.snippet.tags) ? video.snippet.tags : [];
  const artistTags = buildArtistTags(video, config);
  const mergedTags = [...(config.tags ?? []), ...extraTags, ...artistTags].map((value) => value.toLowerCase());
  const cleanTags = Array.from(new Set(mergedTags)).slice(0, 18);
  const duration = parseDurationSeconds(video.contentDetails?.duration);
  const sourceUrl = `https://www.youtube.com/watch?v=${video.id}`;
  const baseSlug = slugify(video.snippet.title || video.id) || `yt-${video.id}`;
  const finalSlug = `${baseSlug}-${video.id.slice(0, 6)}`;

  let relationSeriesId: string | null = null;
  let relationEpisodeNumber: number | null = null;
  let relationSeasonNumber = 1;
  let contentKind: ContentKind = ContentKind.STANDALONE;
  let contentType: ContentType = ContentType.episode;
  let contentBadges = [...badges];

  if (episodeInfo) {
    const { series, created } = await ensureSeriesContent({
      seriesName: episodeInfo.seriesName,
      category,
      universe: config.universe,
      badges,
      releaseDate: publishedAt,
      episodePosterUrl: poster,
      episodeBackdropUrl: backdrop
    });
    if (series) {
      relationSeriesId = series.id;
      relationEpisodeNumber = episodeInfo.episodeNumber;
      relationSeasonNumber = episodeInfo.seasonNumber;
      contentKind = ContentKind.EPISODE;
      contentType = ContentType.episode;
      contentBadges = [...new Set([...contentBadges, "EPISODE"])];
      if (created) {
        stats.seriesCreated += 1;
      }
      if (!series.source_url) {
        await prisma.content.update({
          where: { id: series.id },
          data: { source_url: sourceUrl }
        });
      }
    }
  }

  const existing = await prisma.content.findFirst({
    where: {
      OR: [{ source_video_id: video.id }, { slug: finalSlug }]
    }
  });

  const data: Prisma.ContentUncheckedCreateInput = {
    slug: finalSlug,
    title: video.snippet.title,
    category,
    contentType,
    universe: config.universe ?? null,
    seriesId: relationSeriesId,
    episodeNumber: relationEpisodeNumber,
    seasonNumber: relationSeasonNumber,
    badges: contentBadges,
    content_kind: contentKind,
    series_id: relationSeriesId,
    episode_no: relationEpisodeNumber,
    tags: cleanTags.join(","),
    synopsis: video.snippet.description?.slice(0, 220) || video.snippet.title,
    description: video.snippet.description || "",
    poster_url: poster,
    backdrop_url: backdrop,
    source_platform: SourcePlatform.youtube,
    source_url: sourceUrl,
    source_video_id: video.id,
    duration_sec: duration,
    release_date: publishedAt,
    is_published: true
  };

  if (existing) {
    await prisma.content.update({
      where: { id: existing.id },
      data
    });
    stats.updated += 1;
    return;
  }

  await prisma.content.create({ data });
  stats.imported += 1;
}

export async function runYouTubeSync(maxVideosPerChannel?: number) {
  const envMax = Number(process.env.YOUTUBE_SYNC_MAX_VIDEOS ?? "30");
  const maxVideos = Number.isFinite(maxVideosPerChannel)
    ? Math.max(1, Math.min(100, Number(maxVideosPerChannel)))
    : Math.max(1, Math.min(100, envMax));
  const channelConfigs = parseSyncChannels();
  const summary: SyncSummary = {
    imported: 0,
    updated: 0,
    skipped: 0,
    seriesCreated: 0,
    channels: []
  };

  for (const channelConfig of channelConfigs) {
    const channel = await resolveChannel(channelConfig.handleOrId);
    const videoIds = await listUploadsVideoIds(channel.uploadsPlaylistId, maxVideos);
    const videos = await getVideosByIds(videoIds);
    summary.channels.push({ channel: channel.channelTitle, fetchedVideos: videos.length });

    for (const video of videos) {
      if (!video?.id || !video?.snippet?.title) {
        summary.skipped += 1;
        continue;
      }
      await upsertVideoContent(video, channelConfig, summary);
    }
  }

  return summary;
}
