import Link from "next/link";

type FiltersProps = {
  categories: string[];
  activeCategory: string;
  activeSource: string;
  activeMotionView?: "series" | "episodes";
};

export default function Filters({
  categories,
  activeCategory,
  activeSource,
  activeMotionView = "series"
}: FiltersProps) {
  const sources = ["all", "youtube", "facebook"];
  const isMotionComic = activeCategory === "Motion Comic";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Link
            key={category}
            href={category === "All" ? `/browse?source=${activeSource}` : `/browse?category=${encodeURIComponent(category)}&source=${activeSource}`}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
              activeCategory === category ? "border-accent bg-accent/20" : "border-white/20 bg-white/5 hover:border-white/35"
            }`}
          >
            {category}
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {sources.map((source) => (
          <Link
            key={source}
            href={
              activeCategory === "All"
                ? `/browse?source=${source}`
                : `/browse?category=${encodeURIComponent(activeCategory)}&source=${source}${isMotionComic ? `&view=${activeMotionView}` : ""}`
            }
            className={`rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
              activeSource === source ? "border-accent bg-accent/20" : "border-white/20 bg-white/5 hover:border-white/35"
            }`}
          >
            {source}
          </Link>
        ))}
      </div>

      {isMotionComic ? (
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Series", value: "series" },
            { label: "Episodes", value: "episodes" }
          ].map((entry) => (
            <Link
              key={entry.value}
              href={`/browse?category=Motion%20Comic&source=${activeSource}&view=${entry.value}`}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                activeMotionView === entry.value ? "border-accent bg-accent/20" : "border-white/20 bg-white/5 hover:border-white/35"
              }`}
            >
              {entry.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
