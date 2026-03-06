import { Content } from "@prisma/client";

type RecommendInput = {
  target: Content;
  candidates: Content[];
  trendingIds?: Set<string>;
};

function parseTags(tags: string) {
  return tags
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
}

export function recommendMoreLikeThis({ target, candidates, trendingIds = new Set<string>() }: RecommendInput): Content[] {
  const targetTags = new Set(parseTags(target.tags));

  return candidates
    .filter((item) => item.id !== target.id)
    .map((item) => {
      let score = 0;
      if (item.category === target.category) score += 6;

      const itemTags = parseTags(item.tags);
      for (const tag of itemTags) {
        if (targetTags.has(tag)) score += 2;
      }

      if (trendingIds.has(item.id)) score += 3;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((entry) => entry.item);
}
