import { ContentItem } from "@/lib/data";
import SeriesCard from "@/components/SeriesCard";
import EpisodeCard from "@/components/EpisodeCard";

type TitleCardProps = {
  item: ContentItem;
  progressSec?: number;
  inMyList?: boolean;
};

export default function TitleCard({ item, progressSec = 0, inMyList = false }: TitleCardProps) {
  if (item.content_kind === "SERIES") {
    return <SeriesCard item={item} inMyList={inMyList} />;
  }
  return <EpisodeCard item={item} progressSec={progressSec} inMyList={inMyList} />;
}
