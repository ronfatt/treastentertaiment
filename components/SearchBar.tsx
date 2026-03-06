"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { trackClientEvent } from "@/lib/analytics";

export default function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim();
    if (q) {
      await trackClientEvent({ event: "search", query: q });
    }
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-2xl items-center gap-2">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search drama, MV, behind the scene..."
        className="w-full rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm outline-none ring-accent/60 focus:ring-2"
      />
      <button type="submit" className="rounded-full bg-accent px-5 py-3 text-sm font-extrabold text-black">
        Search
      </button>
    </form>
  );
}
