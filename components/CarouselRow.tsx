import { ContentItem } from "@/lib/data";
import EpisodeCard from "@/components/EpisodeCard";
import SeriesCard from "@/components/SeriesCard";

type CarouselRowProps = {
  title: string;
  items: ContentItem[];
  progressMap?: Record<string, number>;
  myListSet?: Set<string>;
  cardType?: "title" | "series";
};

export default function CarouselRow({
  title,
  items,
  progressMap = {},
  myListSet = new Set<string>(),
  cardType = "title"
}: CarouselRowProps) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="media-row-wrap">
        <div className="row-mask row-mask-left" />
        <div className="row-mask row-mask-right" />
        <div className="media-row grid auto-cols-[260px] grid-flow-col gap-4 overflow-x-auto pb-2">
          {items.map((item) => (
            cardType === "series" ? (
              <SeriesCard key={item.id} item={item} inMyList={myListSet.has(item.id)} />
            ) : item.content_kind === "SERIES" ? (
              <SeriesCard key={item.id} item={item} inMyList={myListSet.has(item.id)} />
            ) : (
              <EpisodeCard key={item.id} item={item} progressSec={progressMap[item.id] ?? 0} inMyList={myListSet.has(item.id)} />
            )
          ))}
        </div>
      </div>
    </section>
  );
}
