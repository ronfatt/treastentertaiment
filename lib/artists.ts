import { ContentKind } from "@prisma/client";
import { ContentItem } from "@/lib/data";

export type ArtistProfile = {
  slug: string;
  name: string;
  totalTitles: number;
  hero?: ContentItem;
  musicVideos: ContentItem[];
  dramas: ContentItem[];
  shorts: ContentItem[];
  interviews: ContentItem[];
};

const RESERVED_TOKENS = new Set([
  "official",
  "mv",
  "music",
  "video",
  "episode",
  "ep",
  "teaser",
  "trailer",
  "live",
  "session",
  "shorts",
  "short",
  "drama",
  "motion",
  "comic",
  "treast"
]);

export function toArtistSlug(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function titleCaseName(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function fromTagPrefix(tags: string, prefix: string) {
  return tags
    .split(",")
    .map((item) => item.trim())
    .filter((tag) => tag.toLowerCase().startsWith(prefix))
    .map((tag) => tag.slice(prefix.length).trim())
    .filter(Boolean);
}

function fromFeaturingPatterns(title: string) {
  const patterns = [
    /\b(?:feat\.?|ft\.?|featuring)\s+([a-z0-9][a-z0-9 '&-]{1,40})/i,
    /\bwith\s+([a-z0-9][a-z0-9 '&-]{1,40})/i
  ];
  const names: string[] = [];
  for (const pattern of patterns) {
    const match = title.match(pattern);
    if (!match?.[1]) continue;
    names.push(match[1].trim());
  }
  return names;
}

function guessFromTitle(title: string) {
  const cleaned = title
    .replace(/\([^)]*\)/g, " ")
    .replace(/[\-|:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const tokens = cleaned.split(" ").filter(Boolean);
  if (tokens.length < 2) return [];
  const first = tokens[0].toLowerCase();
  if (RESERVED_TOKENS.has(first)) return [];
  if (tokens[1] && RESERVED_TOKENS.has(tokens[1].toLowerCase())) {
    return [tokens[0]];
  }
  return [];
}

export function extractArtists(content: ContentItem): string[] {
  const fromArtistTags = fromTagPrefix(content.tags, "artist:");
  const fromCastTags = fromTagPrefix(content.tags, "cast:");
  const fromTitle = fromFeaturingPatterns(content.title);
  const guessed = fromArtistTags.length || fromCastTags.length || fromTitle.length ? [] : guessFromTitle(content.title);
  const merged = [...fromArtistTags, ...fromCastTags, ...fromTitle, ...guessed]
    .map((name) => titleCaseName(name.replace(/\s+/g, " ").trim()))
    .filter((name) => name.length >= 2 && name.length <= 48)
    .filter((name) => !RESERVED_TOKENS.has(name.toLowerCase()));

  return Array.from(new Set(merged));
}

function sortLatest(items: ContentItem[]) {
  return [...items].sort((a, b) => Number(b.release_date ?? 0) - Number(a.release_date ?? 0));
}

export function buildArtistProfiles(contents: ContentItem[]): ArtistProfile[] {
  const map = new Map<string, { name: string; items: ContentItem[] }>();

  for (const item of contents) {
    if (item.content_kind === ContentKind.SERIES) continue;
    const artists = extractArtists(item);
    for (const name of artists) {
      const slug = toArtistSlug(name);
      if (!slug) continue;
      const row = map.get(slug) ?? { name, items: [] };
      row.items.push(item);
      map.set(slug, row);
    }
  }

  const profiles: ArtistProfile[] = [];
  for (const [slug, row] of map.entries()) {
    const uniqueItems = Array.from(new Map(row.items.map((item) => [item.id, item])).values());
    const sorted = sortLatest(uniqueItems);
    const musicVideos = sorted.filter((item) => item.category === "Music Video");
    const dramas = sorted.filter((item) => item.category === "Malay Drama" || item.category === "Motion Comic");
    const shorts = sorted.filter((item) => (item.duration_sec ?? 0) > 0 && (item.duration_sec ?? 0) <= 180);
    const interviews = sorted.filter((item) => item.category === "Behind The Scene" || item.tags.toLowerCase().includes("interview"));

    profiles.push({
      slug,
      name: row.name,
      totalTitles: sorted.length,
      hero: sorted[0],
      musicVideos,
      dramas,
      shorts,
      interviews
    });
  }

  return profiles.sort((a, b) => b.totalTitles - a.totalTitles || a.name.localeCompare(b.name));
}

export function getArtistProfileBySlug(contents: ContentItem[], slug: string) {
  return buildArtistProfiles(contents).find((profile) => profile.slug === slug) ?? null;
}
