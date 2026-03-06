export const dynamic = "force-dynamic";

import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import TitleGrid from "@/components/TitleGrid";
import { getPopularSearches, getUserMyListContentIds, getUserProgressMap, searchContents } from "@/lib/data";
import { getGuestIdFromCookie } from "@/lib/guest";

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";

  const [items, popular] = await Promise.all([searchContents(query), getPopularSearches()]);
  const guestId = await getGuestIdFromCookie();
  const progressMap = guestId ? await getUserProgressMap(guestId) : {};
  const myListSet = new Set(guestId ? await getUserMyListContentIds(guestId) : []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Search</h1>
      <SearchBar />

      <section className="space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted">Popular Searches</h2>
        <div className="flex flex-wrap gap-2">
          {popular.map((keyword) => (
            <Link
              key={keyword}
              href={`/search?q=${encodeURIComponent(keyword)}`}
              className="rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold"
            >
              {keyword}
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">{query ? `Results for "${query}"` : "All Content"}</h2>
        <TitleGrid items={items} progressMap={progressMap} myListSet={myListSet} />
      </section>
    </div>
  );
}
