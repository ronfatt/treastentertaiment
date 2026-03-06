import { ContentItem } from "@/lib/data";

type PlayerFrameProps = {
  content: ContentItem;
};

function buildEmbedUrl(content: ContentItem) {
  if (content.source_platform === "youtube" && content.source_video_id) {
    return `https://www.youtube.com/embed/${content.source_video_id}?autoplay=1&rel=0&modestbranding=1`;
  }
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(content.source_url)}&show_text=false&width=1280`;
}

export default function PlayerFrame({ content }: PlayerFrameProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl shadow-black/40">
      <iframe
        src={buildEmbedUrl(content)}
        title={`player-${content.id}`}
        className="aspect-video w-full"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
