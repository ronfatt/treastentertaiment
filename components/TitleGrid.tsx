import { ContentItem } from "@/lib/data";
import EpisodeCard from "@/components/EpisodeCard";
import SeriesCard from "@/components/SeriesCard";

type TitleGridProps = {
  items: ContentItem[];
  progressMap?: Record<string, number>;
  myListSet?: Set<string>;
};

export default function TitleGrid({ items, progressMap = {}, myListSet = new Set<string>() }: TitleGridProps) {
  if (!items.length) {
    return <div className="rounded-xl border border-dashed border-white/20 p-6 text-sm text-muted">No titles found.</div>;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        item.content_kind === "SERIES" ? (
          <SeriesCard key={item.id} item={item} inMyList={myListSet.has(item.id)} />
        ) : (
          <EpisodeCard key={item.id} item={item} progressSec={progressMap[item.id] ?? 0} inMyList={myListSet.has(item.id)} />
        )
      ))}
    </div>
  );
}
